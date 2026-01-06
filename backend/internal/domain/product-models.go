package domain

import (
	"time"

	"github.com/google/uuid"
	"github.com/lib/pq"
)

type ProductModel struct {
	ModelID             uuid.UUID      `json:"model_id" db:"model_id"`
	ProductID           uuid.UUID      `json:"product_id" db:"product_id"`
	ModelName           *string        `json:"model_name,omitempty" db:"model_name"`
	ModelDescription    *string        `json:"model_description,omitempty" db:"model_description"`
	ModelRetailPrice    *float64       `json:"model_retail_price,omitempty" db:"model_retail_price"`
	ModelWholesalePrice *float64       `json:"model_whole_sale,omitempty" db:"model_whole_sale"`
	StockQuantity       int            `json:"stock_quantity" db:"stock_quantity"`
	Images              pq.StringArray `json:"images,omitempty" db:"images"`
	CreatedAt           time.Time      `json:"created_at" db:"created_at"`
	UpdatedAt           time.Time      `json:"updated_at" db:"updated_at"`
}

type CreateProductModelRequest struct {
	ProductID           uuid.UUID `json:"product_id" validate:"required"`
	ModelName           *string   `json:"model_name,omitempty"`
	ModelDescription    *string   `json:"model_description,omitempty"`
	ModelRetailPrice    *float64  `json:"model_retail_price,omitempty" validate:"omitempty,gt=0"`
	ModelWholesalePrice *float64  `json:"model_wholesale_price,omitempty" validate:"omitempty,gt=0"`
	StockQuantity       int       `json:"stock_quantity,omitempty"`
	Images              []string  `json:"images,omitempty"`
}

type UpdateProductModelRequest struct {
	ModelName           *string  `json:"model_name,omitempty"`
	ModelDescription    *string  `json:"model_description,omitempty"`
	ModelRetailPrice    *float64 `json:"model_retail_price,omitempty" validate:"omitempty,gt=0"`
	ModelWholesalePrice *float64 `json:"model_wholesale_price,omitempty" validate:"omitempty,gt=0"`
	StockQuantity       *int     `json:"stock_quantity,omitempty"`
	Images              []string `json:"images,omitempty"`
}
