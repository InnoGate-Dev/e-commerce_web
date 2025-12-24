package service

import (
	"ecommce-backend/internal/utils"
	"fmt"
	"mime/multipart"
	"os"
	"path/filepath"
	"strings"
	"time"

	"github.com/google/uuid"
)

const (
	// MaxFileSize limits uploads to 10MB
	MaxFileSize = 10 << 20 // 10MB
	// UploadPath is the base directory for uploads
	UploadPath = "./uploads"
	// ProfileImagePath is the subdirectory for profile images
	ProfileImagePath = "profile-images"
	// ProfileImageFolder is the GCS folder for profile images
	ProfileImageFolder = "u_profile_img"

	busineeLogoImageFolder = "business_logo"

	busineeBannerImageFolder = "business_banner"
)

// FileService handles file operations
type FileService struct {
	baseUploadPath     string
	gcsCredentialsPath string
	gcsBucketName      string
}

// NewFileService creates a new file service
func NewFileService(gcsCredentialsPath, gcsBucketName string) *FileService {
	// Ensure upload directories exist (for fallback/local storage)
	profilePath := filepath.Join(UploadPath, ProfileImagePath)
	if err := os.MkdirAll(profilePath, 0755); err != nil {
		panic(fmt.Sprintf("Failed to create upload directories: %v", err))
	}

	return &FileService{
		baseUploadPath:     UploadPath,
		gcsCredentialsPath: gcsCredentialsPath,
		gcsBucketName:      gcsBucketName,
	}
}

// FileInfo contains information about an uploaded file
type FileInfo struct {
	Filename     string `json:"filename"`
	OriginalName string `json:"original_name"`
	Size         int64  `json:"size"`
	ContentType  string `json:"content_type"`
	URL          string `json:"url"`
	Path         string `json:"path"`
}

// SaveProfileImage saves a profile image and returns file information
func (s *FileService) SaveProfileImage(file multipart.File, header *multipart.FileHeader) (*FileInfo, error) {
	// Validate file type
	if !s.IsValidImageType(header.Filename) {
		return nil, fmt.Errorf("invalid file type: only JPEG, PNG, GIF, and WebP images are allowed")
	}

	// Validate file size
	if header.Size > MaxFileSize {
		return nil, fmt.Errorf("file too large: size must be less than %d MB", MaxFileSize/(1<<20))
	}

	return s.saveToGCS(file, header, ProfileImageFolder)
}

func (s *FileService) SaveLogoImage(file multipart.File, header *multipart.FileHeader) (*FileInfo, error) {
	// Validate file type
	if !s.IsValidImageType(header.Filename) {
		return nil, fmt.Errorf("invalid file type: only JPEG, PNG, GIF, and WebP images are allowed")
	}

	// Validate file size
	if header.Size > MaxFileSize {
		return nil, fmt.Errorf("file too large: size must be less than %d MB", MaxFileSize/(1<<20))
	}

	return s.saveToGCS(file, header, busineeLogoImageFolder)
}

func (s *FileService) SaveBannerImage(file multipart.File, header *multipart.FileHeader) (*FileInfo, error) {
	// Validate file type
	if !s.IsValidImageType(header.Filename) {
		return nil, fmt.Errorf("invalid file type: only JPEG, PNG, GIF, and WebP images are allowed")
	}

	// Validate file size
	if header.Size > MaxFileSize {
		return nil, fmt.Errorf("file too large: size must be less than %d MB", MaxFileSize/(1<<20))
	}

	return s.saveToGCS(file, header, busineeBannerImageFolder)
}

// saveToGCS uploads file to Google Cloud Storage and returns a signed URL
func (s *FileService) saveToGCS(file multipart.File, header *multipart.FileHeader, ImageFolder string) (*FileInfo, error) {
	// Import the utils package for GCS upload
	result, err := utils.UploadImageToGCS(file, header, ImageFolder, s.gcsCredentialsPath, s.gcsBucketName)
	if err != nil {
		return nil, fmt.Errorf("failed to upload to GCS: %w", err)
	}

	if !result.Success {
		return nil, fmt.Errorf("GCS upload failed: %s", result.Error)
	}

	// Extract object name from the public URL
	filename := s.extractFilenameFromGCSURL(result.ImageURL)
	objectName := fmt.Sprintf("%s/%s", ProfileImageFolder, filename)

	// Generate signed URL (valid for 60 minutes)
	signedURL, err := utils.GenerateSignedURL(objectName, s.gcsCredentialsPath, s.gcsBucketName, 60)
	if err != nil {
		// Log error but don't fail - return public URL as fallback
		fmt.Printf("[WARNING] Failed to generate signed URL: %v, using public URL\n", err)
		signedURL = result.ImageURL
	}

	return &FileInfo{
		Filename:     filename,
		OriginalName: header.Filename,
		Size:         header.Size,
		ContentType:  s.getContentType(header.Filename),
		URL:          signedURL, // Return signed URL instead of public URL
		Path:         "",        // GCS doesn't have local path
	}, nil
}

// GetSignedURLForImage generates a fresh signed URL for an existing profile image
// This should be called when returning user profile data to ensure URLs are valid
func (s *FileService) GetSignedURLForImage(imageURL string) (string, error) {
	// If imageURL is empty, return empty
	if imageURL == "" {
		return "", nil
	}

	// Extract filename from the URL
	filename := s.extractFilenameFromGCSURL(imageURL)
	if filename == "" {
		return imageURL, nil // Return original if can't extract
	}

	// Construct object name
	objectName := fmt.Sprintf("%s/%s", ProfileImageFolder, filename)

	// Generate signed URL (valid for 60 minutes)
	signedURL, err := utils.GenerateSignedURL(objectName, s.gcsCredentialsPath, s.gcsBucketName, 60)
	if err != nil {
		// Log error but return original URL as fallback
		fmt.Printf("[WARNING] Failed to generate signed URL for %s: %v\n", filename, err)
		return imageURL, nil
	}

	return signedURL, nil
}

func (s *FileService) DeleteProfileImage(filename string) error {
	// Construct GCS URL from filename and delete from GCS
	imageURL := fmt.Sprintf("https://storage.googleapis.com/%s/%s/%s", s.gcsBucketName, ProfileImageFolder, filename)
	return utils.DeleteImageFromGCS(imageURL, s.gcsCredentialsPath, s.gcsBucketName)
}

// IsValidImageType checks if the file has a valid image extension
func (s *FileService) IsValidImageType(filename string) bool {
	ext := strings.ToLower(filepath.Ext(filename))
	validExtensions := map[string]bool{
		".jpg":  true,
		".jpeg": true,
		".png":  true,
		".gif":  true,
		".webp": true,
	}
	return validExtensions[ext]
}

// ValidateFileSize checks if file size is within limits
func (s *FileService) ValidateFileSize(size int64) error {
	if size > MaxFileSize {
		return fmt.Errorf("file too large: size must be less than %d MB", MaxFileSize/(1<<20))
	}
	return nil
}

// generateUniqueFilename generates a unique filename while preserving the extension
func (s *FileService) generateUniqueFilename(originalFilename string) string {
	ext := filepath.Ext(originalFilename)
	uniqueID := uuid.New().String()
	timestamp := time.Now().Unix()

	return fmt.Sprintf("%d_%s%s", timestamp, uniqueID, ext)
}

// getContentType returns the appropriate content type for a file
func (s *FileService) getContentType(filename string) string {
	ext := strings.ToLower(filepath.Ext(filename))

	contentTypes := map[string]string{
		".jpg":  "image/jpeg",
		".jpeg": "image/jpeg",
		".png":  "image/png",
		".gif":  "image/gif",
		".webp": "image/webp",
	}

	if contentType, exists := contentTypes[ext]; exists {
		return contentType
	}

	return "application/octet-stream"
}

// GetProfileImagePath returns the full path for a profile image
func (s *FileService) GetProfileImagePath(filename string) string {
	return filepath.Join(s.baseUploadPath, ProfileImagePath, filename)
}

// ExtractFilenameFromURL extracts filename from a file URL
func (s *FileService) ExtractFilenameFromURL(url string) string {
	// Extract filename from URL
	// GCS URL: https://storage.googleapis.com/bucket/folder/filename.jpg
	// Local URL: /api/uploads/profile-images/filename.jpg
	parts := strings.Split(url, "/")
	if len(parts) > 0 {
		return parts[len(parts)-1]
	}
	return ""
}

// extractFilenameFromGCSURL extracts just the filename from a GCS URL
func (s *FileService) extractFilenameFromGCSURL(url string) string {
	// URL format: https://storage.googleapis.com/bucket/folder/filename.jpg
	parts := strings.Split(url, "/")
	if len(parts) > 0 {
		return parts[len(parts)-1]
	}
	return ""
}

// CleanupOldFiles removes files older than specified days
func (s *FileService) CleanupOldFiles(days int) error {
	cutoff := time.Now().AddDate(0, 0, -days)

	// Clean profile images
	profilePath := filepath.Join(s.baseUploadPath, ProfileImagePath)
	return s.cleanupDirectory(profilePath, cutoff)
}

// cleanupDirectory removes files older than cutoff time in a directory
func (s *FileService) cleanupDirectory(dirPath string, cutoff time.Time) error {
	return filepath.Walk(dirPath, func(path string, info os.FileInfo, err error) error {
		if err != nil {
			return err
		}

		// Skip directories
		if info.IsDir() {
			return nil
		}

		// Check if file is older than cutoff
		if info.ModTime().Before(cutoff) {
			if err := os.Remove(path); err != nil {
				return fmt.Errorf("failed to remove old file %s: %w", path, err)
			}
		}

		return nil
	})
}
