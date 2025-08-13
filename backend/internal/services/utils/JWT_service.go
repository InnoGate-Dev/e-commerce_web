package utils

import (
	"sync"
	"time"

	"github.com/google/uuid"
)

type JWTClaims struct {
	userd     uuid.UUID `json:"user_id"`
	useremail string    `json:"user_email"`
	userrole  string    `json:"user_role"`
	jwt.RegisteredClaims
}

type BlackList struct {
	token  string    `json:"token"`
	expiry time.Time `json:"expiry"`
}

type JWTService struct {
	secret         string
	expirationTime time.Duration
	refreshTime    time.Duration
	blacklist      map[string]BlacklistEntry
	mutex          sync.RWMutex
	cleanupTicker  *time.Ticker
	stopCleanup    chan bool
}

func NewJWTService(secret string, expirationTime, refreshTime time.Duration) *JWTService {
	service := &JWTService{
		secret:         secret,
		expirationTime: expirationTime,
		refreshTime:    refreshTime,
		blacklist:      make(map[string]BlacklistEntry),
		mutex:          sync.RWMutex{},
		cleanupTicker:  time.NewTicker(time.Minute),
		stopCleanup:    make(chan bool),
	}

	go service.startCleanup()

	return service
}

func (s *JWTService) startCleanup() {
	for {
		select {
		case <-s.cleanupTicker.C:
			s.mutex.Lock()
			for token, entry := range s.blacklist {
				if time.Now().After(entry.expiry) {
					delete(s.blacklist, token)
				}
			}
			s.mutex.Unlock()
		case <-s.stopCleanup:
			s.cleanupTicker.Stop()
			return
		}
	}
}

func (s *JWTService) Blacklist(token string) error {
	s.mutex.Lock()
	defer s.mutex.Unlock()

	if _, ok := s.blacklist[token]; ok {
		return ErrTokenAlreadyBlacklisted
	}

	expiry := time.Now().Add(s.expirationTime)
	s.blacklist[token] = BlacklistEntry{
		token:  token,
		expiry: expiry,
	}

	return nil
}
