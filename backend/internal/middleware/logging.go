package middleware

import (
	"context"
	"net/http"
	"time"

	"github.com/sirupsen/logrus"
)

func Logger() func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			start := time.Now()

			// Create a response writer wrapper to capture status code
			wrw := NewResponseWriterWrapper(w)

			// Process request
			next.ServeHTTP(wrw, r)

			// Calculate request duration
			duration := time.Since(start)

			// Log request details
			logrus.WithFields(logrus.Fields{
				"client_ip":   r.RemoteAddr,
				"timestamp":   time.Now().Format(time.RFC3339),
				"method":      r.Method,
				"path":        r.URL.Path,
				"protocol":    r.Proto,
				"status_code": wrw.StatusCode,
				"latency":     duration,
				"user_agent":  r.UserAgent(),
			}).Info("API Request")
		})
	}
}

func RequestID() func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			requestID := r.Header.Get("X-Request-ID")
			if requestID == "" {
				requestID = generateRequestID()
			}

			w.Header().Set("X-Request-ID", requestID)
			ctx := r.Context()
			ctx = context.WithValue(ctx, "request_id", requestID)

			next.ServeHTTP(w, r.WithContext(ctx))
		})
	}
}

func generateRequestID() string {
	// Simple request ID generation - use UUID in production
	return time.Now().Format("20060102150405") + "-" + randomString(8)
}

func randomString(length int) string {
	const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
	b := make([]byte, length)
	for i := range b {
		b[i] = charset[time.Now().UnixNano()%int64(len(charset))]
	}
	return string(b)
}
