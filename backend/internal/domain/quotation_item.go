package domain

import (
	"time"

	"github.com/google/uuid"
)

// QuotationItem represents individual products in a quotation
type QuotationItem struct {
	ID             uuid.UUID `json:"id" db:"id"`
	QuotationID    uuid.UUID `json:"quotation_id" db:"quotation_id"`
	ProductID      uuid.UUID `json:"product_id" db:"product_id"`
	Quantity       int       `json:"quantity" db:"quantity" validate:"required,gt=0"`
	RequestedPrice *float64  `json:"requested_price,omitempty" db:"requested_price"`
	OfferedPrice   *float64  `json:"offered_price,omitempty" db:"offered_price"`
	FinalPrice     *float64  `json:"final_price,omitempty" db:"final_price"`
	PriceType      string    `json:"price_type" db:"price_type" validate:"required,oneof=retail wholesale"`
	CreatedAt      time.Time `json:"created_at" db:"created_at"`
	UpdatedAt      time.Time `json:"updated_at" db:"updated_at"`

	// Joined fields
	ProductName *string  `json:"product_name,omitempty" db:"product_name"`
	ShopName    *string  `json:"shop_name,omitempty" db:"shop_name"`
	UnitPrice   *float64 `json:"unit_price,omitempty" db:"unit_price"`
}

type CreateQuotationItemRequest struct {
	ProductID      uuid.UUID `json:"product_id" validate:"required"`
	Quantity       int       `json:"quantity" validate:"required,gt=0"`
	RequestedPrice *float64  `json:"requested_price,omitempty" validate:"omitempty,gt=0"`
	PriceType      string    `json:"price_type" validate:"required,oneof=retail wholesale"`
}

type UpdateQuotationItemRequest struct {
	Quantity     *int     `json:"quantity,omitempty" validate:"omitempty,gt=0"`
	OfferedPrice *float64 `json:"offered_price,omitempty" validate:"omitempty,gt=0"`
	FinalPrice   *float64 `json:"final_price,omitempty" validate:"omitempty,gt=0"`
}
