package utils

import (
	"context"
	"fmt"
	"io"
	"mime/multipart"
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
	ImageURL string `json:"imageUrl, omitempty"`
	Error    string `json:"error,omitempty"`
}

// UploadImageToGCS uploads an image file to Google Cloud Storage
func UploadImageToGCS(file multipart.File, header *multipart.FileHeader, folder string) (*ImageUploadResult, error) {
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

	// Initialize Google Cloud Storage client
	client, err := storage.NewClient(ctx, option.WithCredentialsFile("../../ecommerce-472208-5814345f3774.json"))
	if err != nil {
		return &ImageUploadResult{
			Success: false,
			Error:   "Failed to initialize storage client",
		}, fmt.Errorf("storage.NewClient: %v", err)
	}
	defer client.Close()

	// Create object writer
	bucket := client.Bucket(DefaultBucketName)
	obj := bucket.Object(objectName)
	wc := obj.NewWriter(ctx)

	// Set content type and make the file publicly readable
	wc.ContentType = contentType
	wc.ACL = []storage.ACLRule{{Entity: storage.AllUsers, Role: storage.RoleReader}}

	// Copy file data to GCS
	if _, err := io.Copy(wc, file); err != nil {
		return &ImageUploadResult{
			Success: false,
			Error:   "Failed to upload file",
		}, fmt.Errorf("io.Copy: %v", err)
	}

	// Close the writer
	if err := wc.Close(); err != nil {
		return &ImageUploadResult{
			Success: false,
			Error:   "Failed to finalize upload",
		}, fmt.Errorf("Writer.Close: %v", err)
	}

	// Generate public URL
	imageURL := fmt.Sprintf("https://storage.googleapis.com/%s/%s", DefaultBucketName, objectName)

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

// DeleteImageFromGCS deletes an image from Google Cloud Storage
func DeleteImageFromGCS(imageURL string) error {
	// Extract object name from URL
	// Example: https://storage.googleapis.com/bucket-name/folder/filename.jpg
	parts := strings.Split(imageURL, "/")
	if len(parts) < 5 {
		return fmt.Errorf("invalid image URL format")
	}

	objectName := strings.Join(parts[4:], "/")

	ctx := context.Background()
	client, err := storage.NewClient(ctx, option.WithCredentialsFile("../../ecommerce-472208-5814345f3774.json"))
	if err != nil {
		return fmt.Errorf("storage.NewClient: %v", err)
	}
	defer client.Close()

	obj := client.Bucket(DefaultBucketName).Object(objectName)
	if err := obj.Delete(ctx); err != nil {
		return fmt.Errorf("failed to delete object: %v", err)
	}

	return nil
}
