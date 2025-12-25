package domain

import (
	"time"

	"github.com/google/uuid"
)

type Category struct {
	ID            uuid.UUID  `json:"id" db:"id"`
	Name          string     `json:"name" db:"name" validate:"required"`
	ParentID      *uuid.UUID `json:"parent_id,omitempty" db:"parent_id"`
	IsDefault     bool       `json:"is_default" db:"is_default"`
	CreatedBy     *uuid.UUID `json:"created_by,omitempty" db:"created_by"`
	CategoryLevel string     `json:"category_level" db:"category_level"` // "main" or "sub"
	CreatedAt     time.Time  `json:"created_at" db:"created_at"`
	UpdatedAt     time.Time  `json:"updated_at" db:"updated_at"`
}

// ---------- Requests ----------

// Get single category or list
type GetCategoryRequest struct {
	ID            *uuid.UUID `json:"id,omitempty" validate:"omitempty,gt=0"`
	ParentID      *uuid.UUID `json:"parent_id,omitempty"`
	IsDefault     *bool      `json:"is_default,omitempty"`
	CreatedBy     *uuid.UUID `json:"created_by,omitempty"`
	CategoryLevel string     `json:"category_level,omitempty"` // "main" or "sub"
	Page          int        `json:"page,omitempty" validate:"omitempty,gte=1"`
	PageSize      int        `json:"page_size,omitempty" validate:"omitempty,gte=1,lte=100"`
	Search        string     `json:"search,omitempty"`
}

type CreateCategoryRequest struct {
	Name          string  `json:"name" validate:"required,min=2,max=100"`
	ParentID      *string `json:"parent_id,omitempty"` // UUID as string
	CategoryLevel string  `json:"category_level" validate:"required,oneof=main sub"`
	IsDefault     bool    `json:"is_default,omitempty"` // Only admins can set to true
}

type UpdateCategoryRequest struct {
	ID   int     `json:"id" validate:"required"`
	Name *string `json:"name,omitempty" validate:"omitempty,min=2,max=100"`
}

type DeleteCategoryRequest struct {
	ID int `json:"id" validate:"required"`
}

// ---------- Responses ----------

type CategoryResponse struct {
	ID            uuid.UUID          `json:"id"`
	Name          string             `json:"name"`
	ParentID      *uuid.UUID         `json:"parent_id,omitempty"`
	IsDefault     bool               `json:"is_default"`
	CreatedBy     *uuid.UUID         `json:"created_by,omitempty"`
	CategoryLevel string             `json:"category_level"`
	SubCategories []CategoryResponse `json:"sub_categories,omitempty"` // For nested response
	CreatedAt     time.Time          `json:"created_at"`
	UpdatedAt     time.Time          `json:"updated_at"`
}

type ListCategoriesResponse struct {
	Categories []CategoryResponse `json:"categories"`
	Total      int                `json:"total"`
	Page       int                `json:"page"`
	PageSize   int                `json:"page_size"`
}
