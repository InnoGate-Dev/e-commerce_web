package middleware

import (
	"context"
	"fmt"
	"net/http"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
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

func (rl *RateLimiter) RateLimit(requests int, window time.Duration) gin.HandlerFunc {
	return func(c *gin.Context) {
		key := rl.getKey(c)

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
			c.JSON(http.StatusInternalServerError, gin.H{
				"error": "Rate limiting error",
			})
			c.Abort()
			return
		}

		// Get count from pipeline results
		count := results[1].(*redis.IntCmd).Val()

		if count >= int64(requests) {
			c.Header("X-RateLimit-Limit", strconv.Itoa(requests))
			c.Header("X-RateLimit-Remaining", "0")
			c.Header("X-RateLimit-Reset", strconv.FormatInt(now.Add(window).Unix(), 10))

			c.JSON(http.StatusTooManyRequests, gin.H{
				"error": "Rate limit exceeded",
			})
			c.Abort()
			return
		}

		remaining := requests - int(count)
		c.Header("X-RateLimit-Limit", strconv.Itoa(requests))
		c.Header("X-RateLimit-Remaining", strconv.Itoa(remaining))
		c.Header("X-RateLimit-Reset", strconv.FormatInt(now.Add(window).Unix(), 10))

		c.Next()
	}
}

func (rl *RateLimiter) getKey(c *gin.Context) string {
	ip := c.ClientIP()
	return fmt.Sprintf("rate_limit:%s", ip)
}

// Different rate limits for different endpoint types
func (rl *RateLimiter) AuthRateLimit() gin.HandlerFunc {
	return rl.RateLimit(5, time.Minute) // 5 requests per minute for auth endpoints
}

func (rl *RateLimiter) APIRateLimit() gin.HandlerFunc {
	return rl.RateLimit(100, time.Minute) // 100 requests per minute for general API
}

func (rl *RateLimiter) StrictRateLimit() gin.HandlerFunc {
	return rl.RateLimit(10, time.Minute) // 10 requests per minute for sensitive operations
}
