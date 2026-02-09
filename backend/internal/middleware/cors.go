package middleware

import (
	"net/http"
	"strconv"
	"strings"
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
	// Explicitly list development origins since AllowCredentials is true
		// Wildcard (*) cannot be used with credentials
		AllowedOrigins: []string{
			"*",
			// "http://localhost:8080",
			// "http://localhost:8083",
			// "http://localhost:8081",
			// "http://localhost:5173",
			// "http://localhost:3000",
			// "http://localhost:4173",
			// "http://127.0.0.1:8080",
			// "http://127.0.0.1:8081",
			// "http://127.0.0.1:5173",
			// "http://127.0.0.1:3000",
			// "http://127.0.0.1:4173",
		},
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
		AllowAllOrigins:  false,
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

// CORS returns a Gorilla Mux middleware
func CORS(config *CORSConfig) func(http.Handler) http.Handler {
	if config == nil {
		config = DefaultCORSConfig()
	}

	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			origin := r.Header.Get("Origin")
			
			// Add Vary: Origin header to tell caches the response may vary based on Origin
			w.Header().Add("Vary", "Origin")

			// Check if the origin is allowed
			allowed := false
			if origin != "" {
				if config.AllowAllOrigins {
					allowed = true
				} else {
					allowed = isOriginAllowed(origin, config.AllowedOrigins)
				}
			}

			// Set CORS headers if origin is allowed
			if allowed {
				// If credentials are allowed, we must reflect the specific origin
				if config.AllowCredentials {
					w.Header().Set("Access-Control-Allow-Origin", origin)
					w.Header().Set("Access-Control-Allow-Credentials", "true")
				} else {
					// If no credentials, we can use a wildcard
					w.Header().Set("Access-Control-Allow-Origin", "*")
				}

				w.Header().Set("Access-Control-Allow-Methods", strings.Join(config.AllowedMethods, ", "))
				w.Header().Set("Access-Control-Allow-Headers", strings.Join(config.AllowedHeaders, ", "))

				if len(config.ExposedHeaders) > 0 {
					w.Header().Set("Access-Control-Expose-Headers", strings.Join(config.ExposedHeaders, ", "))
				}

				if config.MaxAge > 0 {
					w.Header().Set("Access-Control-Max-Age", strconv.Itoa(config.MaxAge))
				}
				
				// Handle preflight request - must be after setting headers
				// Return immediately for OPTIONS to prevent auth middleware from running
				if r.Method == http.MethodOptions {
					w.WriteHeader(http.StatusNoContent)
					return
				}
			} else if r.Method == http.MethodOptions {
				// Even if origin not explicitly allowed, still respond to OPTIONS
				// This helps with debugging CORS issues
				w.WriteHeader(http.StatusNoContent)
				return
			}

			// For non-preflight requests, continue to the next handler
			next.ServeHTTP(w, r)
		})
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
func CORSWithOrigins(origins ...string) func(http.Handler) http.Handler {
	// If "*" is in the origins and you want to allow all, it's better to use
	// a config that sets AllowAllOrigins to true explicitly.
	// For now, this directs to the Production config.
	config := ProductionCORSConfig(origins)
	return CORS(config)
}
