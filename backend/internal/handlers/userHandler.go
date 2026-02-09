package handlers

import (
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"strconv"
	"time"

	"ecommce-backend/internal/config"
	"ecommce-backend/internal/domain"
	"ecommce-backend/internal/middleware"
	"ecommce-backend/internal/pkg/database"
	"ecommce-backend/internal/service"
	"ecommce-backend/internal/utils"

	"github.com/google/uuid"
	"github.com/gorilla/mux"
	"golang.org/x/crypto/bcrypt"
)

// UserHandlers contains HTTP handlers for user operations
type UserHandlers struct {
	userService    *service.UserService
	tokenBlacklist *middleware.TokenBlacklist
	fileService    *service.FileService
}

// NewUserHandlers creates a new UserHandlers instance
func NewUserHandlers(userService *service.UserService, fileService *service.FileService) *UserHandlers {
	// Get Redis client for token blacklist
	redisClient, _ := database.GetRedisClient()

	return &UserHandlers{
		userService:    userService,
		tokenBlacklist: middleware.NewTokenBlacklist(redisClient),
		fileService:    fileService,
	}
}

type UpdateUserRequest struct {
	Name         string `json:"name,omitempty"`
	Email        string `json:"email,omitempty"`
	Phone        string `json:"phone,omitempty"`
	Address      string `json:"address,omitempty"`
	IsSeller     *bool  `json:"is_seller,omitempty"`
	IsAdmin      *bool  `json:"is_admin,omitempty"`
	ProfileImage string `json:"profile_image,omitempty"`
}

type UpdatePasswordRequest struct {
	CurrentPassword string `json:"current_password" validate:"required"`
	NewPassword     string `json:"new_password" validate:"required,min=6"`
}

type UserResponse struct {
	ID           uuid.UUID `json:"id"`
	Name         string    `json:"name"`
	Email        string    `json:"email"`
	Phone        *string   `json:"phone,omitempty"`
	Address      *string   `json:"address,omitempty"`
	IsSeller     bool      `json:"is_seller"`
	IsAdmin      bool      `json:"is_admin"`
	ProfileImage *string   `json:"profile_image,omitempty"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

type LoginResponse struct {
	User  *UserResponse `json:"user"`
	Token string        `json:"token,omitempty"` // Add JWT token if you implement auth
}

type LogoutResponse struct {
	Message string `json:"message"`
}

type PaginatedUsersResponse struct {
	Users      []*UserResponse `json:"users"`
	Total      int             `json:"total"`
	Page       int             `json:"page"`
	Limit      int             `json:"limit"`
	TotalPages int             `json:"total_pages"`
}

type ErrorResponse struct {
	Error   string `json:"error"`
	Message string `json:"message,omitempty"`
	Code    int    `json:"code"`
}

// Helper function to convert domain.User to UserResponse
func toUserResponse(user *domain.User) *UserResponse {
	return &UserResponse{
		ID:           user.ID,
		Name:         user.Name,
		Email:        user.Email,
		Phone:        user.Phone,
		Address:      user.Address,
		IsSeller:     user.IsSeller,
		IsAdmin:      user.IsAdmin,
		ProfileImage: user.ProfileImage,
		CreatedAt:    user.CreatedAt,
		UpdatedAt:    user.UpdatedAt,
	}
}

type CreateUserRequest struct {
	Name         string  `json:"name" validate:"required,min=2"`
	Email        string  `json:"email" validate:"required,email"`
	Password     string  `json:"password" validate:"required,min=6"`
	Phone        *string `json:"phone,omitempty"`
	Address      *string `json:"address,omitempty"`
	IsSeller     bool    `json:"is_seller"`
	IsAdmin      bool    `json:"is_admin"`
	ProfileImage *string `json:"profile_image,omitempty"`
}

// Login handles user login
func (h *UserHandlers) Login(w http.ResponseWriter, r *http.Request) {
	fmt.Println("Login endpoint called")
	var req domain.LoginRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid request body")
		return
	}

	user, err := h.userService.Login(r.Context(), req.Email, req.Password)
	if err != nil {
		switch err {
		case service.ErrInvalidInput:
			sendErrorResponse(w, http.StatusBadRequest, err, "Email and password are required")
		case domain.ErrUserNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "User not found")
		case domain.ErrInvalidPassword:
			sendErrorResponse(w, http.StatusUnauthorized, err, "Invalid password")
		case service.ErrInvalidCredentials:
			sendErrorResponse(w, http.StatusUnauthorized, err, "Invalid email or password")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Internal server error")
		}
		return
	}

	// Get JWT secret directly from config for consistency
	jwtSecret := config.JWTGlobalConfig.SecretKey
	if jwtSecret == "" {
		log.Println("CRITICAL: JWT secret is empty!")
		sendErrorResponse(w, http.StatusInternalServerError, fmt.Errorf("JWT configuration error"), "Authentication service unavailable")
		return
	}
	log.Printf("Login: Using JWT secret (length: %d) to generate token", len(jwtSecret))

	// Determine user role based on flags
	var userRole string
	if user.IsAdmin {
		userRole = "admin"
	} else if user.IsSeller {
		userRole = "seller"
	} else {
		userRole = "customer"
	}

	// Generate JWT token
	token, err := middleware.GenerateToken(user.ID, user.Name, userRole, user.IsAdmin, []byte(jwtSecret), config.JWTGlobalConfig.ExpirationTime)
	if err != nil {
		log.Printf("Error generating token: %v", err)
		sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to generate authentication token")
		return
	}

	// Log successful token generation
	log.Printf("Successfully generated token for user: %s", user.Name)

	// Encrypt the JWT token before sending to user
	encryptedToken, err := utils.EncryptJWT(token, []byte(jwtSecret))
	if err != nil {
		log.Printf("Error encrypting token: %v", err)
		sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to secure authentication token")
		return
	}

	response := LoginResponse{
		User:  toUserResponse(user),
		Token: encryptedToken,
	}

	sendJSONResponse(w, http.StatusOK, response)
}

// Logout handles user logout
func (h *UserHandlers) Logout(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	idStr, ok := vars["id"]
	if !ok {
		sendErrorResponse(w, http.StatusBadRequest, nil, "User ID is required")
		return
	}

	id, err := uuid.Parse(idStr)
	if err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid user ID format")
		return
	}

	// Get the token from the request
	tokenString, err := middleware.GetRawToken(r)
	if err != nil {
		log.Printf("Warning during logout for user %s: %v", id, err)
	}

	if tokenString != "" {
		if err := h.tokenBlacklist.BlacklistToken(r.Context(), tokenString, 0); err != nil {
			log.Printf("Warning: Failed to blacklist token during logout: %v", err)
		}
	}

	if err := h.tokenBlacklist.BlacklistUserTokens(r.Context(), id); err != nil {
		log.Printf("Warning: Failed to blacklist user tokens during logout: %v", err)
	}

	// Also log out the user in the database
	if err := h.userService.Logout(r.Context(), id); err != nil {
		switch err {
		case service.ErrInvalidInput:
			sendErrorResponse(w, http.StatusBadRequest, err, "Valid user ID is required")
		case service.ErrUserNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "User not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to logout user")
		}
		return
	}

	sendJSONResponse(w, http.StatusOK, LogoutResponse{
		Message: "User logged out successfully",
	})
}

// CreateUser handles user creation
func (h *UserHandlers) CreateUser(w http.ResponseWriter, r *http.Request) {
	var req CreateUserRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid request body")
		return
	}

	// Hash password
	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
	if err != nil {
		sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to process password")
		return
	}

	user := &domain.User{
		ID:           uuid.New(),
		Name:         req.Name,
		Email:        req.Email,
		PasswordHash: string(hashedPassword),
		Phone:        req.Phone,
		Address:      req.Address,
		IsSeller:     req.IsSeller,
		IsAdmin:      req.IsAdmin,
		ProfileImage: req.ProfileImage,
	}

	if err := h.userService.CreateUser(r.Context(), user); err != nil {
		switch err {
		case service.ErrInvalidInput:
			sendErrorResponse(w, http.StatusBadRequest, err, "Name, email, and password are required")
		case service.ErrEmailAlreadyExists:
			sendErrorResponse(w, http.StatusConflict, err, "Email already exists")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to create user")
		}
		return
	}

	sendJSONResponse(w, http.StatusCreated, map[string]interface{}{
		"message": "User created successfully",
		"user":    toUserResponse(user),
	})
}

// enable seller mode
func (h *UserHandlers) EnableSellerMode(w http.ResponseWriter, r *http.Request) {

}

// disable seller mode
func (h *UserHandlers) DisableSellerMode(w http.ResponseWriter, r *http.Request) {

}

// GetUser handles getting a user by ID
func (h *UserHandlers) GetUser(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	idStr, ok := vars["id"]
	if !ok {
		sendErrorResponse(w, http.StatusBadRequest, nil, "User ID is required")
		return
	}

	id, err := uuid.Parse(idStr)
	if err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid user ID format")
		return
	}

	user, err := h.userService.GetUser(r.Context(), id)
	if err != nil {
		switch err {
		case service.ErrUserNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "User not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to get user")
		}
		return
	}

	// Generate fresh signed URL for profile image if it exists
	userResponse := toUserResponse(user)
	if userResponse.ProfileImage != nil && *userResponse.ProfileImage != "" {
		signedURL, err := h.fileService.GetSignedURLForImage(*userResponse.ProfileImage)
		if err == nil && signedURL != "" {
			userResponse.ProfileImage = &signedURL
		}
		// If error, keep original URL as fallback
	}

	sendJSONResponse(w, http.StatusOK, userResponse)
}

// GetAllUsers handles getting all users
func (h *UserHandlers) GetAllUsers(w http.ResponseWriter, r *http.Request) {
	users, err := h.userService.GetAllUsers(r.Context())
	if err != nil {
		sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to get users")
		return
	}

	userResponses := make([]*UserResponse, len(users))
	for i, user := range users {
		userResponses[i] = toUserResponse(user)
	}

	sendJSONResponse(w, http.StatusOK, map[string]any{
		"users": userResponses,
		"total": len(userResponses),
	})
}

// UpdateUser handles user updates
func (h *UserHandlers) UpdateUser(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	idStr, ok := vars["id"]
	if !ok {
		sendErrorResponse(w, http.StatusBadRequest, nil, "User ID is required")
		return
	}

	id, err := uuid.Parse(idStr)
	if err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid user ID format")
		return
	}

	var req UpdateUserRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid request body")
		return
	}

	updates := make(map[string]any)
	if req.Name != "" {
		updates["name"] = req.Name
	}
	if req.Email != "" {
		updates["email"] = req.Email
	}
	if req.Phone != "" {
		updates["phone"] = req.Phone
	}
	if req.Address != "" {
		updates["address"] = req.Address
	}
	if req.IsSeller != nil {
		updates["is_seller"] = *req.IsSeller
	}
	if req.IsAdmin != nil {
		updates["is_admin"] = *req.IsAdmin
	}
	if req.ProfileImage != "" {
		updates["profile_image"] = req.ProfileImage

		// If profile image is being updated, we should clean up the old one
		currentUser, err := h.userService.GetUser(r.Context(), id)
		if err == nil && currentUser.ProfileImage != nil && *currentUser.ProfileImage != "" {
			if *currentUser.ProfileImage != req.ProfileImage {
				if err := h.fileService.DeleteImageFromGCS(*currentUser.ProfileImage); err != nil {
					log.Printf("Warning: Failed to delete old profile image %s: %v", *currentUser.ProfileImage, err)
				} else {
					log.Printf("Successfully deleted old profile image: %s", *currentUser.ProfileImage)
				}
			}
		}
	}

	if err := h.userService.UpdateUser(r.Context(), id, updates); err != nil {
		switch err {
		case service.ErrUserNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "User not found")
		case service.ErrEmailAlreadyExists:
			sendErrorResponse(w, http.StatusConflict, err, "Email already exists")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to update user")
		}
		return
	}

	sendJSONResponse(w, http.StatusOK, map[string]string{
		"message": "User updated successfully",
	})
}

// DeleteUser handles user deletion
func (h *UserHandlers) DeleteUser(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	idStr, ok := vars["id"]
	if !ok {
		sendErrorResponse(w, http.StatusBadRequest, nil, "User ID is required")
		return
	}

	id, err := uuid.Parse(idStr)
	if err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid user ID format")
		return
	}

	if err := h.userService.DeleteUser(r.Context(), id); err != nil {
		switch err {
		case service.ErrUserNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "User not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to delete user")
		}
		return
	}

	sendJSONResponse(w, http.StatusOK, map[string]string{
		"message": "User deleted successfully",
	})
}

// GetUserByEmail handles getting a user by email
func (h *UserHandlers) GetUserByEmail(w http.ResponseWriter, r *http.Request) {
	email := r.URL.Query().Get("email")
	if email == "" {
		sendErrorResponse(w, http.StatusBadRequest, nil, "Email parameter is required")
		return
	}

	user, err := h.userService.GetUserByEmail(r.Context(), email)
	if err != nil {
		switch err {
		case service.ErrInvalidInput:
			sendErrorResponse(w, http.StatusBadRequest, err, "Invalid email")
		case service.ErrUserNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "User not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to get user")
		}
		return
	}

	sendJSONResponse(w, http.StatusOK, toUserResponse(user))
}

// GetUserStats handles getting user statistics
func (h *UserHandlers) GetUserStats(w http.ResponseWriter, r *http.Request) {
	stats, err := h.userService.GetUserStats(r.Context())
	if err != nil {
		sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to get user stats")
		return
	}

	sendJSONResponse(w, http.StatusOK, stats)
}

// UpdateUserPassword handles password updates
func (h *UserHandlers) UpdateUserPassword(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	idStr, ok := vars["id"]
	if !ok {
		sendErrorResponse(w, http.StatusBadRequest, nil, "User ID is required")
		return
	}

	id, err := uuid.Parse(idStr)
	if err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid user ID format")
		return
	}

	var req UpdatePasswordRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid request body")
		return
	}

	// Validate both passwords are provided
	if req.CurrentPassword == "" || req.NewPassword == "" {
		sendErrorResponse(w, http.StatusBadRequest, nil, "Current password and new password are required")
		return
	}

	if err := h.userService.UpdateUserPassword(r.Context(), id, req.CurrentPassword, req.NewPassword); err != nil {
		switch err {
		case service.ErrInvalidInput:
			sendErrorResponse(w, http.StatusBadRequest, err, "Current password and new password are required")
		case service.ErrInvalidCredentials:
			sendErrorResponse(w, http.StatusUnauthorized, err, "Current password is incorrect")
		case service.ErrUserNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "User not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to update password")
		}
		return
	}

	sendJSONResponse(w, http.StatusOK, map[string]string{
		"message": "Password updated successfully",
	})
}

// GetRecentUsers handles getting recent users
func (h *UserHandlers) GetRecentUsers(w http.ResponseWriter, r *http.Request) {
	limit := 10
	if limitStr := r.URL.Query().Get("limit"); limitStr != "" {
		if l, err := strconv.Atoi(limitStr); err == nil && l > 0 {
			limit = l
		}
	}

	users, err := h.userService.GetRecentUsers(r.Context(), limit)
	if err != nil {
		sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to get recent users")
		return
	}

	userResponses := make([]*UserResponse, len(users))
	for i, user := range users {
		userResponses[i] = toUserResponse(user)
	}

	sendJSONResponse(w, http.StatusOK, map[string]any{
		"users": userResponses,
		"total": len(userResponses),
	})
}

// UploadAndUpdateProfileImage handles uploading a new profile image and updating the user in one step
func (h *UserHandlers) UploadAndUpdateProfileImage(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	idStr, ok := vars["id"]
	if !ok {
		sendErrorResponse(w, http.StatusBadRequest, nil, "User ID is required")
		return
	}

	id, err := uuid.Parse(idStr)
	if err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid user ID format")
		return
	}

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

	// Get current user to check for existing profile image
	currentUser, err := h.userService.GetUser(r.Context(), id)
	if err != nil {
		switch err {
		case service.ErrUserNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "User not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to get user")
		}
		return
	}

	// Use file service to save the profile image
	fileInfo, err := h.fileService.SaveProfileImage(file, header)
	if err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Failed to save profile image")
		return
	}

	// Update user with new profile image URL
	updates := map[string]any{
		"profile_image": fileInfo.URL,
	}

	if err := h.userService.UpdateUser(r.Context(), id, updates); err != nil {
		// If user update fails, clean up the uploaded file
		if cleanupErr := h.fileService.DeleteProfileImage(fileInfo.Filename); cleanupErr != nil {
			log.Printf("Warning: Failed to cleanup uploaded file after user update failure: %v", cleanupErr)
		}

		switch err {
		case service.ErrUserNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "User not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to update user profile image")
		}
		return
	}

	// Clean up old profile image if it exists (after successful update)
	if currentUser.ProfileImage != nil && *currentUser.ProfileImage != "" {
		if *currentUser.ProfileImage != fileInfo.URL {
			// Don't fail the request if cleanup fails, just log it
			// Use DeleteImageFromGCS which handles both full URLs and paths
			if err := h.fileService.DeleteImageFromGCS(*currentUser.ProfileImage); err != nil {
				log.Printf("Warning: Failed to delete old profile image %s: %v", *currentUser.ProfileImage, err)
			} else {
				log.Printf("Successfully deleted old profile image: %s", *currentUser.ProfileImage)
			}
		}
	}

	// Return success response with file info
	response := map[string]interface{}{
		"message": "Profile image uploaded and updated successfully",
		"file": map[string]interface{}{
			"filename":     fileInfo.Filename,
			"url":          fileInfo.URL,
			"size":         fileInfo.Size,
			"content_type": fileInfo.ContentType,
		},
		"user": toUserResponse(currentUser), // Return updated user info
	}

	sendJSONResponse(w, http.StatusOK, response)
}

// ForgotPassword handles forgot password requests
func (h *UserHandlers) ForgotPassword(w http.ResponseWriter, r *http.Request) {
	var req struct {
		Email string `json:"email" validate:"required,email"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid request body")
		return
	}

	if req.Email == "" {
		sendErrorResponse(w, http.StatusBadRequest, nil, "Email is required")
		return
	}

	// Request password reset (service handles everything including email sending)
	// Request password reset (service handles everything including email sending)
	if err := h.userService.RequestPasswordReset(r.Context(), req.Email); err != nil {
		switch err {
		case domain.ErrUserNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "User with this email does not exist")
		default:
			log.Printf("Password reset error for email %s: %v", req.Email, err)
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to send password reset email")
		}
		return
	}

	// Return success message
	sendJSONResponse(w, http.StatusOK, map[string]string{
		"message": "Password reset link sent to your email",
	})
}

// ResetPassword handles password reset with token
func (h *UserHandlers) ResetPassword(w http.ResponseWriter, r *http.Request) {
	var req struct {
		Token       string `json:"token" validate:"required"`
		NewPassword string `json:"new_password" validate:"required,min=6"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid request body")
		return
	}

	if req.Token == "" || req.NewPassword == "" {
		sendErrorResponse(w, http.StatusBadRequest, nil, "Token and new password are required")
		return
	}

	// Reset password
	err := h.userService.ResetPassword(r.Context(), req.Token, req.NewPassword)
	if err != nil {
		switch err {
		case service.ErrInvalidInput:
			sendErrorResponse(w, http.StatusBadRequest, err, "Invalid or expired token")
		case service.ErrTokenExpired:
			sendErrorResponse(w, http.StatusBadRequest, err, "Password reset link has expired. Please request a new one")
		case service.ErrTokenUsed:
			sendErrorResponse(w, http.StatusBadRequest, err, "Password reset link has already been used")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to reset password")
		}
		return
	}

	sendJSONResponse(w, http.StatusOK, map[string]string{
		"message": "Password has been reset successfully. You can now login with your new password",
	})
}

// GoogleAuth handles Google OAuth authentication
func (h *UserHandlers) GoogleAuth(w http.ResponseWriter, r *http.Request) {
	var req struct {
		GoogleID     string `json:"google_id"`
		Email        string `json:"email" validate:"required,email"`
		Name         string `json:"name" validate:"required"`
		ProfileImage string `json:"profile_image"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid request body")
		return
	}

	if req.Email == "" {
		sendErrorResponse(w, http.StatusBadRequest, nil, "Email is required")
		return
	}

	// Process Google sign-in (creates user if doesn't exist)
	user, err := h.userService.GoogleSignIn(r.Context(), req.GoogleID, req.Email, req.Name, req.ProfileImage)
	if err != nil {
		switch err {
		case service.ErrInvalidInput:
			sendErrorResponse(w, http.StatusBadRequest, err, "Invalid Google authentication data")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to authenticate with Google")
		}
		return
	}

	// Get JWT secret
	jwtSecret := config.JWTGlobalConfig.SecretKey
	if jwtSecret == "" {
		sendErrorResponse(w, http.StatusInternalServerError, fmt.Errorf("JWT configuration error"), "Authentication service unavailable")
		return
	}

	// Determine user role
	var userRole string
	if user.IsAdmin {
		userRole = "admin"
	} else if user.IsSeller {
		userRole = "seller"
	} else {
		userRole = "customer"
	}

	// Generate JWT token
	token, err := middleware.GenerateToken(user.ID, user.Name, userRole, user.IsAdmin, []byte(jwtSecret), config.JWTGlobalConfig.ExpirationTime)
	if err != nil {
		sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to generate authentication token")
		return
	}

	// Encrypt the JWT token
	encryptedToken, err := utils.EncryptJWT(token, []byte(jwtSecret))
	if err != nil {
		sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to secure authentication token")
		return
	}

	response := LoginResponse{
		User:  toUserResponse(user),
		Token: encryptedToken,
	}

	sendJSONResponse(w, http.StatusOK, response)
}

// RegisterPublicRoutes registers public routes that don't require authentication
func (h *UserHandlers) RegisterPublicRoutes(router *mux.Router) {
	// Auth routes - these are public
	router.HandleFunc("/auth/login", h.Login).Methods("POST", "OPTIONS")
	router.HandleFunc("/auth/register", h.CreateUser).Methods("POST", "OPTIONS")
	router.HandleFunc("/auth/forgot-password", h.ForgotPassword).Methods("POST", "OPTIONS")
	router.HandleFunc("/auth/reset-password", h.ResetPassword).Methods("POST", "OPTIONS")
	router.HandleFunc("/auth/google", h.GoogleAuth).Methods("POST", "OPTIONS")
}

// UpdateUserProfileImage handles updating only the profile image
func (h *UserHandlers) UpdateUserProfileImage(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	idStr, ok := vars["id"]
	if !ok {
		sendErrorResponse(w, http.StatusBadRequest, nil, "User ID is required")
		return
	}

	id, err := uuid.Parse(idStr)
	if err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid user ID format")
		return
	}

	var req struct {
		ProfileImageURL string `json:"profile_image_url" validate:"required"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid request body")
		return
	}

	if req.ProfileImageURL == "" {
		sendErrorResponse(w, http.StatusBadRequest, nil, "Profile image URL is required")
		return
	}

	// Get current user to check for existing profile image
	currentUser, err := h.userService.GetUser(r.Context(), id)
	if err != nil {
		switch err {
		case service.ErrUserNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "User not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to get user")
		}
		return
	}

	// Clean up old profile image if it exists
	if currentUser.ProfileImage != nil && *currentUser.ProfileImage != "" {
		// Use DeleteImageFromGCS which properly handles signed URLs and object paths
		// Don't fail the update if cleanup fails, just log it
		if err := h.fileService.DeleteImageFromGCS(*currentUser.ProfileImage); err != nil {
			log.Printf("Warning: Failed to delete old profile image: %v", err)
		}
	}

	updates := map[string]any{
		"profile_image": req.ProfileImageURL,
	}

	if err := h.userService.UpdateUser(r.Context(), id, updates); err != nil {
		switch err {
		case service.ErrUserNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "User not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to update profile image")
		}
		return
	}

	sendJSONResponse(w, http.StatusOK, map[string]string{
		"message": "Profile image updated successfully",
	})
}

// RegisterProtectedRoutes registers routes that require authentication
func (h *UserHandlers) RegisterProtectedRoutes(router *mux.Router) {
	// Auth logout route (requires authentication)
	router.HandleFunc("/auth/logout/{id}", h.Logout).Methods("POST", "OPTIONS")

	// User CRUD routes
	router.HandleFunc("/users", h.GetAllUsers).Methods("GET", "OPTIONS")
	router.HandleFunc("/users", h.CreateUser).Methods("POST", "OPTIONS")
	router.HandleFunc("/users/{id}", h.GetUser).Methods("GET", "OPTIONS")
	router.HandleFunc("/users/{id}", h.UpdateUser).Methods("PUT", "OPTIONS")
	router.HandleFunc("/users/{id}", h.DeleteUser).Methods("DELETE", "OPTIONS")

	// Additional user routes
	router.HandleFunc("/users/email", h.GetUserByEmail).Methods("GET", "OPTIONS")
	router.HandleFunc("/users/stats", h.GetUserStats).Methods("GET", "OPTIONS")
	router.HandleFunc("/users/recent", h.GetRecentUsers).Methods("GET", "OPTIONS")
	router.HandleFunc("/users/{id}/password", h.UpdateUserPassword).Methods("PUT", "OPTIONS")
	router.HandleFunc("/users/{id}/profile-image", h.UpdateUserProfileImage).Methods("PUT", "OPTIONS")
	router.HandleFunc("/users/{id}/upload-profile-image", h.UploadAndUpdateProfileImage).Methods("POST", "OPTIONS")
}
