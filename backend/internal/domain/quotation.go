package domain

import (
	"time"

	"github.com/google/uuid"
)

type Quotation struct {
	ID         uuid.UUID  `json:"id" db:"id"`
	CustomerID uuid.UUID  `json:"customer_id" db:"customer_id"`
	SellerID   uuid.UUID  `json:"seller_id" db:"seller_id"`
	Location   *string    `json:"location,omitempty" db:"location"`
	Subject    string     `json:"subject" db:"subject"`
	QuoType    string     `json:"quo_type" db:"quo_type" validate:"required,oneof=initial custom"`
	TotalPrice *float64   `json:"total_price,omitempty" db:"total_price"`
	Status     string     `json:"status" db:"status"`
	CreatedAt  time.Time  `json:"created_at" db:"created_at"`
	UpdatedAt  time.Time  `json:"updated_at" db:"updated_at"`

	// Joined fields
	CustomerName   *string `json:"customer_name,omitempty" db:"customer_name"`
	SellerName     *string `json:"seller_name,omitempty" db:"seller_name"`
	SellerBusiness *string `json:"seller_business,omitempty" db:"seller_business"`
	ItemCount      *int    `json:"item_count,omitempty" db:"item_count"`
}

type CreateQuotationRequest struct {
	SellerID   uuid.UUID                      `json:"seller_id" validate:"required"`
	Items      []CreateQuotationItemRequest   `json:"items" validate:"required,min=1"`
	Location   *string                        `json:"location,omitempty"`
	Subject    string                         `json:"subject" validate:"required"`
	QuoType    string                         `json:"quo_type" validate:"required,oneof=initial custom"`
	TotalPrice *float64                       `json:"total_price,omitempty"`
}

type UpdateQuotationRequest struct {
	TotalPrice *float64 `json:"total_price,omitempty" validate:"omitempty,gt=0"`
	Status     *string  `json:"status,omitempty" validate:"omitempty,oneof=pending approved negotiation finalised rejected"`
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

type QuotationCommentReply struct {
	ID        uuid.UUID `json:"id" db:"id"`
	CommentID uuid.UUID `json:"comment_id" db:"comment_id"`
	UserID    uuid.UUID `json:"user_id" db:"user_id"`
	ReplyText string    `json:"reply_text" db:"reply_text" validate:"required"`
	CreatedAt time.Time `json:"created_at" db:"created_at"`
	UpdatedAt time.Time `json:"updated_at" db:"updated_at"`

	// Joined fields
	UserName  *string `json:"user_name,omitempty" db:"user_name"`
	UserImage *string `json:"user_image,omitempty" db:"user_image"`
}

type CreateQuotationCommentReplyRequest struct {
	ReplyText string `json:"reply_text" validate:"required"`
}

type UpdateQuotationCommentReplyRequest struct {
	ReplyText string `json:"reply_text" validate:"required"`
}
