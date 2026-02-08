package repository

import (
	"context"
	"database/sql"
	"fmt"
	"time"

	"ecommce-backend/internal/domain"

	"github.com/google/uuid"
)

// PasswordResetRepository handles password reset token operations
type PasswordResetRepository struct {
	db *sql.DB
}

// NewPasswordResetRepository creates a new password reset repository
func NewPasswordResetRepository(db *sql.DB) *PasswordResetRepository {
	return &PasswordResetRepository{db: db}
}

// CreateToken creates a new password reset token
func (r *PasswordResetRepository) CreateToken(ctx context.Context, token *domain.PasswordResetToken) error {
	query := `
		INSERT INTO password_reset_tokens (id, user_id, token, created_at, expires_at, used)
		VALUES ($1, $2, $3, $4, $5, $6)
	`

	_, err := r.db.ExecContext(ctx, query,
		token.ID,
		token.UserID,
		token.Token,
		token.CreatedAt,
		token.ExpiresAt,
		token.Used,
	)

	if err != nil {
		return fmt.Errorf("failed to create password reset token: %w", err)
	}

	return nil
}

// GetTokenByValue retrieves a password reset token by its token value
func (r *PasswordResetRepository) GetTokenByValue(ctx context.Context, tokenValue string) (*domain.PasswordResetToken, error) {
	query := `
		SELECT id, user_id, token, created_at, expires_at, used_at, used
		FROM password_reset_tokens
		WHERE token = $1
	`

	var token domain.PasswordResetToken
	err := r.db.QueryRowContext(ctx, query, tokenValue).Scan(
		&token.ID,
		&token.UserID,
		&token.Token,
		&token.CreatedAt,
		&token.ExpiresAt,
		&token.UsedAt,
		&token.Used,
	)

	if err == sql.ErrNoRows {
		return nil, fmt.Errorf("token not found")
	}

	if err != nil {
		return nil, fmt.Errorf("failed to get password reset token: %w", err)
	}

	return &token, nil
}

// MarkTokenAsUsed marks a token as used
func (r *PasswordResetRepository) MarkTokenAsUsed(ctx context.Context, tokenID uuid.UUID) error {
	query := `
		UPDATE password_reset_tokens
		SET used = true, used_at = $1
		WHERE id = $2
	`

	now := time.Now()
	_, err := r.db.ExecContext(ctx, query, now, tokenID)

	if err != nil {
		return fmt.Errorf("failed to mark token as used: %w", err)
	}

	return nil
}

// DeleteExpiredTokens deletes all expired tokens
func (r *PasswordResetRepository) DeleteExpiredTokens(ctx context.Context) error {
	query := `
		DELETE FROM password_reset_tokens
		WHERE expires_at < $1
	`

	_, err := r.db.ExecContext(ctx, query, time.Now())

	if err != nil {
		return fmt.Errorf("failed to delete expired tokens: %w", err)
	}

	return nil
}

// InvalidateUserTokens invalidates all tokens for a specific user
func (r *PasswordResetRepository) InvalidateUserTokens(ctx context.Context, userID uuid.UUID) error {
	query := `
		UPDATE password_reset_tokens
		SET used = true, used_at = $1
		WHERE user_id = $2 AND used = false
	`

	now := time.Now()
	_, err := r.db.ExecContext(ctx, query, now, userID)

	if err != nil {
		return fmt.Errorf("failed to invalidate user tokens: %w", err)
	}

	return nil
}
