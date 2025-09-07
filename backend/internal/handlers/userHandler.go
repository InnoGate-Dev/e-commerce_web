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

	"github.com/google/uuid"
	"github.com/gorilla/mux"
	"golang.org/x/crypto/bcrypt"
)

// UserHandlers contains HTTP handlers for user operations
type UserHandlers struct {
	userService    *service.UserService
	tokenBlacklist *middleware.TokenBlacklist
}

// NewUserHandlers creates a new UserHandlers instance
func NewUserHandlers(userService *service.UserService) *UserHandlers {
	// Get Redis client for token blacklist
	redisClient, _ := database.GetRedisClient()

	return &UserHandlers{
		userService:    userService,
		tokenBlacklist: middleware.NewTokenBlacklist(redisClient),
	}
}

type CreateUserRequest struct {
	Name     string `json:"name" validate:"required,min=2"`
	Email    string `json:"email" validate:"required,email"`
	Password string `json:"password" validate:"required,min=6"`
	Role     string `json:"role,omitempty"`
}

type UpdateUserRequest struct {
	Name  string `json:"name,omitempty"`
	Email string `json:"email,omitempty"`
	Role  string `json:"role,omitempty"`
}

type UpdatePasswordRequest struct {
	NewPassword string `json:"new_password" validate:"required,min=6"`
}

type UserResponse struct {
	ID        uuid.UUID `json:"id"`
	Name      string    `json:"name"`
	Email     string    `json:"email"`
	Role      string    `json:"role"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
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
		ID:        user.ID,
		Name:      user.Name,
		Email:     user.Email,
		Role:      user.Role,
		CreatedAt: user.CreatedAt,
		UpdatedAt: user.UpdatedAt,
	}
}

// Login handles user login
func (h *UserHandlers) Login(w http.ResponseWriter, r *http.Request) {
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

	// Generate JWT token
	token, err := middleware.GenerateToken(user.ID, user.Name, user.Role, []byte(jwtSecret), config.JWTGlobalConfig.ExpirationTime)
	if err != nil {
		log.Printf("Error generating token: %v", err)
		sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to generate authentication token")
		return
	}

	// Log successful token generation
	log.Printf("Successfully generated token for user: %s with role: %s", user.Name, user.Role)

	response := LoginResponse{
		User:  toUserResponse(user),
		Token: token,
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
		// Log the error but continue with logout process
		// This allows users to log out even if their token is missing/invalid
		// which might happen if they're trying to log out after their session expired
		log.Printf("Warning during logout for user %s: %v", id, err)
	}

	// Add the token to the blacklist if we have one
	if tokenString != "" {
		if err := h.tokenBlacklist.BlacklistToken(r.Context(), tokenString, 0); err != nil {
			log.Printf("Warning: Failed to blacklist token during logout: %v", err)
			// Continue with logout process even if blacklisting fails
		}
	}

	// Also blacklist all tokens for this user (more comprehensive)
	if err := h.tokenBlacklist.BlacklistUserTokens(r.Context(), id); err != nil {
		log.Printf("Warning: Failed to blacklist user tokens during logout: %v", err)
		// Continue with logout process even if blacklisting fails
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

	// Set default role if not provided
	if req.Role == "" {
		req.Role = "user"
	}

	user := &domain.User{
		ID:           uuid.New(),
		Name:         req.Name,
		Email:        req.Email,
		PasswordHash: string(hashedPassword),
		Role:         req.Role,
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

	sendJSONResponse(w, http.StatusOK, toUserResponse(user))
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

	sendJSONResponse(w, http.StatusOK, map[string]interface{}{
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
	if req.Role != "" {
		updates["role"] = req.Role
	}

	if len(updates) == 0 {
		sendErrorResponse(w, http.StatusBadRequest, nil, "No fields to update")
		return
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

// GetUsersByRole handles getting users by role with pagination
func (h *UserHandlers) GetUsersByRole(w http.ResponseWriter, r *http.Request) {
	role := r.URL.Query().Get("role")
	if role == "" {
		sendErrorResponse(w, http.StatusBadRequest, nil, "Role parameter is required")
		return
	}

	// Parse pagination parameters
	page := 1
	limit := 10

	if pageStr := r.URL.Query().Get("page"); pageStr != "" {
		if p, err := strconv.Atoi(pageStr); err == nil && p > 0 {
			page = p
		}
	}

	if limitStr := r.URL.Query().Get("limit"); limitStr != "" {
		if l, err := strconv.Atoi(limitStr); err == nil && l > 0 {
			limit = l
		}
	}

	users, total, err := h.userService.GetUsersByRole(r.Context(), role, page, limit)
	if err != nil {
		sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to get users")
		return
	}

	userResponses := make([]*UserResponse, len(users))
	for i, user := range users {
		userResponses[i] = toUserResponse(user)
	}

	totalPages := (total + limit - 1) / limit

	response := PaginatedUsersResponse{
		Users:      userResponses,
		Total:      total,
		Page:       page,
		Limit:      limit,
		TotalPages: totalPages,
	}

	sendJSONResponse(w, http.StatusOK, response)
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

	if err := h.userService.UpdateUserPassword(r.Context(), id, req.NewPassword); err != nil {
		switch err {
		case service.ErrInvalidInput:
			sendErrorResponse(w, http.StatusBadRequest, err, "New password is required")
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

	sendJSONResponse(w, http.StatusOK, map[string]interface{}{
		"users": userResponses,
		"total": len(userResponses),
	})
}

// RegisterPublicRoutes registers public routes that don't require authentication
func (h *UserHandlers) RegisterPublicRoutes(router *mux.Router) {
	// Auth routes - these are public
	router.HandleFunc("/auth/login", h.Login).Methods("POST", "OPTIONS")
	router.HandleFunc("/auth/register", h.CreateUser).Methods("POST", "OPTIONS")
}

// RegisterProtectedRoutes registers routes that require authentication
func (h *UserHandlers) RegisterProtectedRoutes(router *mux.Router) {
	// Auth logout route (requires authentication)
	router.HandleFunc("/auth/logout/{id}", h.Logout).Methods("POST")

	// User CRUD routes
	router.HandleFunc("/users", h.GetAllUsers).Methods("GET")
	router.HandleFunc("/users", h.CreateUser).Methods("POST")
	router.HandleFunc("/users/{id}", h.GetUser).Methods("GET")
	router.HandleFunc("/users/{id}", h.UpdateUser).Methods("PUT")
	router.HandleFunc("/users/{id}", h.DeleteUser).Methods("DELETE")

	// Additional user routes
	router.HandleFunc("/users/email", h.GetUserByEmail).Methods("GET")
	router.HandleFunc("/users/role", h.GetUsersByRole).Methods("GET")
	router.HandleFunc("/users/stats", h.GetUserStats).Methods("GET")
	router.HandleFunc("/users/recent", h.GetRecentUsers).Methods("GET")
	router.HandleFunc("/users/{id}/password", h.UpdateUserPassword).Methods("PUT")
}
