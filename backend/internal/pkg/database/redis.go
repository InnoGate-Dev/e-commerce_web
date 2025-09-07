package database

import (
	"context"
	"ecommce-backend/internal/config"
	"fmt"
	"log"
	"time"

	"github.com/go-redis/redis/v8"
)

// Global redis client instance
var globalRedisClient *RedisClient

type RedisClient struct {
	Client *redis.Client
}

// NewRedisConnection creates a new Redis connection
func NewRedisConnection(cfg *config.Config) (*RedisClient, error) {

	// Return existing client if available
	if globalRedisClient != nil {
		return globalRedisClient, nil
	}

	if cfg == nil {
		return nil, fmt.Errorf("redis configuration is nil")
	}

	redisAddr := cfg.Redis.GetRedisAddr()
	if redisAddr == "" {
		return nil, fmt.Errorf("redis address is empty")
	}

	log.Printf("Attempting to connect to Redis at: %s", redisAddr)

	rdb := redis.NewClient(&redis.Options{
		Addr:     cfg.Redis.GetRedisAddr(),
		Password: cfg.Redis.Password,
		DB:       cfg.Redis.DB,
	})

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	// Test the connection
	_, err := rdb.Ping(ctx).Result()
	if err != nil {
		return nil, fmt.Errorf("failed to connect to Redis: %w", err)
	}

	log.Println("Successfully connected to Redis")

	// Store the client in the global variable
	globalRedisClient = &RedisClient{Client: rdb}
	return globalRedisClient, nil
}

// Set stores a key-value pair with expiration
func (r *RedisClient) Set(ctx context.Context, key string, value interface{}, expiration time.Duration) error {
	return r.Client.Set(ctx, key, value, expiration).Err()
}

// Get retrieves a value by key
func (r *RedisClient) Get(ctx context.Context, key string) (string, error) {
	return r.Client.Get(ctx, key).Result()
}

// Delete removes a key
func (r *RedisClient) Delete(ctx context.Context, keys ...string) error {
	return r.Client.Del(ctx, keys...).Err()
}

func (r *RedisClient) Close() error {
	if r.Client != nil {
		err := r.Client.Close()
		if err == nil {
			// Clear global client on successful close
			if globalRedisClient == r {
				globalRedisClient = nil
			}
		}
		return err
	}
	return nil
}

// GetRedisClient returns the global Redis client instance
// If the client doesn't exist yet, returns nil and an error
func GetRedisClient() (*redis.Client, error) {
	if globalRedisClient == nil {
		return nil, fmt.Errorf("Redis client not initialized")
	}
	return globalRedisClient.Client, nil
}
