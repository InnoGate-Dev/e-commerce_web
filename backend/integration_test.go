package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"mime/multipart"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"ecommce-backend/internal/config"
	"ecommce-backend/internal/handlers"
	"ecommce-backend/internal/service"

	"github.com/google/uuid"
	"github.com/gorilla/mux"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

// TestApp holds test application dependencies
type TestApp struct {
	Router           *mux.Router
	HandlerContainer *handlers.HandlerContainer
	ServiceContainer *service.ServiceContainer
	TempDir          string
}

// setupTestApp creates a test application instance
func setupTestApp(t *testing.T) *TestApp {
	// Create temporary directory for uploads
	tempDir, err := os.MkdirTemp("", "profile_upload_test_*")
	require.NoError(t, err)

	// Set up test configuration
	cfg := &config.Config{
		JWT: config.JWTConfig{
			Secret:         "test_secret_key_for_testing_only",
			ExpirationTime: 24 * time.Hour,
		},
	}

	// Initialize JWT config
	config.InitJWTConfig(cfg)

	// Create mock repositories (in a real test, you'd use test database)
	// For this integration test, we'll create minimal implementations
	mockUserRepo := &MockUserRepository{}
	mockCategoryRepo := &MockCategoryRepository{}
	mockProductRepo := &MockProductRepository{}
	mockQuotationRepo := &MockQuotationRepository{}
	mockOrderRepo := &MockOrderRepository{}
	mockReviewRepo := &MockReviewRepository{}
	mockRequirementRepo := &MockRequirementRepository{}

	// Initialize services
	serviceContainer := service.NewServiceContainer(
		mockUserRepo,
		mockCategoryRepo,
		mockProductRepo,
		mockQuotationRepo,
		mockOrderRepo,
		mockReviewRepo,
		mockRequirementRepo,
	)

	// Initialize handlers
	handlerContainer := handlers.NewHandlerContainer(serviceContainer)

	// Setup router
	router := mux.NewRouter()
	router.PathPrefix("/api").Handler(http.StripPrefix("/api", createAPIRouter(handlerContainer)))

	return &TestApp{
		Router:           router,
		HandlerContainer: handlerContainer,
		ServiceContainer: serviceContainer,
		TempDir:          tempDir,
	}
}

// createAPIRouter creates the API router for testing
func createAPIRouter(handlers *handlers.HandlerContainer) *mux.Router {
	router := mux.NewRouter()

	// Register routes
	handlers.RegisterPublicRoutes(router)
	handlers.RegisterProtectedRoutes(router)

	return router
}

// cleanup removes test files and directories
func (app *TestApp) cleanup() {
	os.RemoveAll(app.TempDir)
	os.RemoveAll("./uploads") // Clean up uploads directory created by file service
}

// createTestImage creates a simple test image file
func createTestImage(t *testing.T) (string, []byte) {
	// Create a minimal valid JPEG header (simplest possible JPEG)
	jpegHeader := []byte{
		0xFF, 0xD8, // JPEG start marker
		0xFF, 0xE0, // JFIF marker
		0x00, 0x10, // Length
		0x4A, 0x46, 0x49, 0x46, 0x00, // "JFIF\0"
		0x01, 0x01, // Version
		0x01,       // Units
		0x00, 0x48, // X density
		0x00, 0x48, // Y density
		0x00,       // Thumbnail width
		0x00,       // Thumbnail height
		0xFF, 0xD9, // JPEG end marker
	}

	// Create temporary file
	tempFile, err := os.CreateTemp("", "test_image_*.jpg")
	require.NoError(t, err)
	defer tempFile.Close()

	// Write JPEG data
	_, err = tempFile.Write(jpegHeader)
	require.NoError(t, err)

	return tempFile.Name(), jpegHeader
}

// TestProfileImageUpload tests the profile image upload functionality
func TestProfileImageUpload(t *testing.T) {
	app := setupTestApp(t)
	defer app.cleanup()

	t.Run("Upload Profile Image", func(t *testing.T) {
		// Create test image
		imageFile, imageData := createTestImage(t)
		defer os.Remove(imageFile)

		// Create multipart form
		var body bytes.Buffer
		writer := multipart.NewWriter(&body)

		// Add file to form
		fileWriter, err := writer.CreateFormFile("profile_image", "test.jpg")
		require.NoError(t, err)
		_, err = fileWriter.Write(imageData)
		require.NoError(t, err)

		err = writer.Close()
		require.NoError(t, err)

		// Create request
		req := httptest.NewRequest("POST", "/api/upload/profile-image", &body)
		req.Header.Set("Content-Type", writer.FormDataContentType())

		// Record response
		rr := httptest.NewRecorder()
		app.Router.ServeHTTP(rr, req)

		// Assert response
		assert.Equal(t, http.StatusCreated, rr.Code)

		// Parse response
		var response map[string]interface{}
		err = json.Unmarshal(rr.Body.Bytes(), &response)
		require.NoError(t, err)

		// Check response structure
		data, ok := response["data"].(map[string]interface{})
		require.True(t, ok)

		assert.Equal(t, "Profile image uploaded successfully", data["message"])
		assert.NotEmpty(t, data["filename"])
		assert.NotEmpty(t, data["url"])
		assert.True(t, data["size"].(float64) > 0)
		assert.Equal(t, "image/jpeg", data["content_type"])

		// Verify file was created
		filename, ok := data["filename"].(string)
		require.True(t, ok)

		uploadedFilePath := filepath.Join("uploads", "profile-images", filename)
		_, err = os.Stat(uploadedFilePath)
		assert.NoError(t, err, "Uploaded file should exist")
	})

	t.Run("Upload Invalid File Type", func(t *testing.T) {
		// Create test text file
		textContent := []byte("This is not an image")

		// Create multipart form
		var body bytes.Buffer
		writer := multipart.NewWriter(&body)

		// Add file to form
		fileWriter, err := writer.CreateFormFile("profile_image", "test.txt")
		require.NoError(t, err)
		_, err = fileWriter.Write(textContent)
		require.NoError(t, err)

		err = writer.Close()
		require.NoError(t, err)

		// Create request
		req := httptest.NewRequest("POST", "/api/upload/profile-image", &body)
		req.Header.Set("Content-Type", writer.FormDataContentType())

		// Record response
		rr := httptest.NewRecorder()
		app.Router.ServeHTTP(rr, req)

		// Assert response
		assert.Equal(t, http.StatusBadRequest, rr.Code)

		// Parse response
		var response map[string]interface{}
		err = json.Unmarshal(rr.Body.Bytes(), &response)
		require.NoError(t, err)

		// Check error response
		assert.False(t, response["success"].(bool))
		assert.Contains(t, strings.ToLower(fmt.Sprint(response["error"])), "invalid file type")
	})

	t.Run("Upload Missing File", func(t *testing.T) {
		// Create multipart form without file
		var body bytes.Buffer
		writer := multipart.NewWriter(&body)
		err := writer.Close()
		require.NoError(t, err)

		// Create request
		req := httptest.NewRequest("POST", "/api/upload/profile-image", &body)
		req.Header.Set("Content-Type", writer.FormDataContentType())

		// Record response
		rr := httptest.NewRecorder()
		app.Router.ServeHTTP(rr, req)

		// Assert response
		assert.Equal(t, http.StatusBadRequest, rr.Code)

		// Parse response
		var response map[string]interface{}
		err = json.Unmarshal(rr.Body.Bytes(), &response)
		require.NoError(t, err)

		// Check error response
		assert.False(t, response["success"].(bool))
		assert.Contains(t, strings.ToLower(fmt.Sprint(response["error"])), "no file found")
	})
}

// TestFileServing tests serving uploaded files
func TestFileServing(t *testing.T) {
	app := setupTestApp(t)
	defer app.cleanup()

	// First upload a file
	imageFile, imageData := createTestImage(t)
	defer os.Remove(imageFile)

	// Create and upload file
	var body bytes.Buffer
	writer := multipart.NewWriter(&body)
	fileWriter, err := writer.CreateFormFile("profile_image", "test.jpg")
	require.NoError(t, err)
	_, err = fileWriter.Write(imageData)
	require.NoError(t, err)
	err = writer.Close()
	require.NoError(t, err)

	// Upload file
	req := httptest.NewRequest("POST", "/api/upload/profile-image", &body)
	req.Header.Set("Content-Type", writer.FormDataContentType())
	rr := httptest.NewRecorder()
	app.Router.ServeHTTP(rr, req)

	// Parse upload response
	var uploadResponse map[string]interface{}
	err = json.Unmarshal(rr.Body.Bytes(), &uploadResponse)
	require.NoError(t, err)

	data := uploadResponse["data"].(map[string]interface{})
	filename := data["filename"].(string)

	t.Run("Serve Existing File", func(t *testing.T) {
		// Request the uploaded file
		req := httptest.NewRequest("GET", fmt.Sprintf("/api/uploads/profile-images/%s", filename), nil)
		rr := httptest.NewRecorder()
		app.Router.ServeHTTP(rr, req)

		// Assert response
		assert.Equal(t, http.StatusOK, rr.Code)
		assert.Equal(t, "image/jpeg", rr.Header().Get("Content-Type"))
		assert.Equal(t, "public, max-age=86400", rr.Header().Get("Cache-Control"))

		// Check file content matches
		responseBody, err := io.ReadAll(rr.Body)
		require.NoError(t, err)
		assert.Equal(t, imageData, responseBody)
	})

	t.Run("Serve Non-existent File", func(t *testing.T) {
		// Request non-existent file
		req := httptest.NewRequest("GET", "/api/uploads/profile-images/nonexistent.jpg", nil)
		rr := httptest.NewRecorder()
		app.Router.ServeHTTP(rr, req)

		// Assert response
		assert.Equal(t, http.StatusNotFound, rr.Code)
	})
}

// Mock repository implementations for testing
type MockUserRepository struct{}

func (m *MockUserRepository) CreateUser(ctx interface{}, user interface{}) error {
	return nil
}
func (m *MockUserRepository) UserLogin(ctx interface{}, email, password string) (interface{}, error) {
	return nil, nil
}
func (m *MockUserRepository) UserLogout(ctx interface{}, id uuid.UUID) error {
	return nil
}
func (m *MockUserRepository) UpdateUser(ctx interface{}, id uuid.UUID, updates map[string]any) error {
	return nil
}
func (m *MockUserRepository) GetUser(ctx interface{}, id uuid.UUID) (interface{}, error) {
	return nil, nil
}
func (m *MockUserRepository) GetAllUsers(ctx interface{}) ([]interface{}, error) {
	return nil, nil
}
func (m *MockUserRepository) GetUserByEmail(ctx interface{}, email string) (interface{}, error) {
	return nil, nil
}
func (m *MockUserRepository) CheckEmailExists(ctx interface{}, email string, excludeID *uuid.UUID) (bool, error) {
	return false, nil
}
func (m *MockUserRepository) DeleteUser(ctx interface{}, id uuid.UUID) error {
	return nil
}
func (m *MockUserRepository) GetUsersByRole(ctx interface{}, role string, page, limit int) ([]interface{}, int, error) {
	return nil, 0, nil
}
func (m *MockUserRepository) GetUserStats(ctx interface{}) (interface{}, error) {
	return nil, nil
}
func (m *MockUserRepository) UpdateUserPassword(ctx interface{}, id uuid.UUID, passwordHash string) error {
	return nil
}
func (m *MockUserRepository) GetRecentUsers(ctx interface{}, limit int) ([]interface{}, error) {
	return nil, nil
}

// Add other mock repositories (simplified for brevity)
type MockCategoryRepository struct{}
type MockProductRepository struct{}
type MockQuotationRepository struct{}
type MockOrderRepository struct{}
type MockReviewRepository struct{}
type MockRequirementRepository struct{}

// Implement required methods for each mock repository
// (In a real test, you'd implement these properly or use a testing framework that provides mocks)

func TestMain(m *testing.M) {
	// Setup test environment
	code := m.Run()

	// Cleanup
	os.RemoveAll("./uploads")

	os.Exit(code)
}
