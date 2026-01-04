package middleware

import (
	"context"
	"fmt"
	"log"
	"net/http"
	"strings"
	"time"

	"ecommce-backend/internal/utils"

	"github.com/golang-jwt/jwt/v5"
	"github.com/google/uuid"
)

// Context key constants
const (
	UserIDKey   = "user_id"
	UsernameKey = "username"
	UserRoleKey = "user_role"
	IsAdminKey  = "is_admin"
)

// Claims represents JWT claims structure
type Claims struct {
	UserID   uuid.UUID `json:"user_id"`
	Username string    `json:"username"`
	Role     string    `json:"role"`
	IsAdmin  bool      `json:"is_admin"`
	jwt.RegisteredClaims
}

// AuthMiddleware creates middleware that validates JWT tokens
func AuthMiddleware(jwtSecret string) func(http.Handler) http.Handler {
	// Log and handle empty secret (this should never happen in production)
	if jwtSecret == "" {
		log.Println("CRITICAL: Empty JWT secret provided to AuthMiddleware. Authentication will fail.")
	}

	// Store the secret at middleware creation time
	secretBytes := []byte(jwtSecret)

	// Log successful middleware initialization (without revealing the actual secret)
	log.Printf("JWT Auth middleware initialized with secret length: %d", len(secretBytes))

	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			// Skip authentication for OPTIONS requests (CORS preflight)
			// Preflight requests don't carry credentials/tokens
			if r.Method == http.MethodOptions {
				next.ServeHTTP(w, r)
				return
			}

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
			encryptedToken := strings.TrimPrefix(authHeader, bearerPrefix)
			if encryptedToken == "" {
				http.Error(w, "Token is empty", http.StatusUnauthorized)
				return
			}

			// Decrypt the JWT token
			tokenString, err := utils.DecryptJWT(encryptedToken, secretBytes)
			if err != nil {
				log.Printf("Token decryption failed: %v", err)
				http.Error(w, "Invalid encrypted token", http.StatusUnauthorized)
				return
			}

			// Validate token using the secret from closure
			claims, err := validateToken(tokenString, secretBytes)
			if err != nil {
				// Log detailed error for debugging but return generic message to user
				log.Printf("Token validation failed: %v (token length: %d)", err, len(tokenString))

				// Return a more friendly error message based on error type
				errMsg := "Authentication failed: your session has expired or is invalid"
				if strings.Contains(err.Error(), "signature") {
					log.Printf("CRITICAL: Token signature validation failed. This could indicate mismatched JWT secrets between token generation and validation.")
				}

				http.Error(w, errMsg, http.StatusUnauthorized)
				return
			}

			// Add user information to request context
			ctx := r.Context()
			ctx = context.WithValue(ctx, UserIDKey, claims.UserID)
			ctx = context.WithValue(ctx, UsernameKey, claims.Username)
			ctx = context.WithValue(ctx, UserRoleKey, claims.Role)
			ctx = context.WithValue(ctx, IsAdminKey, claims.IsAdmin)

			// Call the next handler with the updated context
			next.ServeHTTP(w, r.WithContext(ctx))
		})
	}
}

func RequireRole(role string) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			userRole := r.Context().Value(UserRoleKey)
			if userRole == nil {
				http.Error(w, "User role not found in context", http.StatusUnauthorized)
				return
			}

			// Safe type assertion
			roleStr, ok := userRole.(string)
			if !ok {
				http.Error(w, "Invalid role type in context", http.StatusInternalServerError)
				return
			}

			if roleStr != role {
				http.Error(w, "Insufficient permissions", http.StatusForbidden)
				return
			}

			next.ServeHTTP(w, r)
		})
	}
}

func RequireRoles(roles ...string) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			userRole := r.Context().Value(UserRoleKey)
			if userRole == nil {
				http.Error(w, "User role not found in context", http.StatusUnauthorized)
				return
			}

			// Safe type assertion
			roleStr, ok := userRole.(string)
			if !ok {
				http.Error(w, "Invalid role type in context", http.StatusInternalServerError)
				return
			}

			hasRole := false
			for _, role := range roles {
				if roleStr == role {
					hasRole = true
					break
				}
			}

			if !hasRole {
				http.Error(w, "Insufficient permissions", http.StatusForbidden)
				return
			}

			next.ServeHTTP(w, r)
		})
	}
}

// validateToken validates JWT token and returns claims
func validateToken(tokenString string, secret []byte) (*Claims, error) {
	// Check for empty secret
	if len(secret) == 0 {
		return nil, fmt.Errorf("empty JWT secret provided")
	}

	// Check for empty or malformed token
	if len(tokenString) < 10 { // A valid JWT should be longer than this
		return nil, fmt.Errorf("token too short or malformed")
	}

	token, err := jwt.ParseWithClaims(tokenString, &Claims{}, func(token *jwt.Token) (interface{}, error) {
		if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, fmt.Errorf("unexpected signing method: %v", token.Header["alg"])
		}
		return secret, nil
	})

	if err != nil {
		// Return a clear error message without trying to cast to specific error types
		// This avoids dependency on internal JWT error types that might change
		if strings.Contains(err.Error(), "malformed") {
			return nil, fmt.Errorf("malformed token")
		} else if strings.Contains(err.Error(), "expired") {
			return nil, fmt.Errorf("token expired")
		} else if strings.Contains(err.Error(), "not valid yet") {
			return nil, fmt.Errorf("token not valid yet")
		} else if strings.Contains(err.Error(), "signature") {
			return nil, fmt.Errorf("invalid token signature")
		}
		return nil, fmt.Errorf("token validation error: %w", err)
	}

	claims, ok := token.Claims.(*Claims)
	if !ok || !token.Valid {
		return nil, fmt.Errorf("invalid token claims")
	}

	return claims, nil
}

// Helper functions to get user information from context

// GetUserID extracts user ID from request context
func GetUserID(r *http.Request) (uuid.UUID, bool) {
	userID := r.Context().Value(UserIDKey)
	if userID == nil {
		return uuid.Nil, false
	}
	id, ok := userID.(uuid.UUID)
	return id, ok
}

// GetUsername extracts username from request context
func GetUsername(r *http.Request) (string, bool) {
	username := r.Context().Value(UsernameKey)
	if username == nil {
		return "", false
	}
	name, ok := username.(string)
	return name, ok
}

// GetUserRole extracts user role from request context
func GetUserRole(r *http.Request) (string, bool) {
	role := r.Context().Value(UserRoleKey)
	if role == nil {
		return "", false
	}
	roleStr, ok := role.(string)
	return roleStr, ok
}

// GetUserIDFromContext extracts user ID from context
func GetUserIDFromContext(ctx context.Context) (uuid.UUID, bool) {
	userID := ctx.Value(UserIDKey)
	if userID == nil {
		return uuid.Nil, false
	}
	id, ok := userID.(uuid.UUID)
	return id, ok
}

// GetIsAdmin extracts admin status from request context
func GetIsAdmin(r *http.Request) (bool, bool) {
	isAdmin := r.Context().Value(IsAdminKey)
	if isAdmin == nil {
		return false, false
	}
	admin, ok := isAdmin.(bool)
	return admin, ok
}

// GetIsAdminFromContext extracts admin status from context
func GetIsAdminFromContext(ctx context.Context) (bool, bool) {
	isAdmin := ctx.Value(IsAdminKey)
	if isAdmin == nil {
		return false, false
	}
	admin, ok := isAdmin.(bool)
	return admin, ok
}


// GenerateToken generates a new JWT token for user
func GenerateToken(userID uuid.UUID, name, role string, isAdmin bool, secret []byte, duration time.Duration) (string, error) {
	// Return an error if secret is empty
	if len(secret) == 0 {
		log.Println("CRITICAL: Attempted to generate token with empty secret")
		return "", fmt.Errorf("cannot generate token with empty secret")
	}

	// Log a warning if secret is too short
	if len(secret) < 16 {
		log.Printf("WARNING: JWT secret is too short (%d bytes). This is insecure and may lead to token security issues.", len(secret))
	}

	// Validate inputs
	if userID == uuid.Nil {
		return "", fmt.Errorf("invalid user ID")
	}

	if duration < 1*time.Minute {
		log.Printf("WARNING: Very short token duration: %v", duration)
	}

	claims := &Claims{
		UserID:   userID,
		Username: name,
		Role:     role,
		IsAdmin:  isAdmin,
		RegisteredClaims: jwt.RegisteredClaims{
			ExpiresAt: jwt.NewNumericDate(time.Now().Add(duration)),
			IssuedAt:  jwt.NewNumericDate(time.Now()),
			Subject:   name,
		},
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	tokenString, err := token.SignedString(secret)

	// Log successful token generation (without revealing the token)
	if err == nil {
		log.Printf("Generated JWT token for user %s with role %s (expiry: %v)",
			name, role, time.Now().Add(duration))
	} else {
		log.Printf("Failed to sign token: %v", err)
	}

	return tokenString, err
}
