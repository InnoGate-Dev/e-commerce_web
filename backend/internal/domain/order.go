package domain

import (
	"time"

	"github.com/google/uuid"
)

type Order struct {
	ID          uuid.UUID  `json:"id" db:"id"`
	QuotationID *uuid.UUID `json:"quotation_id,omitempty" db:"quotation_id"`
	ProductID   uuid.UUID  `json:"product_id" db:"product_id"`
	CustomerID  uuid.UUID  `json:"customer_id" db:"customer_id"`
	SellerID    uuid.UUID  `json:"seller_id" db:"seller_id"`
	Quantity    int        `json:"quantity" db:"quantity" validate:"required,gt=0"`
	TotalPrice  float64    `json:"total_price" db:"total_price" validate:"required,gt=0"`
	Status      string     `json:"status" db:"status"`
	CreatedAt   time.Time  `json:"created_at" db:"created_at"`
	UpdatedAt   time.Time  `json:"updated_at" db:"updated_at"`

	// Joined fields
	ProductName    *string `json:"product_name,omitempty" db:"product_name"`
	CustomerName   *string `json:"customer_name,omitempty" db:"customer_name"`
	SellerName     *string `json:"seller_name,omitempty" db:"seller_name"`
	SellerBusiness *string `json:"seller_business,omitempty" db:"seller_business"`
}

type CreateOrderRequest struct {
	QuotationID *uuid.UUID `json:"quotation_id,omitempty"`
	ProductID   uuid.UUID  `json:"product_id" validate:"required"`
	SellerID    uuid.UUID  `json:"seller_id" validate:"required"`
	Quantity    int        `json:"quantity" validate:"required,gt=0"`
	TotalPrice  float64    `json:"total_price" validate:"required,gt=0"`
}

type UpdateOrderStatusRequest struct {
	Status string `json:"status" validate:"required,oneof=pending accepted shipped delivered cancelled"`
}
