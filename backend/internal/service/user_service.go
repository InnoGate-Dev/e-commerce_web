package service

import (
	"context"
	"ecommce-backend/internal/domain"
	"ecommce-backend/internal/repository"
	"time"

	"github.com/google/uuid"
	"golang.org/x/crypto/bcrypt"
)

// UserService handles user business logic
type UserService struct {
	userRepo       repository.UserRepository
	passwordReset  *repository.PasswordResetRepository
	emailService   *EmailService
}


func NewUserService(userRepo repository.UserRepository, passwordResetRepo *repository.PasswordResetRepository, emailService *EmailService) *UserService {
	return &UserService{
		userRepo:      userRepo,
		passwordReset: passwordResetRepo,
		emailService:  emailService,
	}
}


func (s *UserService) Login(ctx context.Context, email, password string) (*domain.User, error) {
	if email == "" || password == "" {
		return nil, ErrInvalidInput
	}

	user, err := s.userRepo.UserLogin(ctx, email, password)
	if err != nil {
		return nil, err
	}

	return user, nil
}

func (s *UserService) CreateUser(ctx context.Context, user *domain.User) error {
	if user.Email == "" || user.PasswordHash == "" {
		return ErrInvalidInput
	}

	// Check if email already exists
	exists, err := s.userRepo.CheckEmailExists(ctx, user.Email, nil)
	if err != nil {
		return err
	}
	if exists {
		return ErrEmailAlreadyExists
	}

	// Set timestamps
	now := time.Now()
	user.CreatedAt = now
	user.UpdatedAt = now

	return s.userRepo.CreateUser(ctx, user)
}

func (s *UserService) UpdateUser(ctx context.Context, id uuid.UUID, updates map[string]any) error {
	// Check if user exists
	_, err := s.userRepo.GetUser(ctx, id)
	if err != nil {
		return ErrUserNotFound
	}

	// Check email uniqueness if email is being updated
	if email, ok := updates["email"].(string); ok {
		exists, err := s.userRepo.CheckEmailExists(ctx, email, &id)
		if err != nil {
			return err
		}
		if exists {
			return ErrEmailAlreadyExists
		}
	}

	// Hash password if it's being updated
	if password, ok := updates["password"].(string); ok {
		hashedPassword, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
		if err != nil {
			return err
		}
		updates["password"] = string(hashedPassword)
	}

	updates["updated_at"] = time.Now()

	return s.userRepo.UpdateUser(ctx, id, updates)
}

func (s *UserService) GetUser(ctx context.Context, id uuid.UUID) (*domain.User, error) {
	user, err := s.userRepo.GetUser(ctx, id)
	if err != nil {
		return nil, ErrUserNotFound
	}
	return user, nil
}

func (s *UserService) GetAllUsers(ctx context.Context) ([]*domain.User, error) {
	return s.userRepo.GetAllUsers(ctx)
}

func (s *UserService) GetUserByEmail(ctx context.Context, email string) (*domain.User, error) {
	if email == "" {
		return nil, ErrInvalidInput
	}

	user, err := s.userRepo.GetUserByEmail(ctx, email)
	if err != nil {
		return nil, ErrUserNotFound
	}
	return user, nil
}

func (s *UserService) Logout(ctx context.Context, id uuid.UUID) error {
	if id == uuid.Nil {
		return ErrInvalidInput
	}

	// Check if user exists
	_, err := s.userRepo.GetUser(ctx, id)
	if err != nil {
		return ErrUserNotFound
	}

	return s.userRepo.UserLogout(ctx, id)
}

func (s *UserService) DeleteUser(ctx context.Context, id uuid.UUID) error {
	// Check if user exists
	_, err := s.userRepo.GetUser(ctx, id)
	if err != nil {
		return ErrUserNotFound
	}

	return s.userRepo.DeleteUser(ctx, id)
}

func (s *UserService) GetUsersByRole(ctx context.Context, role string, page, limit int) ([]*domain.User, int, error) {
	if page < 1 {
		page = 1
	}
	if limit < 1 {
		limit = 10
	}

	return s.userRepo.GetUsersByRole(ctx, role, page, limit)
}

func (s *UserService) GetUserStats(ctx context.Context) (*domain.UserStats, error) {
	return s.userRepo.GetUserStats(ctx)
}

func (s *UserService) UpdateUserPassword(ctx context.Context, id uuid.UUID, currentPassword, newPassword string) error {
	if currentPassword == "" || newPassword == "" {
		return ErrInvalidInput
	}

	// Get user to verify current password
	user, err := s.userRepo.GetUser(ctx, id)
	if err != nil {
		return ErrUserNotFound
	}

	// Verify current password
	err = bcrypt.CompareHashAndPassword([]byte(user.PasswordHash), []byte(currentPassword))
	if err != nil {
		return ErrInvalidCredentials
	}

	// Hash new password
	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(newPassword), bcrypt.DefaultCost)
	if err != nil {
		return err
	}

	return s.userRepo.UpdateUserPassword(ctx, id, string(hashedPassword))
}

func (s *UserService) GetRecentUsers(ctx context.Context, limit int) ([]*domain.User, error) {
	if limit < 1 {
		limit = 10
	}
	return s.userRepo.GetRecentUsers(ctx, limit)
}

// RequestPasswordReset creates a password reset token and sends reset email
func (s *UserService) RequestPasswordReset(ctx context.Context, email string) error {
	if email == "" {
		return ErrInvalidInput
	}

	// Get user by email
	user, err := s.userRepo.GetUserByEmail(ctx, email)
	if err != nil {
		return err
	}

	// Invalidate any existing tokens for this user
	if err := s.passwordReset.InvalidateUserTokens(ctx, user.ID); err != nil {
		return err
	}

	// Generate reset token (cryptographically secure random string)
	tokenValue := uuid.New().String()

	// Create token with 1 hour expiration
	now := time.Now()
	token := &domain.PasswordResetToken{
		ID:        uuid.New(),
		UserID:    user.ID,
		Token:     tokenValue,
		CreatedAt: now,
		ExpiresAt: now.Add(1 * time.Hour),
		Used:      false,
	}

	// Save token to database
	if err := s.passwordReset.CreateToken(ctx, token); err != nil {
		return err
	}

	// Send password reset email
	if err := s.emailService.SendPasswordResetEmail(user.Email, user.Name, tokenValue); err != nil {
		return err
	}

	return nil
}

// ResetPassword validates the token and updates the user's password
func (s *UserService) ResetPassword(ctx context.Context, tokenValue, newPassword string) error {
	if tokenValue == "" || newPassword == "" {
		return ErrInvalidInput
	}

	// Get token from database
	token, err := s.passwordReset.GetTokenByValue(ctx, tokenValue)
	if err != nil {
		return ErrInvalidInput // Don't reveal token doesn't exist
	}

	// Validate token
	if !token.IsValid() {
		if token.IsExpired() {
			return ErrTokenExpired
		}
		return ErrTokenUsed
	}

	// Hash new password
	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(newPassword), bcrypt.DefaultCost)
	if err != nil {
		return err
	}

	// Update user password
	if err := s.userRepo.UpdateUserPassword(ctx, token.UserID, string(hashedPassword)); err != nil {
		return err
	}

	// Mark token as used
	if err := s.passwordReset.MarkTokenAsUsed(ctx, token.ID); err != nil {
		return err
	}

	return nil
}

// GoogleSignIn handles Google OAuth sign-in, creates user if doesn't exist
func (s *UserService) GoogleSignIn(ctx context.Context, googleID, email, name, profileImage string) (*domain.User, error) {
	if email == "" {
		return nil, ErrInvalidInput
	}

	// Try to find existing user by email
	user, err := s.userRepo.GetUserByEmail(ctx, email)
	if err == nil {
		// User exists, return the user
		return user, nil
	}

	// User doesn't exist, create new user
	newUser := &domain.User{
		ID:           uuid.New(),
		Name:         name,
		Email:        email,
		PasswordHash: "", // Google OAuth users don't have passwords
		ProfileImage: &profileImage,
		IsSeller:     false,
		IsAdmin:      false,
		CreatedAt:    time.Now(),
		UpdatedAt:    time.Now(),
	}

	if err := s.userRepo.CreateUser(ctx, newUser); err != nil {
		return nil, err
	}

	// Send welcome email
	if err := s.emailService.SendWelcomeEmail(email, name); err != nil {
		// Log error but don't fail the sign-in
		// TODO: Add proper logging
	}

	return newUser, nil
}
