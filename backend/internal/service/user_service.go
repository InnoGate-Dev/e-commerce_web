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
	userRepo repository.UserRepository
}

func NewUserService(userRepo repository.UserRepository) *UserService {
	return &UserService{
		userRepo: userRepo,
	}
}

func (s *UserService) Login(ctx context.Context, email, password string) (*domain.User, error) {
	if email == "" || password == "" {
		return nil, ErrInvalidInput
	}

	user, err := s.userRepo.UserLogin(ctx, email, password)
	if err != nil {
		return nil, ErrInvalidCredentials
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
