package domain

import (
	"time"

	"github.com/google/uuid"
	"github.com/lib/pq"
)

type Product struct {
	ID             uuid.UUID      `json:"id" db:"id"`
	ShopID         uuid.UUID      `json:"shop_id" db:"shop_id"`
	SellerID       uuid.UUID      `json:"seller_id" db:"seller_id"`
	Name           string         `json:"name" db:"name" validate:"required"`
	CategoryID     *uuid.UUID     `json:"category_id,omitempty" db:"category_id"`
	RetailPrice    *float64       `json:"retail_price,omitempty" db:"retail_price"`
	WholesalePrice *float64       `json:"wholesale_price,omitempty" db:"wholesale_price"`
	MinOrderQty    int            `json:"min_order_qty" db:"min_order_qty"`
	Description    *string        `json:"description,omitempty" db:"description"`
	Images         pq.StringArray `json:"images" db:"images"`
	CreatedAt      time.Time      `json:"created_at" db:"created_at"`
	UpdatedAt      time.Time      `json:"updated_at" db:"updated_at"`

	// Joined fields
	CategoryName   *string  `json:"category_name,omitempty" db:"category_name"`
	ShopName       *string  `json:"shop_name,omitempty" db:"shop_name"`
	SellerName     *string  `json:"seller_name,omitempty" db:"seller_name"`
	SellerBusiness *string  `json:"seller_business,omitempty" db:"seller_business"`
	AverageRating  *float64 `json:"average_rating,omitempty" db:"average_rating"`
	ReviewCount    *int     `json:"review_count,omitempty" db:"review_count"`
	ModelCount     *int     `json:"model_count,omitempty" db:"model_count"`
	StockQuantity  int      `json:"stock_quantity" db:"stock_quantity"`
}

type CreateProductRequest struct {
	ShopID         uuid.UUID  `json:"shop_id" validate:"required"`
	Name           string     `json:"name" validate:"required"`
	CategoryID     *uuid.UUID `json:"category_id,omitempty"`
	RetailPrice    *float64   `json:"retail_price,omitempty" validate:"omitempty,gt=0"`
	WholesalePrice *float64   `json:"wholesale_price,omitempty" validate:"omitempty,gt=0"`
	MinOrderQty    int        `json:"min_order_qty" validate:"min=1"`
	StockQuantity  int        `json:"stock_quantity" validate:"min=0"`
	Description    *string    `json:"description,omitempty"`
	Images         []string   `json:"images,omitempty"`
	Models         []CreateProductModelRequest `json:"models,omitempty"` // Product models/variants
}

type UpdateProductRequest struct {
	Name           *string    `json:"name,omitempty"`
	CategoryID     *uuid.UUID `json:"category_id,omitempty"`
	RetailPrice    *float64   `json:"retail_price,omitempty" validate:"omitempty,gt=0"`
	WholesalePrice *float64   `json:"wholesale_price,omitempty" validate:"omitempty,gt=0"`
	MinOrderQty    *int       `json:"min_order_qty,omitempty" validate:"omitempty,min=1"`
	StockQuantity  *int       `json:"stock_quantity,omitempty" validate:"omitempty,min=0"`
	Description    *string    `json:"description,omitempty"`
	Images         []string   `json:"images,omitempty"`
}

type ProductFilter struct {
	CategoryID *uuid.UUID `json:"category_id,omitempty"`
	ShopID     *uuid.UUID `json:"shop_id,omitempty"`
	SellerID   *uuid.UUID `json:"seller_id,omitempty"`
	MinPrice   *float64   `json:"min_price,omitempty"`
	MaxPrice   *float64   `json:"max_price,omitempty"`
	PriceType  *string    `json:"price_type,omitempty" validate:"omitempty,oneof=retail wholesale"`
	Search     *string    `json:"search,omitempty"`
	Page       int        `json:"page" validate:"min=1"`
	Limit      int        `json:"limit" validate:"min=1,max=100"`
}
