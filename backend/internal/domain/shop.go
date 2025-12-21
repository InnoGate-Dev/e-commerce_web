package domain

import (
	"time"

	"github.com/google/uuid"
)

type Shop struct {
	ID                   uuid.UUID `json:"id" db:"id"`
	SellerID             uuid.UUID `json:"seller_id" db:"seller_id"`
	ShopName             string    `json:"shop_name" db:"shop_name" validate:"required"`
	Description          *string   `json:"description,omitempty" db:"description"`
	Logo                 *string   `json:"logo,omitempty" db:"logo"`
	Banner               *string   `json:"banner,omitempty" db:"banner"`
	Status               string    `json:"status" db:"status" validate:"required,oneof=active inactive suspended"`
	CreatedAt            time.Time `json:"created_at" db:"created_at"`
	UpdatedAt            time.Time `json:"updated_at" db:"updated_at"`

	// Joined fields
	SellerName     *string `json:"seller_name,omitempty" db:"seller_name"`
	SellerEmail    *string `json:"seller_email,omitempty" db:"seller_email"`
}

type CreateShopRequest struct {
	Name                 string  `json:"name" validate:"required,min=2,max=200"`
	Description          *string `json:"description,omitempty"`
	Logo                 *string `json:"logo,omitempty"`
	Banner               *string `json:"banner,omitempty"`
}

type UpdateShopRequest struct {
	Name                 *string `json:"name,omitempty" validate:"omitempty,min=2,max=200"`
	Description          *string `json:"description,omitempty"`
	Logo                 *string `json:"logo,omitempty"`
	Banner               *string `json:"banner,omitempty"`
	Status               *string `json:"status,omitempty" validate:"omitempty,oneof=active inactive suspended"`
}

type ShopFilter struct {
	SellerID *uuid.UUID `json:"seller_id,omitempty"`
	Status   *string    `json:"status,omitempty"`
	Search   *string    `json:"search,omitempty"`
	Page     int        `json:"page" validate:"min=1"`
	Limit    int        `json:"limit" validate:"min=1,max=100"`
}