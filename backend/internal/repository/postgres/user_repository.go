package repository

import (
	"context"
	"database/sql"
	"fmt"

	"ecommce-backend/internal/domain"
	query "ecommce-backend/internal/query/postgres"
	"ecommce-backend/internal/repository"

	"github.com/google/uuid"
)

type userRepository struct {
	db      *sql.DB
	queries *query.Queries
}

// NewUserRepository creates a new PostgreSQL user repository
func NewUserRepository(db *sql.DB) repository.UserRepository {
	return &userRepository{
		db:      db,
		queries: query.New(db),
	}
}

// CreateUser creates a new user in the database
func (r *userRepository) CreateUser(ctx context.Context, user *domain.User) error {
	params := query.CreateUserParams{
		Name:         user.Name,
		Email:        user.Email,
		PasswordHash: user.PasswordHash,
		Role:         user.Role,
		BusinessName: sql.NullString{String: stringPtrToString(user.BusinessName), Valid: user.BusinessName != nil},
		Phone:        sql.NullString{String: stringPtrToString(user.Phone), Valid: user.Phone != nil},
		Address:      sql.NullString{String: stringPtrToString(user.Address), Valid: user.Address != nil},
		ProfileImage: sql.NullString{String: stringPtrToString(user.ProfileImage), Valid: user.ProfileImage != nil},
	}

	createdUser, err := r.queries.CreateUser(ctx, params)
	if err != nil {
		return fmt.Errorf("failed to create user: %w", err)
	}

	// Update the user with the generated data
	user.ID = createdUser.ID
	user.CreatedAt = createdUser.CreatedAt
	user.UpdatedAt = createdUser.UpdatedAt

	return nil
}

// UpdateUser updates a user with partial updates
func (r *userRepository) UpdateUser(ctx context.Context, id uuid.UUID, updates map[string]any) error {
	params := query.UpdateUserPartialParams{
		ID: id,
	}

	// Map the updates to the appropriate parameters
	if name, ok := updates["name"].(string); ok {
		params.Column2 = name
	} else {
		params.Column2 = ""
	}

	if email, ok := updates["email"].(string); ok {
		params.Column3 = email
	} else {
		params.Column3 = ""
	}

	if passwordHash, ok := updates["password_hash"].(string); ok {
		params.Column4 = passwordHash
	} else {
		params.Column4 = ""
	}

	if role, ok := updates["role"].(string); ok {
		params.Column5 = role
	} else {
		params.Column5 = ""
	}

	if businessName, ok := updates["business_name"].(string); ok {
		params.Column6 = businessName
	} else {
		params.Column6 = ""
	}

	if phone, ok := updates["phone"].(string); ok {
		params.Column7 = phone
	} else {
		params.Column7 = ""
	}

	if address, ok := updates["address"].(string); ok {
		params.Column8 = address
	} else {
		params.Column8 = ""
	}

	if profileImage, ok := updates["profile_image"].(string); ok {
		params.Column9 = profileImage
	} else {
		params.Column9 = ""
	}

	err := r.queries.UpdateUserPartial(ctx, params)
	if err != nil {
		return fmt.Errorf("failed to update user: %w", err)
	}

	return nil
}

// GetUser gets a user by ID
func (r *userRepository) GetUser(ctx context.Context, id uuid.UUID) (*domain.User, error) {
	user, err := r.queries.GetUserByID(ctx, id)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, fmt.Errorf("user not found")
		}
		return nil, fmt.Errorf("failed to get user: %w", err)
	}

	return sqlcUserToDomain(user), nil
}

// GetAllUsers gets all users
func (r *userRepository) GetAllUsers(ctx context.Context) ([]*domain.User, error) {
	users, err := r.queries.GetAllUsers(ctx)
	if err != nil {
		return nil, fmt.Errorf("failed to get all users: %w", err)
	}

	domainUsers := make([]*domain.User, len(users))
	for i, user := range users {
		domainUsers[i] = sqlcUserToDomain(user)
	}

	return domainUsers, nil
}

// GetUserByEmail gets a user by email
func (r *userRepository) GetUserByEmail(ctx context.Context, email string) (*domain.User, error) {
	user, err := r.queries.GetUserByEmail(ctx, email)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, fmt.Errorf("user not found")
		}
		return nil, fmt.Errorf("failed to get user by email: %w", err)
	}

	return sqlcUserToDomain(user), nil
}

// CheckEmailExists checks if an email already exists (excluding a specific user ID)
func (r *userRepository) CheckEmailExists(ctx context.Context, email string, excludeID *uuid.UUID) (bool, error) {
	if excludeID == nil {
		// Use the new query for checking email existence without exclusion
		exists, err := r.queries.CheckEmailExistsForNew(ctx, email)
		if err != nil {
			return false, fmt.Errorf("failed to check email exists: %w", err)
		}
		return exists, nil
	}

	params := query.CheckEmailExistsParams{
		Email: email,
		ID:    *excludeID,
	}

	exists, err := r.queries.CheckEmailExists(ctx, params)
	if err != nil {
		return false, fmt.Errorf("failed to check email exists: %w", err)
	}

	return exists, nil
}

// DeleteUser deletes a user by ID
func (r *userRepository) DeleteUser(ctx context.Context, id uuid.UUID) error {
	err := r.queries.DeleteUserByID(ctx, id)
	if err != nil {
		return fmt.Errorf("failed to delete user: %w", err)
	}

	return nil
}

// GetUsersByRole gets users by role with pagination
func (r *userRepository) GetUsersByRole(ctx context.Context, role string, page, limit int) ([]*domain.User, int, error) {
	offset := (page - 1) * limit

	params := query.GetUsersByRoleParams{
		Role:   role,
		Limit:  int32(limit),
		Offset: int32(offset),
	}

	users, err := r.queries.GetUsersByRole(ctx, params)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to get users by role: %w", err)
	}

	// Get total count
	totalCount, err := r.queries.CountUsersByRole(ctx, role)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to count users by role: %w", err)
	}

	domainUsers := make([]*domain.User, len(users))
	for i, user := range users {
		domainUsers[i] = sqlcUserToDomain(user)
	}

	return domainUsers, int(totalCount), nil
}

// GetUserStats returns user statistics
func (r *userRepository) GetUserStats(ctx context.Context) (*domain.UserStats, error) {
	stats, err := r.queries.GetUserStats(ctx)
	if err != nil {
		return nil, fmt.Errorf("failed to get user stats: %w", err)
	}

	return &domain.UserStats{
		TotalUsers:  int(stats.TotalUsers),
		Customers:   int(stats.Customers),
		Sellers:     int(stats.Sellers),
		Admins:      int(stats.Admins),
		RecentUsers: int(stats.RecentUsers),
	}, nil
}

// UpdateUserPassword updates only the user's password
func (r *userRepository) UpdateUserPassword(ctx context.Context, id uuid.UUID, passwordHash string) error {
	params := query.UpdateUserPasswordParams{
		ID:           id,
		PasswordHash: passwordHash,
	}

	err := r.queries.UpdateUserPassword(ctx, params)
	if err != nil {
		return fmt.Errorf("failed to update user password: %w", err)
	}

	return nil
}

// GetRecentUsers gets recently created users
func (r *userRepository) GetRecentUsers(ctx context.Context, limit int) ([]*domain.User, error) {
	users, err := r.queries.GetRecentUsers(ctx, int32(limit))
	if err != nil {
		return nil, fmt.Errorf("failed to get recent users: %w", err)
	}

	domainUsers := make([]*domain.User, len(users))
	for i, user := range users {
		domainUsers[i] = sqlcUserToDomain(user)
	}

	return domainUsers, nil
}

// Helper functions

// sqlcUserToDomain converts sqlc User model to domain User
func sqlcUserToDomain(user query.User) *domain.User {
	return &domain.User{
		ID:           user.ID,
		Name:         user.Name,
		Email:        user.Email,
		PasswordHash: user.PasswordHash,
		Role:         user.Role,
		BusinessName: nullStringToStringPtr(user.BusinessName),
		Phone:        nullStringToStringPtr(user.Phone),
		Address:      nullStringToStringPtr(user.Address),
		ProfileImage: nullStringToStringPtr(user.ProfileImage),
		CreatedAt:    user.CreatedAt,
		UpdatedAt:    user.UpdatedAt,
	}
}

// nullStringToStringPtr converts sql.NullString to *string
func nullStringToStringPtr(ns sql.NullString) *string {
	if !ns.Valid {
		return nil
	}
	return &ns.String
}

// stringPtrToString converts *string to string (empty string if nil)
func stringPtrToString(s *string) string {
	if s == nil {
		return ""
	}
	return *s
}
