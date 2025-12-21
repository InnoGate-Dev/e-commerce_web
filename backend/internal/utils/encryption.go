package utils

import (
	"crypto/aes"
	"crypto/cipher"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"fmt"
	"io"
)

// EncryptJWT encrypts a JWT token using AES-256-GCM
func EncryptJWT(token string, secret []byte) (string, error) {
	if len(token) == 0 {
		return "", fmt.Errorf("token cannot be empty")
	}
	if len(secret) == 0 {
		return "", fmt.Errorf("secret cannot be empty")
	}

	// Create a 32-byte key from the secret using SHA-256
	key := sha256.Sum256(secret)

	// Create AES cipher
	block, err := aes.NewCipher(key[:])
	if err != nil {
		return "", fmt.Errorf("failed to create cipher: %w", err)
	}

	// Create GCM mode
	gcm, err := cipher.NewGCM(block)
	if err != nil {
		return "", fmt.Errorf("failed to create GCM: %w", err)
	}

	// Create nonce
	nonce := make([]byte, gcm.NonceSize())
	if _, err := io.ReadFull(rand.Reader, nonce); err != nil {
		return "", fmt.Errorf("failed to generate nonce: %w", err)
	}

	// Encrypt the token
	ciphertext := gcm.Seal(nonce, nonce, []byte(token), nil)

	// Encode to base64 for safe transport
	encoded := base64.URLEncoding.EncodeToString(ciphertext)

	return encoded, nil
}

// DecryptJWT decrypts an encrypted JWT token using AES-256-GCM
func DecryptJWT(encryptedToken string, secret []byte) (string, error) {
	if len(encryptedToken) == 0 {
		return "", fmt.Errorf("encrypted token cannot be empty")
	}
	if len(secret) == 0 {
		return "", fmt.Errorf("secret cannot be empty")
	}

	// Decode from base64
	ciphertext, err := base64.URLEncoding.DecodeString(encryptedToken)
	if err != nil {
		return "", fmt.Errorf("failed to decode token: %w", err)
	}

	// Create a 32-byte key from the secret using SHA-256
	key := sha256.Sum256(secret)

	// Create AES cipher
	block, err := aes.NewCipher(key[:])
	if err != nil {
		return "", fmt.Errorf("failed to create cipher: %w", err)
	}

	// Create GCM mode
	gcm, err := cipher.NewGCM(block)
	if err != nil {
		return "", fmt.Errorf("failed to create GCM: %w", err)
	}

	// Extract nonce size
	nonceSize := gcm.NonceSize()
	if len(ciphertext) < nonceSize {
		return "", fmt.Errorf("ciphertext too short")
	}

	// Split nonce and ciphertext
	nonce, ciphertext := ciphertext[:nonceSize], ciphertext[nonceSize:]

	// Decrypt
	plaintext, err := gcm.Open(nil, nonce, ciphertext, nil)
	if err != nil {
		return "", fmt.Errorf("failed to decrypt token: %w", err)
	}

	return string(plaintext), nil
}
