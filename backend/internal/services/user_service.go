package services

import (
	"context"
	"ecommce-backend/internal/domain"
	"ecommce-backend/internal/repository"
	"ecommce-backend/internal/utils"
	"errors"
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

// user login with improved error handling
func (service *UserService) Login(ctx context.Context, loginRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}) (string, error) {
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

// add user
func (s *UserService) UserRegister(ctx context.Context, addUser struct {
	Name         string `json:"name"`
	Email        string `json:"email"`
	Password     string `json:"password"`
	Role         string `json:"role"`
	Businessname string `json:"businessname"`
	Phone        string `json:"phone"`
	Address      string `json:"address"`
	ProfileImage string `json:"profileimage"`
}) (string, error) {
	// Input validation with specific error messages
	if strings.TrimSpace(addUser.Name) == "" {
		return "", errors.New("name is required")
	}
	if strings.TrimSpace(addUser.Email) == "" {
		return "", errors.New("email is required")
	}
	if strings.TrimSpace(addUser.Password) == "" {
		return "", errors.New("password is required")
	}
	if strings.TrimSpace(addUser.Role) == "" {
		return "", errors.New("role is required")
	}
	if strings.TrimSpace(addUser.Businessname) == "" {
		return "", errors.New("business name is required")
	}
	if strings.TrimSpace(addUser.Phone) == "" {
		return "", errors.New("phone number is required")
	}
	if strings.TrimSpace(addUser.Address) == "" {
		return "", errors.New("address is required")
	}
	if strings.TrimSpace(addUser.ProfileImage) == "" {
		return "", errors.New("profile image is required")
	}

	// Hash password
	hashedPassword, err := utils.HashPassword(addUser.Password)
	if err != nil {
		return "", errors.New("failed to process password")
	}

	// Check if email already exists
	exists, err := s.UserRepository.CheckEmailExists(ctx, addUser.Email, nil)
	if err != nil {
		return "", errors.New("failed to check email availability")
	}
	if exists {
		return "", errors.New("email already exists")
	}

	// Create user domain object
	user := &domain.User{
		ID:           uuid.New(), // You'll need to import "github.com/google/uuid"
		Name:         addUser.Name,
		Email:        addUser.Email,
		PasswordHash: hashedPassword,
		Role:         addUser.Role,
		BusinessName: &addUser.Businessname,
		Phone:        &addUser.Phone,
		Address:      &addUser.Address,
		ProfileImage: &addUser.ProfileImage,
		// Add other fields like CreatedAt, UpdatedAt if needed
	}

	// Create user in repository
	err = s.UserRepository.CreateUser(ctx, user)
	if err != nil {
		return "", err
	}

	return user.ID.String(), nil
}

// Alternative version with better validation structure
func (s *UserService) UserRegisterImproved(ctx context.Context, addUser struct {
	Name         string `json:"name"`
	Email        string `json:"email"`
	Password     string `json:"password"`
	Role         string `json:"role"`
	Businessname string `json:"businessname"`
	Phone        string `json:"phone"`
	Address      string `json:"address"`
	ProfileImage string `json:"profileimage"`
}) (string, error) {
	// Validate all required fields at once
	if err := s.validateUserRegistration(addUser); err != nil {
		return "", err
	}

	// Hash password
	hashedPassword, err := utils.HashPassword(addUser.Password)
	if err != nil {
		return "", errors.New("failed to process password")
	}

	// Check if email already exists
	exists, err := s.UserRepository.CheckEmailExists(ctx, addUser.Email, nil)
	if err != nil {
		return "", errors.New("failed to check email availability")
	}
	if exists {
		return "", errors.New("email already exists")
	}

	// Create user domain object
	user := &domain.User{
		ID:           uuid.New(),
		Name:         addUser.Name,
		Email:        addUser.Email,
		PasswordHash: hashedPassword,
		Role:         addUser.Role,
		BusinessName: &addUser.Businessname,
		Phone:        &addUser.Phone,
		Address:      &addUser.Address,
		ProfileImage: &addUser.ProfileImage,
	}

	// Create user in repository
	err = s.UserRepository.CreateUser(ctx, user)
	if err != nil {
		return "", err
	}

	return user.ID.String(), nil
}

// Helper function for validation
func (s *UserService) validateUserRegistration(addUser struct {
	Name         string `json:"name"`
	Email        string `json:"email"`
	Password     string `json:"password"`
	Role         string `json:"role"`
	Businessname string `json:"businessname"`
	Phone        string `json:"phone"`
	Address      string `json:"address"`
	ProfileImage string `json:"profileimage"`
}) error {
	requiredFields := map[string]string{
		"name":          addUser.Name,
		"email":         addUser.Email,
		"password":      addUser.Password,
		"role":          addUser.Role,
		"business name": addUser.Businessname,
		"phone":         addUser.Phone,
		"address":       addUser.Address,
		"profile image": addUser.ProfileImage,
	}

	for fieldName, fieldValue := range requiredFields {
		if strings.TrimSpace(fieldValue) == "" {
			return errors.New(fieldName + " is required")
		}
	}

	return nil
}
