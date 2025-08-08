package domain

import (
	"time"

	"github.com/google/uuid"
	"github.com/lib/pq"
)

type Product struct {
	ID          uuid.UUID      `json:"id" db:"id"`
	SellerID    uuid.UUID      `json:"seller_id" db:"seller_id"`
	Name        string         `json:"name" db:"name" validate:"required"`
	Category    *string        `json:"category,omitempty" db:"category"`
	Price       float64        `json:"price" db:"price" validate:"required,gt=0"`
	MinOrderQty int            `json:"min_order_qty" db:"min_order_qty"`
	Type        string         `json:"type" db:"type" validate:"required,oneof=wholesale retail both"`
	Description *string        `json:"description,omitempty" db:"description"`
	Images      pq.StringArray `json:"images" db:"images"`
	CreatedAt   time.Time      `json:"created_at" db:"created_at"`
	UpdatedAt   time.Time      `json:"updated_at" db:"updated_at"`

	// Joined fields
	SellerName     *string  `json:"seller_name,omitempty" db:"seller_name"`
	SellerBusiness *string  `json:"seller_business,omitempty" db:"seller_business"`
	AverageRating  *float64 `json:"average_rating,omitempty" db:"average_rating"`
	ReviewCount    *int     `json:"review_count,omitempty" db:"review_count"`
}

type CreateProductRequest struct {
	Name        string   `json:"name" validate:"required"`
	Category    *string  `json:"category,omitempty"`
	Price       float64  `json:"price" validate:"required,gt=0"`
	MinOrderQty int      `json:"min_order_qty" validate:"min=1"`
	Type        string   `json:"type" validate:"required,oneof=wholesale retail both"`
	Description *string  `json:"description,omitempty"`
	Images      []string `json:"images,omitempty"`
}

type UpdateProductRequest struct {
	Name        *string  `json:"name,omitempty"`
	Category    *string  `json:"category,omitempty"`
	Price       *float64 `json:"price,omitempty" validate:"omitempty,gt=0"`
	MinOrderQty *int     `json:"min_order_qty,omitempty" validate:"omitempty,min=1"`
	Type        *string  `json:"type,omitempty" validate:"omitempty,oneof=wholesale retail both"`
	Description *string  `json:"description,omitempty"`
	Images      []string `json:"images,omitempty"`
}

type ProductFilter struct {
	Category *string    `json:"category,omitempty"`
	Type     *string    `json:"type,omitempty"`
	MinPrice *float64   `json:"min_price,omitempty"`
	MaxPrice *float64   `json:"max_price,omitempty"`
	SellerID *uuid.UUID `json:"seller_id,omitempty"`
	Search   *string    `json:"search,omitempty"`
	Page     int        `json:"page" validate:"min=1"`
	Limit    int        `json:"limit" validate:"min=1,max=100"`
}
