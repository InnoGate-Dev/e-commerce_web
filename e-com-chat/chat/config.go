package chat

import "time"

// Config holds configuration for the chat system
type Config struct {
	MessageBufferSize int
	ConnectionTimeout time.Duration
	PingInterval      time.Duration
	MaxMessageSize    int
}

// DefaultConfig returns a Config with sensible default values
// optimized for handling thousands of concurrent connections
func DefaultConfig() Config {
	return Config{
		MessageBufferSize: 100,              // Buffer up to 100 messages per user
		ConnectionTimeout: 5 * time.Minute,  // 5 minute timeout for idle connections
		PingInterval:      30 * time.Second, // Send ping every 30 seconds
		MaxMessageSize:    10 * 1024,        // 10KB max message size
	}
}
