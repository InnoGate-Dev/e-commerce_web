package domain

import (
	"time"

	"github.com/google/uuid"
)

type Requirement struct {
	ID          uuid.UUID `json:"id" db:"id"`
	CustomerID  uuid.UUID `json:"customer_id" db:"customer_id"`
	Name        string    `json:"name" db:"name" validate:"required"`
	Description *string   `json:"description,omitempty" db:"description"`
	Quantity    *int      `json:"quantity,omitempty" db:"quantity"`
	Location    *string   `json:"location,omitempty" db:"location"`
	CreatedAt   time.Time `json:"created_at" db:"created_at"`
	UpdatedAt   time.Time `json:"updated_at" db:"updated_at"`

	// Joined fields
	CustomerName *string `json:"customer_name,omitempty" db:"customer_name"`
}

type CreateRequirementRequest struct {
	Name        string  `json:"name" validate:"required"`
	Description *string `json:"description,omitempty"`
	Quantity    *int    `json:"quantity,omitempty" validate:"omitempty,gt=0"`
	Location    *string `json:"location,omitempty"`
}

type UpdateRequirementRequest struct {
	Name        *string `json:"name,omitempty"`
	Description *string `json:"description,omitempty"`
	Quantity    *int    `json:"quantity,omitempty" validate:"omitempty,gt=0"`
	Location    *string `json:"location,omitempty"`
}
