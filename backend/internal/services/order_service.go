package services

import (
	"context"
	"fmt"

	"ecommce-backend/internal/domain"
	"ecommce-backend/internal/repository"
	"ecommce-backend/internal/services"

	"github.com/google/uuid"
)

type orderService struct {
	repo repository.OrderRepository
}

// NewOrderService creates a new OrderService
func NewOrderService(repo repository.OrderRepository) services.OrderService {
	return &orderService{
		repo: repo,
	}
}

// CreateOrder creates a new order
func (s *orderService) CreateOrder(ctx context.Context, order *domain.Order) error {
	if order.Quantity <= 0 {
		return fmt.Errorf("quantity must be greater than zero")
	}
	if order.TotalPrice <= 0 {
		return fmt.Errorf("total price must be greater than zero")
	}
	if order.CustomerID == uuid.Nil {
		return fmt.Errorf("customer ID is required")
	}
	if order.SellerID == uuid.Nil {
		return fmt.Errorf("seller ID is required")
	}
	if order.ProductID == uuid.Nil {
		return fmt.Errorf("product ID is required")
	}

	return s.repo.Create(ctx, order)
}

// GetOrderByID retrieves an order by ID
func (s *orderService) GetOrderByID(ctx context.Context, id uuid.UUID) (*domain.Order, error) {
	if id == uuid.Nil {
		return nil, fmt.Errorf("invalid order ID")
	}
	return s.repo.GetByID(ctx, id)
}

// GetOrdersByCustomer retrieves orders for a customer with pagination
func (s *orderService) GetOrdersByCustomer(ctx context.Context, customerID uuid.UUID, page, limit int) ([]*domain.Order, int, error) {
	if customerID == uuid.Nil {
		return nil, 0, fmt.Errorf("invalid customer ID")
	}
	if page <= 0 {
		page = 1
	}
	if limit <= 0 {
		limit = 10
	}

	return s.repo.GetByCustomer(ctx, customerID, page, limit)
}

// GetOrdersBySeller retrieves orders for a seller with pagination
func (s *orderService) GetOrdersBySeller(ctx context.Context, sellerID uuid.UUID, page, limit int) ([]*domain.Order, int, error) {
	if sellerID == uuid.Nil {
		return nil, 0, fmt.Errorf("invalid seller ID")
	}
	if page <= 0 {
		page = 1
	}
	if limit <= 0 {
		limit = 10
	}

	return s.repo.GetBySeller(ctx, sellerID, page, limit)
}

// UpdateOrder updates order fields
func (s *orderService) UpdateOrder(ctx context.Context, id uuid.UUID, updates map[string]any) error {
	if id == uuid.Nil {
		return fmt.Errorf("invalid order ID")
	}
	if len(updates) == 0 {
		return fmt.Errorf("no updates provided")
	}

	return s.repo.Update(ctx, id, updates)
}

// DeleteOrder deletes an order
func (s *orderService) DeleteOrder(ctx context.Context, id uuid.UUID) error {
	if id == uuid.Nil {
		return fmt.Errorf("invalid order ID")
	}

	return s.repo.Delete(ctx, id)
}
