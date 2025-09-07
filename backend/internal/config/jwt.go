package config

import (
	"log"
	"time"
)

// JWTGlobalConfig holds JWT configuration values
var JWTGlobalConfig struct {
	SecretKey      string
	ExpirationTime time.Duration
	RefreshTime    time.Duration
}

// InitJWTConfig initializes the JWT configuration
func InitJWTConfig(config *Config) {
	if config == nil {
		log.Fatal("Cannot initialize JWT config: config is nil")
	}

	if config.JWT.Secret == "" {
		log.Fatal("JWT secret cannot be empty")
	}

	JWTGlobalConfig.SecretKey = config.JWT.Secret
	JWTGlobalConfig.ExpirationTime = config.JWT.ExpirationTime
	JWTGlobalConfig.RefreshTime = config.JWT.RefreshTime

	// Log initialization but hide actual secret
	secretLength := len(JWTGlobalConfig.SecretKey)
	log.Printf("JWT Global Config initialized. Secret length: %d, Expiration: %v",
		secretLength, JWTGlobalConfig.ExpirationTime)

	if secretLength < 16 {
		log.Printf("WARNING: JWT secret is too short (%d chars). Recommended minimum is 32 chars.", secretLength)
	}
}

// GetSecretBytes returns the JWT secret as a byte slice for token operations
func GetSecretBytes() []byte {
	if JWTGlobalConfig.SecretKey == "" {
		panic("JWT secret not initialized")
	}
	return []byte(JWTGlobalConfig.SecretKey)
}
