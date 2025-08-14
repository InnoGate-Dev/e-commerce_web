package utils

import (
	"errors"
	"fmt"
	"server-backend/internal/models"
	"strings"
	"sync"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"github.com/google/uuid"
)

type JWTClaims struct {
	UserID uuid.UUID       `json:"user_id"`
	Email  string          `json:"email"`
	Role   models.UserRole `json:"role"`
	jwt.RegisteredClaims
}

// BlacklistEntry represents a blacklisted token with expiration
type BlacklistEntry struct {
	ExpiresAt time.Time
	UserID    uuid.UUID // Added for potential user-specific operations
}

type JWTService struct {
	secret         string
	expirationTime time.Duration
	refreshTime    time.Duration
	blacklist      map[string]BlacklistEntry
	mutex          sync.RWMutex
	cleanupTicker  *time.Ticker
	stopCleanup    chan bool
}

// NewJWTService creates a new JWT service with automatic cleanup
func NewJWTService(secret string, expirationTime, refreshTime time.Duration) *JWTService {
	fmt.Println("Creating new JWT service...")
	service := &JWTService{
		secret:         secret,
		expirationTime: expirationTime,
		refreshTime:    refreshTime,
		blacklist:      make(map[string]BlacklistEntry),
		stopCleanup:    make(chan bool),
	}

	// Start cleanup goroutine to remove expired tokens from blacklist
	service.startCleanup()

	return service
}

// startCleanup starts a goroutine to periodically clean expired tokens from blacklist
func (j *JWTService) startCleanup() {
	fmt.Println("Starting cleanup goroutine...")
	j.cleanupTicker = time.NewTicker(time.Hour) // Clean every hour
	go func() {
		for {
			select {
			case <-j.cleanupTicker.C:
				j.cleanupExpiredTokens()
			case <-j.stopCleanup:
				fmt.Println("Stopping cleanup goroutine...")
				j.cleanupTicker.Stop()
				return
			}
		}
	}()
}

// cleanupExpiredTokens removes expired tokens from the blacklist
func (j *JWTService) cleanupExpiredTokens() {
	fmt.Println("Cleaning up expired tokens...")
	j.mutex.Lock()
	defer j.mutex.Unlock()

	now := time.Now()
	for token, entry := range j.blacklist {
		fmt.Printf("Checking token %s, expires at %s\n", token, entry.ExpiresAt)
		if now.After(entry.ExpiresAt) {
			delete(j.blacklist, token)
			fmt.Printf("Deleted expired token %s\n", token)
		}
	}
}

// Stop stops the cleanup goroutine
func (j *JWTService) Stop() {
	fmt.Println("Stopping JWT service...")
	close(j.stopCleanup)
}

// GenerateToken generates a new JWT token
func (j *JWTService) GenerateToken(user *models.User) (string, error) {
	fmt.Printf("Generating token for user %s...\n", user.UserName)
	claims := JWTClaims{
		UserID: user.ID,
		Email:  user.UserName,
		Role:   user.Role,
		RegisteredClaims: jwt.RegisteredClaims{
			ExpiresAt: jwt.NewNumericDate(time.Now().Add(j.expirationTime)),
			IssuedAt:  jwt.NewNumericDate(time.Now()),
			NotBefore: jwt.NewNumericDate(time.Now()),
			Issuer:    "goviya-management-api",
			Subject:   user.ID.String(),
		},
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	tokenString, err := token.SignedString([]byte(j.secret))
	if err != nil {
		return "", err
	}

	fmt.Printf("Generated token: %s\n", tokenString)
	return tokenString, nil
}

// GenerateRefreshToken generates a refresh token
func (j *JWTService) GenerateRefreshToken(user *models.User) (string, error) {
	fmt.Printf("Generating refresh token for user %s...\n", user.UserName)
	claims := JWTClaims{
		UserID: user.ID,
		Email:  user.UserName,
		Role:   user.Role,
		RegisteredClaims: jwt.RegisteredClaims{
			ExpiresAt: jwt.NewNumericDate(time.Now().Add(j.refreshTime)),
			IssuedAt:  jwt.NewNumericDate(time.Now()),
			NotBefore: jwt.NewNumericDate(time.Now()),
			Issuer:    "goviya-management-api",
			Subject:   user.ID.String(),
		},
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	tokenString, err := token.SignedString([]byte(j.secret))
	if err != nil {
		return "", err
	}

	fmt.Printf("Generated refresh token: %s\n", tokenString)
	return tokenString, nil
}

// isTokenWellFormed performs basic token format validation
func (j *JWTService) isTokenWellFormed(tokenString string) error {
	fmt.Printf("Checking if token is well-formed: %s\n", tokenString)
	if tokenString == "" {
		return errors.New("token string cannot be empty")
	}
	parts := len(strings.Split(tokenString, "."))
	if parts != 3 {
		return errors.New("token is malformed: invalid JWT format")
	}
	_, err := jwt.ParseWithClaims(tokenString, &JWTClaims{}, func(token *jwt.Token) (interface{}, error) {
		return []byte("dummy"), nil
	})

	if err != nil {
		// Check if it's a malformed token error
		if strings.Contains(err.Error(), "malformed") ||
			strings.Contains(err.Error(), "base64 decode") ||
			strings.Contains(err.Error(), "invalid character") {
			return fmt.Errorf("token is malformed: %w", err)
		}
	}

	fmt.Println("Token is well-formed.")
	return nil
}

// BlacklistToken adds a token to the blacklist with its expiration time
func (j *JWTService) BlacklistToken(tokenString string) error {
	fmt.Printf("Blacklisting token: %s\n", tokenString)
	if tokenString == "" {
		return errors.New("token string cannot be empty")
	}

	if err := j.isTokenWellFormed(tokenString); err != nil {
		return fmt.Errorf("cannot blacklist malformed token: %w", err)
	}

	token, err := jwt.ParseWithClaims(tokenString, &JWTClaims{}, func(token *jwt.Token) (interface{}, error) {
		if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, errors.New("invalid signing method")
		}
		return []byte(j.secret), nil
	})

	j.mutex.Lock()
	defer j.mutex.Unlock()

	if err != nil {
		j.blacklist[tokenString] = BlacklistEntry{
			ExpiresAt: time.Now().Add(j.expirationTime),
			UserID:    uuid.Nil, // Unknown user
		}
		fmt.Printf("Token parsing failed but blacklisted: %s\n", tokenString)
		return fmt.Errorf("token parsing failed but blacklisted: %w", err)
	}

	if claims, ok := token.Claims.(*JWTClaims); ok {
		j.blacklist[tokenString] = BlacklistEntry{
			ExpiresAt: claims.ExpiresAt.Time,
			UserID:    claims.UserID,
		}
		fmt.Printf("Blacklisted token %s for user %s\n", tokenString, claims.UserID)

	} else {
		// Fallback if claims parsing fails
		j.blacklist[tokenString] = BlacklistEntry{
			ExpiresAt: time.Now().Add(j.expirationTime),
			UserID:    uuid.Nil,
		}
		fmt.Printf("Blacklisted token %s (claims parsing failed)\n", tokenString)
	}

	return nil
}

// BlacklistTokenWithExpiry adds a token to blacklist with custom expiration
func (j *JWTService) BlacklistTokenWithExpiry(tokenString string, expiresAt time.Time) {
	fmt.Printf("Blacklisting token %s with expiry %s\n", tokenString, expiresAt)
	if tokenString == "" {
		return
	}

	j.mutex.Lock()
	defer j.mutex.Unlock()

	j.blacklist[tokenString] = BlacklistEntry{
		ExpiresAt: expiresAt,
		UserID:    uuid.Nil,
	}
}

// IsTokenBlacklisted checks if a token is blacklisted
func (j *JWTService) IsTokenBlacklisted(tokenString string) bool {
	fmt.Printf("Checking if token is blacklisted: %s\n", tokenString)
	if tokenString == "" {
		return false
	}

	j.mutex.RLock()
	entry, exists := j.blacklist[tokenString]
	j.mutex.RUnlock()

	if !exists {
		fmt.Printf("Token %s not found in blacklist\n", tokenString)
		return false
	}

	// Check if the blacklist entry has expired
	now := time.Now()
	if now.After(entry.ExpiresAt) {
		// Entry has expired, remove it
		j.mutex.Lock()
		// Double-check the entry still exists and is still expired
		if entry, stillExists := j.blacklist[tokenString]; stillExists && now.After(entry.ExpiresAt) {
			delete(j.blacklist, tokenString)
			fmt.Printf("Removed expired token %s from blacklist\n", tokenString)
		}
		j.mutex.Unlock()
		return false
	}

	fmt.Printf("Token %s is blacklisted\n", tokenString)
	return true
}

// ValidateToken validates and parses a JWT token
func (j *JWTService) ValidateToken(tokenString string) (*JWTClaims, error) {
	fmt.Printf("Validating token: %s\n", tokenString)
	if tokenString == "" {
		return nil, errors.New("token string cannot be empty")
	}

	// FIRST: Check if token is well-formed before any other operations
	if err := j.isTokenWellFormed(tokenString); err != nil {
		return nil, fmt.Errorf("token validation failed: %w", err)
	}

	// SECOND: Check blacklist AFTER confirming token is well-formed
	if j.IsTokenBlacklisted(tokenString) {
		return nil, errors.New("token is blacklisted")
	}

	// THIRD: Parse and validate the token with proper signature verification
	token, err := jwt.ParseWithClaims(tokenString, &JWTClaims{}, func(token *jwt.Token) (interface{}, error) {
		// Validate the signing method
		if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, errors.New("invalid signing method")
		}
		return []byte(j.secret), nil
	})

	if err != nil {
		return nil, fmt.Errorf("token parsing failed: %w", err)
	}

	if claims, ok := token.Claims.(*JWTClaims); ok && token.Valid {
		fmt.Printf("Token validated successfully for user %s\n", claims.UserID)
		return claims, nil
	}

	return nil, errors.New("invalid token claims")
}

// BlacklistAllUserTokens blacklists all tokens for a specific user
func (j *JWTService) BlacklistAllUserTokens(userID uuid.UUID, expiresAt time.Time) {
	fmt.Printf("Blacklisting all tokens for user %s...\n", userID)
	j.mutex.Lock()
	defer j.mutex.Unlock()

	// This is a simplified approach - in a real-world scenario,
	// you might want to track user tokens separately
	now := time.Now()
	for token, entry := range j.blacklist {
		if entry.UserID == userID && now.Before(entry.ExpiresAt) {
			// Update expiration to the provided time
			j.blacklist[token] = BlacklistEntry{
				ExpiresAt: expiresAt,
				UserID:    userID,
			}
			fmt.Printf("Blacklisted token %s for user %s\n", token, userID)
		}
	}
}

// GetBlacklistSize returns the current size of the blacklist (for monitoring)
func (j *JWTService) GetBlacklistSize() int {
	j.mutex.RLock()
	defer j.mutex.RUnlock()
	size := len(j.blacklist)
	fmt.Printf("Blacklist size: %d\n", size)
	return size
}

// Debug method to check if token exists in blacklist (for testing)
func (j *JWTService) DebugIsTokenInBlacklist(tokenString string) (bool, *BlacklistEntry) {
	fmt.Printf("Checking if token %s exists in blacklist (debug)...\n", tokenString)
	j.mutex.RLock()
	defer j.mutex.RUnlock()

	if entry, exists := j.blacklist[tokenString]; exists {
		fmt.Printf("Token %s found in blacklist\n", tokenString)
		return true, &entry
	}
	fmt.Printf("Token %s not found in blacklist\n", tokenString)
	return false, nil
}
