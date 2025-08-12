package services

import "ecommce-backend/internal/repository"

type UserService struct {
	UserRepository repository.UserRepository
}
