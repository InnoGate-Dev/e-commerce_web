package middleware

import (
	"context"
	"net/http"
	"time"

	"github.com/google/uuid"
	"github.com/sirupsen/logrus"
)

// Context key constants
const (
	RequestIDKey = "request_id"
	DBKey        = "db"
)

// LoggingMiddleware logs HTTP requests in a format similar to the Gin logger
func LoggingMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		start := time.Now()

		// Create a response writer wrapper to capture the status code
		wrw := NewResponseWriterWrapper(w)

		// Call the next handler
		next.ServeHTTP(wrw, r)

		// Calculate latency
		latency := time.Since(start)

		// Log the request
		logrus.WithFields(logrus.Fields{
			"client_ip":   r.RemoteAddr,
			"timestamp":   time.Now().Format(time.RFC3339),
			"method":      r.Method,
			"path":        r.URL.Path,
			"protocol":    r.Proto,
			"status_code": wrw.StatusCode,
			"latency":     latency,
			"user_agent":  r.UserAgent(),
		}).Info("API Request")
	})
}

// ResponseWriterWrapper is a wrapper around http.ResponseWriter that captures the status code
type ResponseWriterWrapper struct {
	http.ResponseWriter
	StatusCode int
}

// NewResponseWriterWrapper creates a new ResponseWriterWrapper
func NewResponseWriterWrapper(w http.ResponseWriter) *ResponseWriterWrapper {
	return &ResponseWriterWrapper{ResponseWriter: w, StatusCode: http.StatusOK}
}

// WriteHeader captures the status code and calls the underlying WriteHeader
func (w *ResponseWriterWrapper) WriteHeader(statusCode int) {
	w.StatusCode = statusCode
	w.ResponseWriter.WriteHeader(statusCode)
}

// RequestIDMiddleware adds a request ID to the request context and response headers
func RequestIDMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		requestID := r.Header.Get("X-Request-ID")
		if requestID == "" {
			requestID = GenerateRequestID()
		}

		// Add the request ID to the response headers
		w.Header().Set("X-Request-ID", requestID)

		// Add the request ID to the context
		ctx := context.WithValue(r.Context(), RequestIDKey, requestID)

		// Call the next handler with the updated context
		next.ServeHTTP(w, r.WithContext(ctx))
	})
}

// GenerateRequestID generates a unique request ID
func GenerateRequestID() string {
	return uuid.New().String()
}

// DatabaseMiddleware adds the database connection to the request context
func DatabaseMiddleware(db interface{}) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			// Add the database connection to the context
			ctx := context.WithValue(r.Context(), DBKey, db)

			// Call the next handler with the updated context
			next.ServeHTTP(w, r.WithContext(ctx))
		})
	}
}

// CORSMiddleware adds CORS headers to responses
func CORSMiddleware(config *CORSConfig) func(http.Handler) http.Handler {
	if config == nil {
		config = DefaultCORSConfig()
	}

	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			origin := r.Header.Get("Origin")

			// Add Vary: Origin header
			w.Header().Add("Vary", "Origin")

			// Check if the origin is allowed
			if origin != "" {
				allowed := false
				if config.AllowAllOrigins {
					allowed = true
				} else if isOriginAllowed(origin, config.AllowedOrigins) {
					allowed = true
				}

				if allowed {
					if config.AllowCredentials {
						w.Header().Set("Access-Control-Allow-Origin", origin)
					} else {
						w.Header().Set("Access-Control-Allow-Origin", "*")
					}

					// Add other CORS headers
					w.Header().Set("Access-Control-Allow-Methods",
						joinStrings(config.AllowedMethods, ", "))
					w.Header().Set("Access-Control-Allow-Headers",
						joinStrings(config.AllowedHeaders, ", "))

					if config.AllowCredentials {
						w.Header().Set("Access-Control-Allow-Credentials", "true")
					}

					if len(config.ExposedHeaders) > 0 {
						w.Header().Set("Access-Control-Expose-Headers",
							joinStrings(config.ExposedHeaders, ", "))
					}
				}
			}

			// Handle preflight requests
			if r.Method == http.MethodOptions {
				w.WriteHeader(http.StatusNoContent)
				return
			}

			// Call the next handler
			next.ServeHTTP(w, r)
		})
	}
}

// joinStrings joins a slice of strings with a separator
func joinStrings(strings []string, separator string) string {
	if len(strings) == 0 {
		return ""
	}

	result := strings[0]
	for _, s := range strings[1:] {
		result += separator + s
	}

	return result
}
