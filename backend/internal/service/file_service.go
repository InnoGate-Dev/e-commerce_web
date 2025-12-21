package service

import (
	"fmt"
	"io"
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
)

// FileService handles file operations
type FileService struct {
	baseUploadPath string
}

// NewFileService creates a new file service
func NewFileService() *FileService {
	// Ensure upload directories exist
	profilePath := filepath.Join(UploadPath, ProfileImagePath)
	if err := os.MkdirAll(profilePath, 0755); err != nil {
		panic(fmt.Sprintf("Failed to create upload directories: %v", err))
	}

	return &FileService{
		baseUploadPath: UploadPath,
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

	// Generate unique filename
	filename := s.generateUniqueFilename(header.Filename)
	filePath := filepath.Join(s.baseUploadPath, ProfileImagePath, filename)

	// Save file to disk
	if err := s.saveFile(file, filePath); err != nil {
		return nil, fmt.Errorf("failed to save file: %w", err)
	}

	// Generate URL for the uploaded file
	fileURL := fmt.Sprintf("/api/uploads/profile-images/%s", filename)

	return &FileInfo{
		Filename:     filename,
		OriginalName: header.Filename,
		Size:         header.Size,
		ContentType:  s.getContentType(header.Filename),
		URL:          fileURL,
		Path:         filePath,
	}, nil
}

// DeleteFile deletes a file from the filesystem
func (s *FileService) DeleteFile(filePath string) error {
	// Check if file exists
	if _, err := os.Stat(filePath); os.IsNotExist(err) {
		return fmt.Errorf("file not found: %s", filePath)
	}

	// Delete file
	if err := os.Remove(filePath); err != nil {
		return fmt.Errorf("failed to delete file: %w", err)
	}

	return nil
}

// DeleteProfileImage deletes a profile image by filename
func (s *FileService) DeleteProfileImage(filename string) error {
	filePath := filepath.Join(s.baseUploadPath, ProfileImagePath, filename)
	return s.DeleteFile(filePath)
}

// GetFileInfo returns information about a file
func (s *FileService) GetFileInfo(category, filename string) (*FileInfo, error) {
	var subPath string
	switch category {
	case "profile-images":
		subPath = ProfileImagePath
	default:
		return nil, fmt.Errorf("invalid file category: %s", category)
	}

	filePath := filepath.Join(s.baseUploadPath, subPath, filename)

	// Check if file exists
	fileInfo, err := os.Stat(filePath)
	if os.IsNotExist(err) {
		return nil, fmt.Errorf("file not found: %s", filename)
	}
	if err != nil {
		return nil, fmt.Errorf("failed to get file info: %w", err)
	}

	fileURL := fmt.Sprintf("/api/uploads/%s/%s", category, filename)

	return &FileInfo{
		Filename:    filename,
		Size:        fileInfo.Size(),
		ContentType: s.getContentType(filename),
		URL:         fileURL,
		Path:        filePath,
	}, nil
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

// saveFile saves the uploaded file to the specified path
func (s *FileService) saveFile(file multipart.File, filePath string) error {
	// Create the destination file
	dst, err := os.Create(filePath)
	if err != nil {
		return fmt.Errorf("failed to create file: %w", err)
	}
	defer dst.Close()

	// Reset file pointer to beginning
	if _, err := file.Seek(0, 0); err != nil {
		return fmt.Errorf("failed to reset file pointer: %w", err)
	}

	// Copy file contents
	_, err = io.Copy(dst, file)
	if err != nil {
		return fmt.Errorf("failed to copy file: %w", err)
	}

	return nil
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
	// Extract filename from URL like "/api/uploads/profile-images/filename.jpg"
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
