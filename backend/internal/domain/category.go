package domain

import (
	"time"

	"github.com/google/uuid"
	"github.com/lib/pq"
)

type Category struct {
	ID        int            `json:"id" db:"id"`
	Name      string         `json:"name" db:"name" validate:"required"`
	Images    pq.StringArray `json:"images" db:"images"`
	CreatedAt time.Time      `json:"created_at" db:"created_at"`
	UpdatedAt time.Time      `json:"updated_at" db:"updated_at"`
}

// ---------- Requests ----------

// Get single category or list
type GetCategoryRequest struct {
	ID       *uuid.UUID `json:"id,omitempty" validate:"omitempty,gt=0"`
	Page     int        `json:"page,omitempty" validate:"omitempty,gte=1"`
	PageSize int        `json:"page_size,omitempty" validate:"omitempty,gte=1,lte=100"`
	Search   string     `json:"search,omitempty"`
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

// ---------- Responses ----------

type CategoryResponse struct {
	ID        int       `json:"id"`
	Name      string    `json:"name"`
	Images    []string  `json:"images"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

type ListCategoriesResponse struct {
	Categories []CategoryResponse `json:"categories"`
	Total      int                `json:"total"`
	Page       int                `json:"page"`
	PageSize   int                `json:"page_size"`
}
