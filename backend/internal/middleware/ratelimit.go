package middleware

import (
	"context"
	"fmt"
	"net/http"
	"strconv"
	"time"

	"github.com/go-redis/redis/v8"
)

type RateLimiter struct {
	redisClient *redis.Client
}

func NewRateLimiter(redisClient *redis.Client) *RateLimiter {
	return &RateLimiter{
		redisClient: redisClient,
	}
}

func (rl *RateLimiter) RateLimit(requests int, window time.Duration) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			key := rl.getKey(r)

			ctx := context.Background()

			// Use sliding window rate limiting
			now := time.Now()
			pipeline := rl.redisClient.Pipeline()

			// Remove expired entries
			pipeline.ZRemRangeByScore(ctx, key, "0", fmt.Sprintf("%d", now.Add(-window).Unix()))

			// Count current requests
			pipeline.ZCard(ctx, key)

			// Add current request
			pipeline.ZAdd(ctx, key, &redis.Z{
				Score:  float64(now.Unix()),
				Member: fmt.Sprintf("%d", now.UnixNano()),
			})

			// Set expiration
			pipeline.Expire(ctx, key, window)

			results, err := pipeline.Exec(ctx)
			if err != nil {
				http.Error(w, "Rate limiting error", http.StatusInternalServerError)
				return
			}

			// Get count from pipeline results
			count := results[1].(*redis.IntCmd).Val()

			if count >= int64(requests) {
				w.Header().Set("X-RateLimit-Limit", strconv.Itoa(requests))
				w.Header().Set("X-RateLimit-Remaining", "0")
				w.Header().Set("X-RateLimit-Reset", strconv.FormatInt(now.Add(window).Unix(), 10))

				w.Header().Set("Content-Type", "application/json")
				w.WriteHeader(http.StatusTooManyRequests)
				w.Write([]byte(`{"error": "Rate limit exceeded"}`))
				return
			}

			remaining := requests - int(count)
			w.Header().Set("X-RateLimit-Limit", strconv.Itoa(requests))
			w.Header().Set("X-RateLimit-Remaining", strconv.Itoa(remaining))
			w.Header().Set("X-RateLimit-Reset", strconv.FormatInt(now.Add(window).Unix(), 10))

			next.ServeHTTP(w, r)
		})
	}
}

func (rl *RateLimiter) getKey(r *http.Request) string {
	// Get IP from X-Real-IP or X-Forwarded-For header, or use RemoteAddr
	ip := r.Header.Get("X-Real-IP")
	if ip == "" {
		ip = r.Header.Get("X-Forwarded-For")
		if ip == "" {
			ip = r.RemoteAddr
		}
	}
	return fmt.Sprintf("rate_limit:%s", ip)
}

// Different rate limits for different endpoint types
func (rl *RateLimiter) AuthRateLimit() func(http.Handler) http.Handler {
	return rl.RateLimit(5, time.Minute) // 5 requests per minute for auth endpoints
}

func (rl *RateLimiter) APIRateLimit() func(http.Handler) http.Handler {
	return rl.RateLimit(100, time.Minute) // 100 requests per minute for general API
}

func (rl *RateLimiter) StrictRateLimit() func(http.Handler) http.Handler {
	return rl.RateLimit(10, time.Minute) // 10 requests per minute for sensitive operations
}
