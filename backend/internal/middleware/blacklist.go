package middleware

import (
	"context"
	"errors"
	"fmt"
	"log"
	"net/http"
	"strings"
	"time"

	"github.com/go-redis/redis/v8"
	"github.com/google/uuid"
)

const (
	// BlacklistPrefix is the prefix used for blacklisted tokens in Redis
	BlacklistPrefix = "token:blacklist:"
	// DefaultBlacklistDuration is the default time tokens remain in the blacklist
	DefaultBlacklistDuration = 24 * time.Hour * 7 // 7 days
)

// TokenBlacklist handles JWT token blacklisting
type TokenBlacklist struct {
	client *redis.Client
}

// NewTokenBlacklist creates a new token blacklist using Redis
func NewTokenBlacklist(client *redis.Client) *TokenBlacklist {
	if client == nil {
		log.Println("Warning: Creating TokenBlacklist with nil Redis client")
	}
	return &TokenBlacklist{
		client: client,
	}
}

// BlacklistToken adds a token to the blacklist
func (b *TokenBlacklist) BlacklistToken(ctx context.Context, tokenString string, expiration time.Duration) error {
	if tokenString == "" {
		return errors.New("empty token")
	}

	// If Redis client is nil, return gracefully
	if b.client == nil {
		log.Println("Warning: Redis client is nil, token blacklisting skipped")
		return nil
	}

	// If no expiration is provided, use the default
	if expiration == 0 {
		expiration = DefaultBlacklistDuration
	}

	// Add the token to the blacklist
	key := BlacklistPrefix + tokenString
	err := b.client.Set(ctx, key, "true", expiration).Err()
	if err != nil {
		return fmt.Errorf("failed to blacklist token: %w", err)
	}

	return nil
}

// IsBlacklisted checks if a token is in the blacklist
func (b *TokenBlacklist) IsBlacklisted(ctx context.Context, tokenString string) (bool, error) {
	if tokenString == "" {
		return false, errors.New("empty token")
	}

	// If Redis client is nil, assume token is not blacklisted
	if b.client == nil {
		log.Println("Warning: Redis client is nil, skipping blacklist check")
		return false, nil
	}

	key := BlacklistPrefix + tokenString
	exists, err := b.client.Exists(ctx, key).Result()
	if err != nil {
		return false, fmt.Errorf("failed to check blacklisted token: %w", err)
	}

	return exists > 0, nil
}

// BlacklistMiddleware creates middleware that checks if tokens are blacklisted
func BlacklistMiddleware(blacklist *TokenBlacklist) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			// Extract token from Authorization header
			authHeader := r.Header.Get("Authorization")
			if authHeader == "" {
				http.Error(w, "Authorization header missing", http.StatusUnauthorized)
				return
			}

			// Check Bearer prefix
			const bearerPrefix = "Bearer "
			if !strings.HasPrefix(authHeader, bearerPrefix) {
				http.Error(w, "Invalid authorization header format", http.StatusUnauthorized)
				return
			}

			// Extract token
			tokenString := strings.TrimPrefix(authHeader, bearerPrefix)
			if tokenString == "" {
				http.Error(w, "Token is empty", http.StatusUnauthorized)
				return
			}

			// Check if token is blacklisted
			isBlacklisted, err := blacklist.IsBlacklisted(r.Context(), tokenString)
			if err != nil {
				// Log the error but allow request to proceed if Redis is down
				// This is a degraded mode that allows service to continue
				log.Printf("Warning: Error checking token blacklist: %v", err)
			} else if isBlacklisted {
				http.Error(w, "Token has been revoked", http.StatusUnauthorized)
				return
			}

			// Token is valid, proceed to the next handler
			next.ServeHTTP(w, r)
		})
	}
}

// BlacklistUserTokens blacklists all tokens for a specific user
// This requires tokens to have a user identifier (like a sub claim)
func (b *TokenBlacklist) BlacklistUserTokens(ctx context.Context, userID uuid.UUID) error {
	if userID == uuid.Nil {
		return errors.New("invalid user ID")
	}

	// If Redis client is nil, return gracefully
	if b.client == nil {
		log.Println("Warning: Redis client is nil, user token blacklisting skipped")
		return nil
	}

	// In a real implementation, you might track tokens by user ID
	// For this example, we'll just add a user-specific blacklist entry
	key := fmt.Sprintf("%suser:%s", BlacklistPrefix, userID.String())
	err := b.client.Set(ctx, key, "true", DefaultBlacklistDuration).Err()
	if err != nil {
		return fmt.Errorf("failed to blacklist user tokens: %w", err)
	}

	return nil
}

// GetRawToken extracts the raw token string from a request
func GetRawToken(r *http.Request) (string, error) {
	// Extract token from Authorization header
	authHeader := r.Header.Get("Authorization")
	if authHeader == "" {
		return "", errors.New("authorization header missing")
	}

	// Check Bearer prefix
	const bearerPrefix = "Bearer "
	if !strings.HasPrefix(authHeader, bearerPrefix) {
		return "", errors.New("invalid authorization header format")
	}

	// Extract token
	tokenString := strings.TrimPrefix(authHeader, bearerPrefix)
	if tokenString == "" {
		return "", errors.New("token is empty")
	}

	return tokenString, nil
}
