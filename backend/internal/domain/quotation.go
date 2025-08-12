package domain

import (
	"time"

	"github.com/google/uuid"
)

type Quotation struct {
	ID         uuid.UUID  `json:"id" db:"id"`
	ProductID  *uuid.UUID `json:"product_id,omitempty" db:"product_id"`
	CustomerID uuid.UUID  `json:"customer_id" db:"customer_id"`
	SellerID   uuid.UUID  `json:"seller_id" db:"seller_id"`
	Quantity   int        `json:"quantity" db:"quantity" validate:"required,gt=0"`
	Location   *string    `json:"location,omitempty" db:"location"`
	QuoType    string     `json:"quo_type" db:"quo_type" validate:"required,oneof=initial custom"`
	Price      *float64   `json:"price,omitempty" db:"price"`
	Status     string     `json:"status" db:"status"`
	CreatedAt  time.Time  `json:"created_at" db:"created_at"`
	UpdatedAt  time.Time  `json:"updated_at" db:"updated_at"`

	// Joined fields
	ProductName    *string `json:"product_name,omitempty" db:"product_name"`
	CustomerName   *string `json:"customer_name,omitempty" db:"customer_name"`
	SellerName     *string `json:"seller_name,omitempty" db:"seller_name"`
	SellerBusiness *string `json:"seller_business,omitempty" db:"seller_business"`
}

type CreateQuotationRequest struct {
	ProductID *uuid.UUID `json:"product_id,omitempty"`
	SellerID  uuid.UUID  `json:"seller_id" validate:"required"`
	Quantity  int        `json:"quantity" validate:"required,gt=0"`
	Location  *string    `json:"location,omitempty"`
	QuoType   string     `json:"quo_type" validate:"required,oneof=initial custom"`
	Price     *float64   `json:"price,omitempty"`
}

type UpdateQuotationRequest struct {
	Price  *float64 `json:"price,omitempty" validate:"omitempty,gt=0"`
	Status *string  `json:"status,omitempty" validate:"omitempty,oneof=pending offered rejected accepted"`
}

type QuotationComment struct {
	ID          uuid.UUID `json:"id" db:"id"`
	QuotationID uuid.UUID `json:"quotation_id" db:"quotation_id"`
	UserID      uuid.UUID `json:"user_id" db:"user_id"`
	Comment     string    `json:"comment" db:"comment" validate:"required"`
	CreatedAt   time.Time `json:"created_at" db:"created_at"`

	// Joined fields
	UserName *string `json:"user_name,omitempty" db:"user_name"`
}

type CreateQuotationCommentRequest struct {
	Comment string `json:"comment" validate:"required"`
}
