package services

import (
	"context"
	"ecommce-backend/internal/domain"
	"ecommce-backend/internal/repository"
	"ecommce-backend/internal/utils"
	"errors"
	"regexp"
	"strings"

	"github.com/google/uuid"
)

type UserService struct {
	UserRepository repository.UserRepository
	JwtService     *utils.JWTService
}

func NewUserService(repo repository.UserRepository, jwtService *utils.JWTService) *UserService {
	return &UserService{
		UserRepository: repo,
		JwtService:     jwtService,
	}
}

// LoginRequest struct for login
type LoginRequest struct {
	Email    string `json:"email" binding:"required"`
	Password string `json:"password" binding:"required"`
}

// UserRegistrationRequest struct for registration
type UserRegistrationRequest struct {
	Name         string `json:"name" binding:"required"`
	Email        string `json:"email" binding:"required,email"`
	Password     string `json:"password" binding:"required,min=6"`
	Role         string `json:"role" binding:"required"`
	BusinessName string `json:"businessname" binding:"required"`
	Phone        string `json:"phone" binding:"required"`
	Address      string `json:"address" binding:"required"`
	ProfileImage string `json:"profileimage" binding:"required"`
}

// User login with improved error handling
func (service *UserService) Login(ctx context.Context, loginRequest LoginRequest) (string, error) {
	// Input validation
	if strings.TrimSpace(loginRequest.Email) == "" {
		return "", errors.New("email is required")
	}
	if strings.TrimSpace(loginRequest.Password) == "" {
		return "", errors.New("password is required")
	}

	// Get user by email first to check if user exists
	user, err := service.UserRepository.GetUserByEmail(ctx, loginRequest.Email)
	if err != nil {
		return "", errors.New("invalid email or password")
	}

	// Verify password
	if !utils.CheckPasswordHash(loginRequest.Password, user.PasswordHash) {
		return "", errors.New("invalid email or password")
	}

	// Generate JWT token
	token, err := service.JwtService.GenerateToken(user)
	if err != nil {
		return "", errors.New("failed to generate authentication token")
	}

	return token, nil
}

// User registration with proper validation
func (s *UserService) UserRegister(ctx context.Context, req UserRegistrationRequest) (string, error) {
	// Validate all required fields
	if err := s.validateUserRegistration(req); err != nil {
		return "", err
	}

	// Hash password
	hashedPassword, err := utils.HashPassword(req.Password)
	if err != nil {
		return "", errors.New("failed to process password")
	}

	// Check if email already exists
	exists, err := s.UserRepository.CheckEmailExists(ctx, req.Email, nil)
	if err != nil {
		return "", errors.New("failed to check email availability")
	}
	if exists {
		return "", errors.New("email already exists")
	}

	// Create user domain object
	user := &domain.User{
		ID:           uuid.New(),
		Name:         req.Name,
		Email:        req.Email,
		PasswordHash: hashedPassword,
		Role:         req.Role,
		BusinessName: &req.BusinessName,
		Phone:        &req.Phone,
		Address:      &req.Address,
		ProfileImage: &req.ProfileImage,
	}

	// Create user in repository
	err = s.UserRepository.CreateUser(ctx, user)
	if err != nil {
		return "", err
	}

	return user.ID.String(), nil
}

// Helper function for validation
func (s *UserService) validateUserRegistration(req UserRegistrationRequest) error {
	// Check required fields
	requiredFields := map[string]string{
		"name":          req.Name,
		"email":         req.Email,
		"password":      req.Password,
		"role":          req.Role,
		"business name": req.BusinessName,
		"phone":         req.Phone,
		"address":       req.Address,
		"profile image": req.ProfileImage,
	}

	for fieldName, fieldValue := range requiredFields {
		if strings.TrimSpace(fieldValue) == "" {
			return errors.New(fieldName + " is required")
		}
	}

	// Validate email format
	if !isValidEmail(req.Email) {
		return errors.New("invalid email format")
	}

	// Validate password length
	if len(req.Password) < 6 {
		return errors.New("password must be at least 6 characters long")
	}

	// Validate role (assuming you have specific roles)
	validRoles := []string{"customer", "seller", "admin"}
	if !contains(validRoles, strings.ToLower(req.Role)) {
		return errors.New("invalid role. Must be one of: customer, seller, admin")
	}

	return nil
}

// Helper function to validate email format
func isValidEmail(email string) bool {
	emailRegex := regexp.MustCompile(`^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$`)
	return emailRegex.MatchString(email)
}

// Helper function to check if slice contains a string
func contains(slice []string, item string) bool {
	for _, s := range slice {
		if s == item {
			return true
		}
	}
	return false
}
