package domain

import (
	"time"

	"github.com/lib/pq"
)

type Category struct {
	ID        int            `json:"id" db:"id"`
	Name      string         `json:"name" db:"name" validate:"required"`
	Images    pq.StringArray `json:"images" db:"images"`
	CreatedAt time.Time      `json:"created_at" db:"created_at"`
	UpdatedAt time.Time      `json:"updated_at" db:"updated_at"`
}

type CreateCategoryRequest struct {
	Name   string   `json:"name" validate:"required,min=2,max=100"`
	Images []string `json:"images,omitempty"`
}

type UpdateCategoryRequest struct {
	ID     int      `json:"id" validate:"required"`
	Name   *string  `json:"name,omitempty" validate:"omitempty,min=2,max=100"`
	Images []string `json:"images,omitempty"`
}

type DeleteCategoryRequest struct {
	ID int `json:"id" validate:"required"`
}
