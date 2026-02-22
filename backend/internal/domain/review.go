package domain

import (
	"time"

	"github.com/google/uuid"
)

type ProductReview struct {
	ID         uuid.UUID `json:"id" db:"id"`
	ProductID  uuid.UUID `json:"product_id" db:"product_id"`
	CustomerID uuid.UUID `json:"customer_id" db:"customer_id"`
	Rating     int       `json:"rating" db:"rating" validate:"required,min=1,max=5"`
	Comment    *string   `json:"comment,omitempty" db:"comment"`
	CreatedAt  time.Time `json:"created_at" db:"created_at"`
	UpdatedAt  time.Time `json:"updated_at" db:"updated_at"`

	// Joined fields
	CustomerName *string `json:"customer_name,omitempty" db:"customer_name"`
	ProductName  *string `json:"product_name,omitempty" db:"product_name"`
}

type CreateReviewRequest struct {
	Rating  int     `json:"rating" validate:"required,min=1,max=5"`
	Comment *string `json:"comment,omitempty"`
}

type UpdateReviewRequest struct {
	Rating  *int    `json:"rating,omitempty" validate:"omitempty,min=1,max=5"`
	Comment *string `json:"comment,omitempty"`
}

type ProductReviewReply struct {
	ID        uuid.UUID `json:"id" db:"id"`
	ReviewID  uuid.UUID `json:"review_id" db:"review_id"`
	UserID    uuid.UUID `json:"user_id" db:"user_id"`
	ReplyText string    `json:"reply_text" db:"reply_text" validate:"required"`
	CreatedAt time.Time `json:"created_at" db:"created_at"`
	UpdatedAt time.Time `json:"updated_at" db:"updated_at"`

	// Joined fields
	UserName  *string `json:"user_name,omitempty" db:"user_name"`
	UserImage *string `json:"user_image,omitempty" db:"user_image"`
}

type CreateProductReviewReplyRequest struct {
	ReplyText string `json:"reply_text" validate:"required"`
}

type UpdateProductReviewReplyRequest struct {
	ReplyText string `json:"reply_text" validate:"required"`
}
