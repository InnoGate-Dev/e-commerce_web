package handlers

import (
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

// UploadProfileImage handles profile image uploads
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
	if err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Failed to save profile image")
		return
	}

	response := UploadResponse{
		Message:     "Profile image uploaded successfully",
		Filename:    fileInfo.Filename,
		URL:         fileInfo.URL,
		Size:        fileInfo.Size,
		ContentType: fileInfo.ContentType,
	}

	sendJSONResponse(w, http.StatusCreated, response)
}

// ServeUploadedFile serves uploaded files
func (h *UploadHandler) ServeUploadedFile(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	category := vars["category"]
	filename := vars["filename"]

	// Get file information using file service
	fileInfo, err := h.fileService.GetFileInfo(category, filename)
	if err != nil {
		if os.IsNotExist(err) {
			sendErrorResponse(w, http.StatusNotFound, err, "File not found")
		} else {
			sendErrorResponse(w, http.StatusBadRequest, err, "Invalid file request")
		}
		return
	}

	// Set appropriate headers
	w.Header().Set("Content-Type", fileInfo.ContentType)
	w.Header().Set("Cache-Control", "public, max-age=86400") // Cache for 1 day

	// Serve file
	http.ServeFile(w, r, fileInfo.Path)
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
	// Upload routes
	router.HandleFunc("/upload/profile-image", h.UploadProfileImage).Methods("POST", "OPTIONS")

	// Serve uploaded files
	router.HandleFunc("/uploads/{category}/{filename}", h.ServeUploadedFile).Methods("GET")

	// Delete uploaded files (protected route)
	router.HandleFunc("/uploads/{category}/{filename}", h.DeleteUploadedFile).Methods("DELETE")
}
