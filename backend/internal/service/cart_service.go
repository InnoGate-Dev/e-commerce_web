package service

import (
	"context"
	"errors"
	"fmt"

	"ecommce-backend/internal/domain"
	"ecommce-backend/internal/repository"

	"github.com/google/uuid"
)

type CartService struct {
	cartRepo repository.CartRepository
}

// NewCartService creates a new cart service
func NewCartService(cartRepo repository.CartRepository) *CartService {
	return &CartService{
		cartRepo: cartRepo,
	}
}

// AddToCart adds a product to the user's cart
func (s *CartService) AddToCart(ctx context.Context, userID, productID uuid.UUID, quantity int) error {
	if userID == uuid.Nil {
		return ErrInvalidInput
	}
	if productID == uuid.Nil {
		return ErrInvalidInput
	}
	if quantity <= 0 {
		return errors.New("quantity must be greater than 0")
	}

	return s.cartRepo.AddToCart(ctx, userID, productID, quantity)
}

// GetUserCart retrieves the user's cart with all items
func (s *CartService) GetUserCart(ctx context.Context, userID uuid.UUID) (*domain.CartResponse, error) {
	if userID == uuid.Nil {
		return nil, ErrInvalidInput
	}

	items, err := s.cartRepo.GetUserCart(ctx, userID)
	if err != nil {
		return nil, fmt.Errorf("failed to get cart: %w", err)
	}

	// Calculate totals
	totalItems := 0
	totalPrice := 0.0
	for _, item := range items {
		totalItems += item.Quantity
		totalPrice += item.Subtotal
	}

	return &domain.CartResponse{
		Items:      items,
		TotalItems: totalItems,
		TotalPrice: totalPrice,
	}, nil
}

// UpdateCartItem updates the quantity of a cart item
func (s *CartService) UpdateCartItem(ctx context.Context, cartItemID, userID uuid.UUID, quantity int) error {
	if cartItemID == uuid.Nil || userID == uuid.Nil {
		return ErrInvalidInput
	}
	if quantity <= 0 {
		return errors.New("quantity must be greater than 0")
	}

	return s.cartRepo.UpdateCartItem(ctx, cartItemID, userID, quantity)
}

// RemoveFromCart removes an item from the cart
func (s *CartService) RemoveFromCart(ctx context.Context, cartItemID, userID uuid.UUID) error {
	if cartItemID == uuid.Nil || userID == uuid.Nil {
		return ErrInvalidInput
	}

	return s.cartRepo.RemoveFromCart(ctx, cartItemID, userID)
}

// ClearCart removes all items from the user's cart
func (s *CartService) ClearCart(ctx context.Context, userID uuid.UUID) error {
	if userID == uuid.Nil {
		return ErrInvalidInput
	}

	return s.cartRepo.ClearCart(ctx, userID)
}
