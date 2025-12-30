package handlers

import (
	"fmt"
	"net/http"
	"os"

	"ecommce-backend/internal/service"

	"github.com/gorilla/mux"
)

// UploadHandler handles file uploads
type UploadHandler struct {
	fileService *service.FileService
}

// NewUploadHandler creates a new upload handler
func NewUploadHandler(fileService *service.FileService) *UploadHandler {
	return &UploadHandler{
		fileService: fileService,
	}
}

// UploadResponse represents the response after a successful upload
type UploadResponse struct {
	Message     string `json:"message"`
	Filename    string `json:"filename"`
	URL         string `json:"url"`
	Size        int64  `json:"size"`
	ContentType string `json:"content_type"`
}

// UploadImage handles generic image uploads (product, profile, etc.)
func (h *UploadHandler) UploadImage(w http.ResponseWriter, r *http.Request) {
	// Parse multipart form with size limit
	if err := r.ParseMultipartForm(10 << 20); err != nil { // 10MB limit
		sendErrorResponse(w, http.StatusBadRequest, err, "File too large or invalid form data")
		return
	}

	// Get image type from form (product, profile, shop, etc.)
	imageType := r.FormValue("type")
	if imageType == "" {
		imageType = "product" // Default to product
	}

	// Get file from form
	file, header, err := r.FormFile("image")
	if err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "No file found in form data")
		return
	}
	defer file.Close()

	var fileInfo *service.FileInfo
	
	// Use appropriate service method based on type
	switch imageType {
	case "profile":
		fileInfo, err = h.fileService.SaveProfileImage(file, header)
	case "product":
		fileInfo, err = h.fileService.SaveProductImage(file, header)
	case "product_model":
		// Product model images go to product_model folder
		fileInfo, err = h.fileService.SaveProductModelImage(file, header)
	case "logo":
		fileInfo, err = h.fileService.SaveLogoImage(file, header)
	case "banner":
		fileInfo, err = h.fileService.SaveBannerImage(file, header)
	default:
		// Default to product image
		fileInfo, err = h.fileService.SaveProductImage(file, header)
	}
	
	if err != nil {
		fmt.Printf("[UploadImage] ERROR: Failed to save %s image: %v\n", imageType, err)
		sendErrorResponse(w, http.StatusBadRequest, err, fmt.Sprintf("Failed to save %s image", imageType))
		return
	}

	fmt.Printf("[UploadImage] SUCCESS: Image saved\n")
	fmt.Printf("[UploadImage] FileInfo.Filename: %s\n", fileInfo.Filename)
	fmt.Printf("[UploadImage] FileInfo.Path: %s\n", fileInfo.Path)
	fmt.Printf("[UploadImage] FileInfo.URL: %s\n", fileInfo.URL)
	fmt.Printf("[UploadImage] FileInfo.Size: %d\n", fileInfo.Size)

	response := UploadResponse{
		Message:     fmt.Sprintf("%s image uploaded successfully", imageType),
		Filename:    fileInfo.Filename,
		URL:         fileInfo.Path, // Return object path for database storage
		Size:        fileInfo.Size,
		ContentType: fileInfo.ContentType,
	}

	fmt.Printf("[UploadImage] Response.URL: %s\n", response.URL)
	fmt.Printf("[UploadImage] Full response: %+v\n", response)

	sendJSONResponse(w, http.StatusCreated, response)
}

// UploadProfileImage handles profile image uploads (legacy support)
func (h *UploadHandler) UploadProfileImage(w http.ResponseWriter, r *http.Request) {
	// Parse multipart form with size limit
	if err := r.ParseMultipartForm(10 << 20); err != nil { // 10MB limit
		sendErrorResponse(w, http.StatusBadRequest, err, "File too large or invalid form data")
		return
	}

	// Get file from form
	file, header, err := r.FormFile("profile_image")
	if err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "No file found in form data")
		return
	}
	defer file.Close()

	// Use file service to save the profile image
	fileInfo, err := h.fileService.SaveProfileImage(file, header)
	fmt.Print("profile image uploading info : ")
	fmt.Print(fileInfo)
	fmt.Print(err)
	if err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Failed to save profile image")
		return
	}

	response := UploadResponse{
		Message:     "Profile image uploaded successfully",
		Filename:    fileInfo.Filename,
		URL:         fileInfo.Path, // Return object path for database storage
		Size:        fileInfo.Size,
		ContentType: fileInfo.ContentType,
	}

	sendJSONResponse(w, http.StatusCreated, response)
}

// DeleteUploadedFile deletes an uploaded file
func (h *UploadHandler) DeleteUploadedFile(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	category := vars["category"]
	filename := vars["filename"]

	var err error
	switch category {
	case "profile-images":
		err = h.fileService.DeleteProfileImage(filename)
	default:
		sendErrorResponse(w, http.StatusBadRequest, nil, "Invalid file category")
		return
	}

	if err != nil {
		if os.IsNotExist(err) {
			sendErrorResponse(w, http.StatusNotFound, err, "File not found")
		} else {
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to delete file")
		}
		return
	}

	sendJSONResponse(w, http.StatusOK, map[string]string{
		"message": "File deleted successfully",
	})
}

// RegisterUploadRoutes registers upload-related routes
func (h *UploadHandler) RegisterUploadRoutes(router *mux.Router) {
	// Generic upload endpoint for all image types
	router.HandleFunc("/upload", h.UploadImage).Methods("POST", "OPTIONS")
	
	// Legacy specific upload routes
	router.HandleFunc("/upload/profile-image", h.UploadProfileImage).Methods("POST", "OPTIONS")

	// GCS serves files directly - no need for local file serving route
	// router.HandleFunc("/uploads/{category}/{filename}", h.ServeUploadedFile).Methods("GET")

	// Delete uploaded files (protected route)
	router.HandleFunc("/uploads/{category}/{filename}", h.DeleteUploadedFile).Methods("DELETE")
}
