package domain

import (
	"time"

	"github.com/google/uuid"
)

type User struct {
	ID                 uuid.UUID `json:"id" db:"id"`
	Name               string    `json:"name" db:"name" validate:"required"`
	Email              string    `json:"email" db:"email" validate:"required,email"`
	PasswordHash       string    `json:"-" db:"password"`
	Phone              *string   `json:"phone,omitempty" db:"phone"`
	Address            *string   `json:"address,omitempty" db:"address"`
	IsSeller           bool      `json:"is_seller" db:"is_seller"`
	IsAdmin            bool      `json:"is_admin" db:"is_admin"`
	ProfileImage       *string   `json:"profile_image,omitempty" db:"profile_image"`
	CreatedAt          time.Time `json:"created_at" db:"created_at"`
	UpdatedAt          time.Time `json:"updated_at" db:"updated_at"`
}

type LoginRequest struct {
	Email    string `json:"email" validate:"required,email"`
	Password string `json:"password" validate:"required,min=6"`
}

type RegisterRequest struct {
	Name         string  `json:"name" validate:"required"`
	Email        string  `json:"email" validate:"required,email"`
	Password     string  `json:"password" validate:"required,min=6"`
	Phone        *string `json:"phone,omitempty"`
	Address      *string `json:"address,omitempty"`
	ProfileImage *string `json:"profile_image,omitempty"`
}

type UpdateUserRequest struct {
	Name         string  `json:"name" validate:"required"`
	Email        string  `json:"email" validate:"required,email"`
	Password     string  `json:"password" validate:"required,min=6"`
	Phone        *string `json:"phone,omitempty"`
	Address      *string `json:"address,omitempty"`
	ProfileImage *string `json:"profile_image,omitempty"`
}

type AuthResponse struct {
	Token string `json:"token"`
	User  *User  `json:"user"`
}

type UserStats struct {
	TotalUsers  int `json:"total_users" db:"total_users"`
	Customers   int `json:"customers" db:"customers"`
	Admins      int `json:"admins" db:"admins"`
	RecentUsers int `json:"recent_users" db:"recent_users"`
}
