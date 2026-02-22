package service

import "errors"

// Service errors
var (
	ErrUserNotFound         = errors.New("user not found")
	ErrEmailAlreadyExists   = errors.New("email already exists")
	ErrInvalidCredentials   = errors.New("invalid credentials")
	ErrCategoryNotFound     = errors.New("category not found")
	ErrProductNotFound      = errors.New("product not found")
	ErrQuotationNotFound    = errors.New("quotation not found")
	ErrOrderNotFound        = errors.New("order not found")
	ErrReviewNotFound       = errors.New("review not found")
	ErrProductOwner         = errors.New("product owners cannot review their own products")
	ErrSelfQuotation        = errors.New("cannot create quotation for your own products")
	ErrRequirementNotFound  = errors.New("requirement not found")
	ErrCommentNotFound      = errors.New("comment not found")
	ErrReplyNotFound        = errors.New("reply not found")
	ErrUnauthorized         = errors.New("unauthorized")
	ErrInvalidInput         = errors.New("invalid input")
	ErrTokenExpired         = errors.New("password reset token has expired")
	ErrTokenUsed            = errors.New("password reset token has already been used")
)