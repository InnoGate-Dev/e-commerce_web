package utils

import (
	"context"
	"crypto"
	"crypto/rand"
	"crypto/rsa"
	"crypto/x509"
	"encoding/json"
	"encoding/pem"
	"fmt"
	"io"
	"mime/multipart"
	"os"
	"path/filepath"
	"strings"
	"time"

	"cloud.google.com/go/storage"
	"google.golang.org/api/option"
)

const (
	DefaultBucketName = "ecom-images-sri"
	MaxFileSize       = 5 * 1024 * 1024
)

type ImageUploadResult struct {
	Success  bool   `json:"success"`
	ImageURL string `json:"imageUrl,omitempty"`
	Error    string `json:"error,omitempty"`
}

// UploadImageToGCS uploads an image file to Google Cloud Storage
func UploadImageToGCS(file multipart.File, header *multipart.FileHeader, folder string, credentialsPath string, bucketName string) (*ImageUploadResult, error) {
	// Validate file size
	if header.Size > MaxFileSize {
		return &ImageUploadResult{
			Success: false,
			Error:   "File size exceeds maximum allowed size of 5MB",
		}, nil
	}

	// Validate file type
	contentType := header.Header.Get("Content-Type")
	if !isValidImageType(contentType) {
		return &ImageUploadResult{
			Success: false,
			Error:   "Invalid file type. Only JPEG, PNG, and WebP images are allowed",
		}, nil
	}

	// Generate unique filename
	filename := generateUniqueFilename(header.Filename)
	objectName := fmt.Sprintf("%s/%s", folder, filename)

	ctx := context.Background()

	fmt.Printf("[GCS Upload] Attempting to create storage client with credentials: %s\n", credentialsPath)
	// Initialize Google Cloud Storage client
	client, err := storage.NewClient(ctx, option.WithCredentialsFile(credentialsPath))
	if err != nil {
		fmt.Printf("[GCS Upload ERROR] Failed to create storage client: %v\n", err)
		return &ImageUploadResult{
			Success: false,
			Error:   "Failed to initialize storage client",
		}, fmt.Errorf("storage.NewClient: %v", err)
	}
	fmt.Printf("[GCS Upload] Storage client created successfully\n")
	defer client.Close()

	fmt.Printf("[GCS Upload] Using bucket: %s, object: %s\n", bucketName, objectName)
	// Create object writer
	bucket := client.Bucket(bucketName)
	obj := bucket.Object(objectName)
	wc := obj.NewWriter(ctx)

	fmt.Printf("[GCS Upload] Setting content type: %s\n", contentType)

	// Set content type
	// Note: ACLs are not set here because the bucket uses uniform bucket-level access.
	// Public access is configured via IAM policies on the bucket.
	wc.ContentType = contentType

	// Copy file data to GCS
	fmt.Printf("[GCS Upload] Copying file data to GCS...\n")
	if _, err := io.Copy(wc, file); err != nil {
		fmt.Printf("[GCS Upload ERROR] Failed to copy file data: %v\n", err)
		return &ImageUploadResult{
			Success: false,
			Error:   "Failed to upload file",
		}, fmt.Errorf("io.Copy: %v", err)
	}
	fmt.Printf("[GCS Upload] File data copied successfully\n")

	// Close the writer
	fmt.Printf("[GCS Upload] Closing writer...\n")
	if err := wc.Close(); err != nil {
		fmt.Printf("[GCS Upload ERROR] Failed to close writer: %v\n", err)
		return &ImageUploadResult{
			Success: false,
			Error:   "Failed to finalize upload",
		}, fmt.Errorf("Writer.Close: %v", err)
	}
	fmt.Printf("[GCS Upload] Upload completed successfully!\n")

	// Generate public URL
	imageURL := fmt.Sprintf("https://storage.googleapis.com/%s/%s", bucketName, objectName)

	return &ImageUploadResult{
		Success:  true,
		ImageURL: imageURL,
	}, nil
}

// isValidImageType checks if the content type is a valid image type
func isValidImageType(contentType string) bool {
	validTypes := []string{
		"image/jpeg",
		"image/jpg",
		"image/png",
		"image/webp",
	}

	contentType = strings.ToLower(contentType)
	for _, validType := range validTypes {
		if contentType == validType {
			return true
		}
	}
	return false
}

// generateUniqueFilename generates a unique filename with timestamp
func generateUniqueFilename(originalFilename string) string {
	ext := filepath.Ext(originalFilename)
	name := strings.TrimSuffix(originalFilename, ext)

	// Clean the filename
	name = strings.ReplaceAll(name, " ", "_")
	name = strings.ReplaceAll(name, "/", "_")
	name = strings.ReplaceAll(name, "\\", "_")

	timestamp := time.Now().Unix()
	return fmt.Sprintf("%s_%d%s", name, timestamp, ext)
}

// GenerateSignedURL generates a signed URL for a GCS object with temporary access
func GenerateSignedURL(objectName string, credentialsPath string, bucketName string, expirationMinutes int) (string, error) {
	if expirationMinutes <= 0 {
		expirationMinutes = 60 // Default to 1 hour
	}

	// Set expiration time
	expires := time.Now().Add(time.Duration(expirationMinutes) * time.Minute)

	// Read the service account credentials file to extract email and signing function
	jsonKey, err := os.ReadFile(credentialsPath)
	if err != nil {
		return "", fmt.Errorf("failed to read credentials file: %v", err)
	}

	// Parse the JSON to extract service account email
	var credentials struct {
		ClientEmail string `json:"client_email"`
		PrivateKey  string `json:"private_key"`
	}
	if err := json.Unmarshal(jsonKey, &credentials); err != nil {
		return "", fmt.Errorf("failed to parse credentials: %v", err)
	}

	// Parse the private key for signing
	block, _ := pem.Decode([]byte(credentials.PrivateKey))
	if block == nil {
		return "", fmt.Errorf("failed to parse PEM block from private key")
	}

	privateKey, err := x509.ParsePKCS8PrivateKey(block.Bytes)
	if err != nil {
		return "", fmt.Errorf("failed to parse private key: %v", err)
	}

	rsaKey, ok := privateKey.(*rsa.PrivateKey)
	if !ok {
		return "", fmt.Errorf("private key is not RSA")
	}

	// Create signing function
	signBytes := func(b []byte) ([]byte, error) {
		hash := crypto.SHA256.New()
		hash.Write(b)
		return rsa.SignPKCS1v15(rand.Reader, rsaKey, crypto.SHA256, hash.Sum(nil))
	}

	// Generate signed URL
	url, err := storage.SignedURL(bucketName, objectName, &storage.SignedURLOptions{
		GoogleAccessID: credentials.ClientEmail,
		SignBytes:      signBytes,
		Method:         "GET",
		Expires:        expires,
		Scheme:         storage.SigningSchemeV4,
	})

	if err != nil {
		return "", fmt.Errorf("failed to generate signed URL: %v", err)
	}

	fmt.Printf("[GCS] Generated signed URL for %s, expires at %s\n", objectName, expires.Format(time.RFC3339))
	return url, nil
}

func DeleteImageFromGCS(imageReference string, credentialsPath string, bucketName string) error {
	var objectName string

	// Check if the input is a URL or an object path
	if strings.HasPrefix(imageReference, "http") {
		// Extract object name from URL
		// Example: https://storage.googleapis.com/bucket-name/folder/filename.jpg
		// Remove query parameters if present
		if idx := strings.Index(imageReference, "?"); idx != -1 {
			imageReference = imageReference[:idx]
		}

		parts := strings.Split(imageReference, "/")
		if len(parts) < 5 {
			return fmt.Errorf("invalid image URL format: %s", imageReference)
		}
		objectName = strings.Join(parts[4:], "/")
	} else {
		// Treat as object path
		objectName = imageReference
	}

	if objectName == "" {
		return fmt.Errorf("object name is empty")
	}

	ctx := context.Background()
	client, err := storage.NewClient(ctx, option.WithCredentialsFile(credentialsPath))
	if err != nil {
		return fmt.Errorf("storage.NewClient: %v", err)
	}
	defer client.Close()

//	fmt.Printf("[GCS] Deleting object: %s from bucket: %s\n", objectName, bucketName)

	obj := client.Bucket(bucketName).Object(objectName)
	if err := obj.Delete(ctx); err != nil {
		if err == storage.ErrObjectNotExist {
			//fmt.Printf("[GCS] Warning: Object %s not found, skipping delete\n", objectName)
			return nil
		}
		return fmt.Errorf("failed to delete object: %v", err)
	}
	
//	fmt.Printf("[GCS] Successfully deleted object: %s\n", objectName)

	return nil
}
