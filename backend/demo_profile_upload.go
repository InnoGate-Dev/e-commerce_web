package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"mime/multipart"
	"net/http"
	"os"
	"path/filepath"
	"time"
)

// Demo configuration
const (
	ServerURL  = "http://localhost:8080/api"
	TestUserID = "123e4567-e89b-12d3-a456-426614174000" // Replace with actual user ID
)

// Response structures for parsing API responses
type UploadResponse struct {
	Success bool `json:"success"`
	Data    struct {
		Message     string `json:"message"`
		Filename    string `json:"filename"`
		URL         string `json:"url"`
		Size        int64  `json:"size"`
		ContentType string `json:"content_type"`
	} `json:"data"`
	Error string `json:"error,omitempty"`
}

type CombinedUploadResponse struct {
	Success bool `json:"success"`
	Data    struct {
		Message string `json:"message"`
		File    struct {
			Filename    string `json:"filename"`
			URL         string `json:"url"`
			Size        int64  `json:"size"`
			ContentType string `json:"content_type"`
		} `json:"file"`
		User struct {
			ID           string  `json:"id"`
			Name         string  `json:"name"`
			Email        string  `json:"email"`
			Role         string  `json:"role"`
			ProfileImage *string `json:"profile_image"`
		} `json:"user"`
	} `json:"data"`
	Error string `json:"error,omitempty"`
}

// createTestImage creates a minimal valid JPEG for testing
func createTestImage() (string, error) {
	// Minimal JPEG header
	jpegData := []byte{
		0xFF, 0xD8, 0xFF, 0xE0, 0x00, 0x10, 0x4A, 0x46, 0x49, 0x46, 0x00,
		0x01, 0x01, 0x01, 0x00, 0x48, 0x00, 0x48, 0x00, 0x00, 0xFF, 0xD9,
	}

	tempFile, err := os.CreateTemp("", "demo_profile_*.jpg")
	if err != nil {
		return "", fmt.Errorf("failed to create temp file: %w", err)
	}
	defer tempFile.Close()

	if _, err := tempFile.Write(jpegData); err != nil {
		return "", fmt.Errorf("failed to write image data: %w", err)
	}

	return tempFile.Name(), nil
}

// uploadProfileImageOnly demonstrates uploading a profile image without updating user
func uploadProfileImageOnly(imagePath string) (*UploadResponse, error) {
	fmt.Println("🚀 Testing separate profile image upload...")

	// Open the image file
	file, err := os.Open(imagePath)
	if err != nil {
		return nil, fmt.Errorf("failed to open image: %w", err)
	}
	defer file.Close()

	// Create multipart form
	var body bytes.Buffer
	writer := multipart.NewWriter(&body)

	// Add file to form
	fileWriter, err := writer.CreateFormFile("profile_image", filepath.Base(imagePath))
	if err != nil {
		return nil, fmt.Errorf("failed to create form file: %w", err)
	}

	if _, err := io.Copy(fileWriter, file); err != nil {
		return nil, fmt.Errorf("failed to copy file data: %w", err)
	}

	if err := writer.Close(); err != nil {
		return nil, fmt.Errorf("failed to close form writer: %w", err)
	}

	// Create HTTP request
	req, err := http.NewRequest("POST", ServerURL+"/upload/profile-image", &body)
	if err != nil {
		return nil, fmt.Errorf("failed to create request: %w", err)
	}

	req.Header.Set("Content-Type", writer.FormDataContentType())

	// Send request
	client := &http.Client{Timeout: 30 * time.Second}
	resp, err := client.Do(req)
	if err != nil {
		return nil, fmt.Errorf("failed to send request: %w", err)
	}
	defer resp.Body.Close()

	// Parse response
	var uploadResp UploadResponse
	if err := json.NewDecoder(resp.Body).Decode(&uploadResp); err != nil {
		return nil, fmt.Errorf("failed to decode response: %w", err)
	}

	// Print results
	fmt.Printf("Status Code: %d\n", resp.StatusCode)
	if uploadResp.Success {
		fmt.Printf("✅ Upload successful!\n")
		fmt.Printf("   Filename: %s\n", uploadResp.Data.Filename)
		fmt.Printf("   URL: %s\n", uploadResp.Data.URL)
		fmt.Printf("   Size: %d bytes\n", uploadResp.Data.Size)
		fmt.Printf("   Content-Type: %s\n", uploadResp.Data.ContentType)
	} else {
		fmt.Printf("❌ Upload failed: %s\n", uploadResp.Error)
	}

	return &uploadResp, nil
}

// updateUserProfileImage demonstrates updating user's profile image URL
func updateUserProfileImage(imageURL, authToken string) error {
	fmt.Println("🔄 Testing user profile image URL update...")

	// Create request body
	requestBody := map[string]string{
		"profile_image_url": imageURL,
	}

	jsonData, err := json.Marshal(requestBody)
	if err != nil {
		return fmt.Errorf("failed to marshal request: %w", err)
	}

	// Create HTTP request
	url := fmt.Sprintf("%s/users/%s/profile-image", ServerURL, TestUserID)
	req, err := http.NewRequest("PUT", url, bytes.NewBuffer(jsonData))
	if err != nil {
		return fmt.Errorf("failed to create request: %w", err)
	}

	req.Header.Set("Content-Type", "application/json")
	if authToken != "" {
		req.Header.Set("Authorization", "Bearer "+authToken)
	}

	// Send request
	client := &http.Client{Timeout: 30 * time.Second}
	resp, err := client.Do(req)
	if err != nil {
		return fmt.Errorf("failed to send request: %w", err)
	}
	defer resp.Body.Close()

	// Parse response
	var response map[string]interface{}
	if err := json.NewDecoder(resp.Body).Decode(&response); err != nil {
		return fmt.Errorf("failed to decode response: %w", err)
	}

	// Print results
	fmt.Printf("Status Code: %d\n", resp.StatusCode)
	if resp.StatusCode == http.StatusOK {
		fmt.Printf("✅ Profile image URL updated successfully!\n")
	} else {
		fmt.Printf("❌ Update failed: %v\n", response["error"])
	}

	return nil
}

// uploadAndUpdateCombined demonstrates the combined upload and update operation
func uploadAndUpdateCombined(imagePath, authToken string) (*CombinedUploadResponse, error) {
	fmt.Println("🚀 Testing combined upload and update...")

	// Open the image file
	file, err := os.Open(imagePath)
	if err != nil {
		return nil, fmt.Errorf("failed to open image: %w", err)
	}
	defer file.Close()

	// Create multipart form
	var body bytes.Buffer
	writer := multipart.NewWriter(&body)

	// Add file to form
	fileWriter, err := writer.CreateFormFile("profile_image", filepath.Base(imagePath))
	if err != nil {
		return nil, fmt.Errorf("failed to create form file: %w", err)
	}

	if _, err := io.Copy(fileWriter, file); err != nil {
		return nil, fmt.Errorf("failed to copy file data: %w", err)
	}

	if err := writer.Close(); err != nil {
		return nil, fmt.Errorf("failed to close form writer: %w", err)
	}

	// Create HTTP request
	url := fmt.Sprintf("%s/users/%s/upload-profile-image", ServerURL, TestUserID)
	req, err := http.NewRequest("POST", url, &body)
	if err != nil {
		return nil, fmt.Errorf("failed to create request: %w", err)
	}

	req.Header.Set("Content-Type", writer.FormDataContentType())
	if authToken != "" {
		req.Header.Set("Authorization", "Bearer "+authToken)
	}

	// Send request
	client := &http.Client{Timeout: 30 * time.Second}
	resp, err := client.Do(req)
	if err != nil {
		return nil, fmt.Errorf("failed to send request: %w", err)
	}
	defer resp.Body.Close()

	// Parse response
	var combinedResp CombinedUploadResponse
	if err := json.NewDecoder(resp.Body).Decode(&combinedResp); err != nil {
		return nil, fmt.Errorf("failed to decode response: %w", err)
	}

	// Print results
	fmt.Printf("Status Code: %d\n", resp.StatusCode)
	if combinedResp.Success {
		fmt.Printf("✅ Combined upload and update successful!\n")
		fmt.Printf("   Filename: %s\n", combinedResp.Data.File.Filename)
		fmt.Printf("   URL: %s\n", combinedResp.Data.File.URL)
		fmt.Printf("   Size: %d bytes\n", combinedResp.Data.File.Size)
		fmt.Printf("   User ID: %s\n", combinedResp.Data.User.ID)
		fmt.Printf("   User Profile Image: %v\n", combinedResp.Data.User.ProfileImage)
	} else {
		fmt.Printf("❌ Combined operation failed: %s\n", combinedResp.Error)
	}

	return &combinedResp, nil
}

// getUploadedImage demonstrates retrieving an uploaded image
func getUploadedImage(filename string) error {
	fmt.Println("📥 Testing image retrieval...")

	url := fmt.Sprintf("%s/uploads/profile-images/%s", ServerURL, filename)
	resp, err := http.Get(url)
	if err != nil {
		return fmt.Errorf("failed to get image: %w", err)
	}
	defer resp.Body.Close()

	fmt.Printf("Status Code: %d\n", resp.StatusCode)
	fmt.Printf("Content-Type: %s\n", resp.Header.Get("Content-Type"))
	fmt.Printf("Content-Length: %s\n", resp.Header.Get("Content-Length"))
	fmt.Printf("Cache-Control: %s\n", resp.Header.Get("Cache-Control"))

	if resp.StatusCode == http.StatusOK {
		fmt.Printf("✅ Image retrieved successfully!\n")
	} else {
		fmt.Printf("❌ Failed to retrieve image\n")
	}

	return nil
}

// testErrorCases demonstrates error handling
func testErrorCases() {
	fmt.Println("🔍 Testing error cases...")

	// Test 1: Upload invalid file type
	fmt.Println("\n📄 Testing invalid file type...")
	invalidFile, err := os.CreateTemp("", "invalid_*.txt")
	if err != nil {
		fmt.Printf("❌ Failed to create invalid file: %v\n", err)
		return
	}
	defer os.Remove(invalidFile.Name())
	defer invalidFile.Close()

	invalidFile.WriteString("This is not an image")
	invalidFile.Close()

	// Try to upload the text file
	var body bytes.Buffer
	writer := multipart.NewWriter(&body)
	file, _ := os.Open(invalidFile.Name())
	fileWriter, _ := writer.CreateFormFile("profile_image", "test.txt")
	io.Copy(fileWriter, file)
	file.Close()
	writer.Close()

	req, _ := http.NewRequest("POST", ServerURL+"/upload/profile-image", &body)
	req.Header.Set("Content-Type", writer.FormDataContentType())

	client := &http.Client{Timeout: 30 * time.Second}
	resp, _ := client.Do(req)
	defer resp.Body.Close()

	var response map[string]interface{}
	json.NewDecoder(resp.Body).Decode(&response)

	fmt.Printf("Status Code: %d\n", resp.StatusCode)
	if resp.StatusCode == http.StatusBadRequest {
		fmt.Printf("✅ Correctly rejected invalid file type\n")
		fmt.Printf("   Error: %v\n", response["error"])
	} else {
		fmt.Printf("❌ Should have rejected invalid file type\n")
	}

	// Test 2: Upload with missing file
	fmt.Println("\n📭 Testing missing file...")
	var emptyBody bytes.Buffer
	emptyWriter := multipart.NewWriter(&emptyBody)
	emptyWriter.Close()

	emptyReq, _ := http.NewRequest("POST", ServerURL+"/upload/profile-image", &emptyBody)
	emptyReq.Header.Set("Content-Type", emptyWriter.FormDataContentType())

	emptyResp, _ := client.Do(emptyReq)
	defer emptyResp.Body.Close()

	var emptyResponse map[string]interface{}
	json.NewDecoder(emptyResp.Body).Decode(&emptyResponse)

	fmt.Printf("Status Code: %d\n", emptyResp.StatusCode)
	if emptyResp.StatusCode == http.StatusBadRequest {
		fmt.Printf("✅ Correctly rejected missing file\n")
		fmt.Printf("   Error: %v\n", emptyResponse["error"])
	} else {
		fmt.Printf("❌ Should have rejected missing file\n")
	}
}

func main() {
	fmt.Println("=== Profile Image Upload Demo ===")
	fmt.Printf("Server URL: %s\n", ServerURL)
	fmt.Printf("Test User ID: %s\n", TestUserID)
	fmt.Println()

	// Create test image
	fmt.Println("📸 Creating test image...")
	imagePath, err := createTestImage()
	if err != nil {
		fmt.Printf("❌ Failed to create test image: %v\n", err)
		os.Exit(1)
	}
	defer os.Remove(imagePath)
	fmt.Printf("✅ Test image created: %s\n\n", imagePath)

	// Test 1: Upload profile image only
	fmt.Println("=== Test 1: Upload Profile Image Only ===")
	uploadResp, err := uploadProfileImageOnly(imagePath)
	if err != nil {
		fmt.Printf("❌ Upload failed: %v\n", err)
	}
	fmt.Println()

	// Test 2: Update user profile image (if upload was successful)
	if uploadResp != nil && uploadResp.Success {
		fmt.Println("=== Test 2: Update User Profile Image ===")
		authToken := "" // Add your auth token here if needed
		if err := updateUserProfileImage(uploadResp.Data.URL, authToken); err != nil {
			fmt.Printf("❌ Update failed: %v\n", err)
		}
		fmt.Println()

		// Test 3: Retrieve uploaded image
		fmt.Println("=== Test 3: Retrieve Uploaded Image ===")
		if err := getUploadedImage(uploadResp.Data.Filename); err != nil {
			fmt.Printf("❌ Retrieval failed: %v\n", err)
		}
		fmt.Println()
	}

	// Test 4: Combined upload and update (recommended approach)
	fmt.Println("=== Test 4: Combined Upload and Update ===")
	authToken := "" // Add your auth token here if needed
	combinedResp, err := uploadAndUpdateCombined(imagePath, authToken)
	if err != nil {
		fmt.Printf("❌ Combined operation failed: %v\n", err)
	}
	fmt.Println()

	// Test 5: Error cases
	fmt.Println("=== Test 5: Error Cases ===")
	testErrorCases()
	fmt.Println()

	fmt.Println("=== Demo Complete ===")
	fmt.Println()
	fmt.Println("💡 Usage Tips:")
	fmt.Println("1. For production, use the combined endpoint: POST /users/{id}/upload-profile-image")
	fmt.Println("2. Always include proper authentication headers")
	fmt.Println("3. Validate file types and sizes on the client side for better UX")
	fmt.Println("4. Handle errors gracefully in your frontend application")
	fmt.Println()
	fmt.Println("🔧 Configuration Notes:")
	fmt.Printf("- Update TestUserID constant with a valid user ID from your database\n")
	fmt.Printf("- Add authentication token for protected endpoints\n")
	fmt.Printf("- Ensure your server is running on %s\n", ServerURL)
	fmt.Println()
	fmt.Println("📚 API Endpoints Summary:")
	fmt.Printf("- POST %s/upload/profile-image (public)\n", ServerURL)
	fmt.Printf("- PUT %s/users/{id}/profile-image (protected)\n", ServerURL)
	fmt.Printf("- POST %s/users/{id}/upload-profile-image (protected, recommended)\n", ServerURL)
	fmt.Printf("- GET %s/uploads/profile-images/{filename} (public)\n", ServerURL)
	fmt.Printf("- DELETE %s/uploads/profile-images/{filename} (protected)\n", ServerURL)
}
