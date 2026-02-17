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
	Priority    string    `json:"priority" db:"priority"`
	CreatedAt   time.Time `json:"created_at" db:"created_at"`
	UpdatedAt   time.Time `json:"updated_at" db:"updated_at"`

	// Joined fields
	CustomerName *string `json:"customer_name,omitempty" db:"customer_name"`
}

type CreateRequirementRequest struct {
	Name        string     `json:"name" validate:"required"`
	Description *string    `json:"description,omitempty"`
	Quantity    *int       `json:"quantity,omitempty" validate:"omitempty,gt=0"`
	Priority    string     `json:"priority" validate:"oneof=low medium high"`
	CreatedAt   *time.Time `json:"created_at,omitempty"`
}

type UpdateRequirementRequest struct {
	Name        *string `json:"name,omitempty"`
	Description *string `json:"description,omitempty"`
	Quantity    *int    `json:"quantity,omitempty" validate:"omitempty,gt=0"`
	Priority    *string `json:"priority,omitempty" validate:"omitempty,oneof=low medium high"`
}

type RequirementComment struct {
	ID            uuid.UUID `json:"id" db:"id"`
	RequirementID uuid.UUID `json:"requirement_id" db:"requirement_id"`
	UserID        uuid.UUID `json:"user_id" db:"user_id"`
	Comment       string    `json:"comment" db:"comment" validate:"required"`
	CreatedAt     time.Time `json:"created_at" db:"created_at"`

	// Joined fields
	UserName  *string `json:"user_name,omitempty" db:"user_name"`
	UserImage *string `json:"user_image,omitempty" db:"user_image"`
}

type CreateRequirementCommentRequest struct {
	Comment string `json:"comment" validate:"required"`
}

type RequirementCommentReply struct {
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

type CreateRequirementCommentReplyRequest struct {
	ReplyText string `json:"reply_text" validate:"required"`
}

type UpdateRequirementCommentReplyRequest struct {
	ReplyText string `json:"reply_text" validate:"required"`
}
