package middleware

import (
	"net/http"
	"strconv"
	"strings"

	"github.com/gin-gonic/gin"
)

// CORSConfig holds CORS configuration
type CORSConfig struct {
	AllowedOrigins   []string
	AllowedMethods   []string
	AllowedHeaders   []string
	ExposedHeaders   []string
	AllowCredentials bool
	MaxAge           int
	AllowAllOrigins  bool
}

// DefaultCORSConfig returns default CORS configuration for development
func DefaultCORSConfig() *CORSConfig {
	return &CORSConfig{
		// In development, you can use a wildcard, but for production,
		// it's better to be specific.
		AllowedOrigins: []string{"http://localhost:8080"}, // Example: your frontend dev server
		AllowedMethods: []string{
			http.MethodGet,
			http.MethodPost,
			http.MethodPut,
			http.MethodDelete,
			http.MethodOptions,
			http.MethodHead,
			http.MethodPatch,
		},
		AllowedHeaders: []string{
			"Accept",
			"Authorization",
			"Content-Type",
			"X-CSRF-Token",
			"X-Requested-With",
			"Origin",
		},
		ExposedHeaders:   []string{"Authorization"},
		AllowCredentials: true,
		MaxAge:           86400, // 24 hours
		AllowAllOrigins:  false, // Should be false if you specify origins
	}
}

// ProductionCORSConfig returns production-safe CORS configuration
func ProductionCORSConfig(allowedOrigins []string) *CORSConfig {
	return &CORSConfig{
		AllowedOrigins: allowedOrigins,
		AllowedMethods: []string{
			http.MethodGet,
			http.MethodPost,
			http.MethodPut,
			http.MethodDelete,
			http.MethodOptions,
		},
		AllowedHeaders: []string{
			"Accept",
			"Authorization",
			"Content-Type",
			"X-Requested-With",
			"Origin",
		},
		ExposedHeaders:   []string{"Authorization"},
		AllowCredentials: true,
		MaxAge:           3600, // 1 hour
		// --- FIX ---
		// This was the main bug. If you are specifying allowed origins,
		// you should not allow all origins.
		AllowAllOrigins: false,
	}
}

// CORS returns a Gin CORS middleware
func CORS(config *CORSConfig) gin.HandlerFunc {
	if config == nil {
		config = DefaultCORSConfig()
	}

	return func(c *gin.Context) {
		origin := c.GetHeader("Origin")
		// --- BEST PRACTICE ---
		// Add Vary: Origin header. This tells caches that the response may vary
		// based on the request's Origin header.
		c.Header("Vary", "Origin")

		// --- REFINED LOGIC ---
		// Check if the origin is allowed
		if origin != "" {
			allowed := false
			if config.AllowAllOrigins {
				allowed = true
			} else {
				if isOriginAllowed(origin, config.AllowedOrigins) {
					allowed = true
				}
			}

			if allowed {
				// If credentials are allowed, the origin cannot be a wildcard.
				// We must reflect the specific origin from the request.
				if config.AllowCredentials {
					c.Header("Access-Control-Allow-Origin", origin)
				} else {
					// If no credentials, we can use a wildcard.
					c.Header("Access-Control-Allow-Origin", "*")
				}

				c.Header("Access-Control-Allow-Methods", strings.Join(config.AllowedMethods, ", "))
				c.Header("Access-Control-Allow-Headers", strings.Join(config.AllowedHeaders, ", "))

				if config.AllowCredentials {
					c.Header("Access-Control-Allow-Credentials", "true")
				}

				if len(config.ExposedHeaders) > 0 {
					c.Header("Access-Control-Expose-Headers", strings.Join(config.ExposedHeaders, ", "))
				}

				if config.MaxAge > 0 {
					c.Header("Access-Control-Max-Age", strconv.Itoa(config.MaxAge))
				}
			}
		}

		// Handle preflight request
		if c.Request.Method == http.MethodOptions {
			c.AbortWithStatus(http.StatusNoContent)
			return
		}

		c.Next()
	}
}

// isOriginAllowed checks if the origin is in the allowed list
func isOriginAllowed(origin string, allowedOrigins []string) bool {
	for _, allowedOrigin := range allowedOrigins {
		// Exact match
		if allowedOrigin == origin {
			return true
		}
		// Allow all
		if allowedOrigin == "*" {
			return true
		}
		// Support wildcard subdomains (e.g., "*.example.com")
		if strings.HasPrefix(allowedOrigin, "*.") && strings.HasSuffix(origin, strings.TrimPrefix(allowedOrigin, "*")) {
			return true
		}
	}
	return false
}

// CORSWithOrigins is a convenience function to create CORS middleware with specific origins
func CORSWithOrigins(origins ...string) gin.HandlerFunc {
	// If "*" is in the origins and you want to allow all, it's better to use
	// a config that sets AllowAllOrigins to true explicitly.
	// For now, this directs to the Production config.
	config := ProductionCORSConfig(origins)
	return CORS(config)
}
