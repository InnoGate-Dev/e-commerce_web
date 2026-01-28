package middleware

import (
	"fmt"
	"log"
	"net/http"
	"strings"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"github.com/google/uuid"
)

// DebugToken attempts to parse and print information about a JWT token
// This is for debugging purposes and should not be used in production
func DebugToken(tokenString string) {
	parts := strings.Split(tokenString, ".")
	if len(parts) != 3 {
		// Check if it might be an encrypted token (no dots, just a base64 string)
		if len(parts) == 1 && len(tokenString) > 20 {
			log.Printf("Token appears to be encrypted (custom format), skipping standard JWT structure check")
			return
		}
		log.Printf("Invalid token format: expected 3 parts (header.payload.signature), got %d", len(parts))
		return
	}

	log.Printf("Token has correct format (header.payload.signature)")

	// Try to parse without verification (just to see the content)
	token, _ := jwt.Parse(tokenString, func(token *jwt.Token) (interface{}, error) {
		// Just return a dummy key as we're not validating the signature here
		return []byte("dummy-key-for-debugging-only"), nil
	})

	// Even if parsing fails, we can try to get some information
	if token != nil {
		if claims, ok := token.Claims.(jwt.MapClaims); ok {
			log.Printf("Token contains the following claims:")
			for key, value := range claims {
				log.Printf("  %s: %v", key, value)
			}

			// Check for expiration
			if exp, ok := claims["exp"].(float64); ok {
				expTime := time.Unix(int64(exp), 0)
				now := time.Now()
				log.Printf("Token expiration: %v (expired: %v)", expTime, now.After(expTime))
			}

			// Check for user ID
			if userID, ok := claims["user_id"].(string); ok {
				if _, err := uuid.Parse(userID); err != nil {
					log.Printf("Token contains invalid user_id format: %s", userID)
				} else {
					log.Printf("Token contains valid user_id format: %s", userID)
				}
			}
		}
	}

	// Try different signature methods to see if any might work
	secretBytes := []byte("test-secret-for-debugging")
	methods := []jwt.SigningMethod{
		jwt.SigningMethodHS256,
		jwt.SigningMethodHS384,
		jwt.SigningMethodHS512,
	}

	for _, method := range methods {
		_, err := jwt.Parse(tokenString, func(token *jwt.Token) (interface{}, error) {
			if token.Method != method {
				return nil, fmt.Errorf("unexpected signing method: %v", token.Header["alg"])
			}
			return secretBytes, nil
		})
		if err != nil {
			if strings.Contains(err.Error(), "signature") {
				log.Printf("Token does not validate with %s (expected with test secret)", method.Alg())
			} else {
				log.Printf("Token validation with %s failed: %v", method.Alg(), err)
			}
		} else {
			log.Printf("WARNING: Token validates with %s using test secret!", method.Alg())
		}
	}
}

// DebugHandler creates a debug middleware that logs information about tokens
// This should NEVER be used in production!
func DebugHandler(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		// Extract token from Authorization header
		authHeader := r.Header.Get("Authorization")
		if authHeader != "" {
			// Check Bearer prefix
			const bearerPrefix = "Bearer "
			if strings.HasPrefix(authHeader, bearerPrefix) {
				// Extract token
				tokenString := strings.TrimPrefix(authHeader, bearerPrefix)
				if tokenString != "" {
					log.Printf("DEBUG: Processing request with token (%d chars)", len(tokenString))
					DebugToken(tokenString)
				}
			}
		}

		// Always continue to next handler
		next.ServeHTTP(w, r)
	})
}
