package service

import (
	"context"
	"time"
	"ecommce-backend/internal/domain"
	"ecommce-backend/internal/repository"

	"github.com/google/uuid"
)

// OrderService handles order business logic
type OrderService struct {
	orderRepo   repository.OrderRepository
	productRepo repository.ProductRepository
	userRepo    repository.UserRepository
}

func NewOrderService(orderRepo repository.OrderRepository, productRepo repository.ProductRepository, userRepo repository.UserRepository) *OrderService {
	return &OrderService{
		orderRepo:   orderRepo,
		productRepo: productRepo,
		userRepo:    userRepo,
	}
}

func (s *OrderService) Create(ctx context.Context, order *domain.Order) error {
	if order.Quantity <= 0 || order.TotalPrice <= 0 {
		return ErrInvalidInput
	}

	// Validate customer exists
	_, err := s.userRepo.GetUser(ctx, order.CustomerID)
	if err != nil {
		return ErrUserNotFound
	}

	// Validate seller exists
	_, err = s.userRepo.GetUser(ctx, order.SellerID)
	if err != nil {
		return ErrUserNotFound
	}

	// Set timestamps and default status
	now := time.Now()
	order.CreatedAt = now
	order.UpdatedAt = now
	if order.Status == "" {
		order.Status = "pending"
	}

	return s.orderRepo.Create(ctx, order)
}

func (s *OrderService) GetByID(ctx context.Context, id uuid.UUID) (*domain.Order, error) {
	order, err := s.orderRepo.GetByID(ctx, id)
	if err != nil {
		return nil, ErrOrderNotFound
	}
	return order, nil
}

func (s *OrderService) GetByCustomer(ctx context.Context, customerID uuid.UUID, page, limit int) ([]*domain.Order, int, error) {
	// Validate customer exists
	_, err := s.userRepo.GetUser(ctx, customerID)
	if err != nil {
		return nil, 0, ErrUserNotFound
	}

	if page < 1 {
		page = 1
	}
	if limit < 1 {
		limit = 10
	}

	return s.orderRepo.GetByCustomer(ctx, customerID, page, limit)
}

func (s *OrderService) GetBySeller(ctx context.Context, sellerID uuid.UUID, page, limit int) ([]*domain.Order, int, error) {
	// Validate seller exists
	_, err := s.userRepo.GetUser(ctx, sellerID)
	if err != nil {
		return nil, 0, ErrUserNotFound
	}

	if page < 1 {
		page = 1
	}
	if limit < 1 {
		limit = 10
	}

	return s.orderRepo.GetBySeller(ctx, sellerID, page, limit)
}

func (s *OrderService) Update(ctx context.Context, id uuid.UUID, updates map[string]any) error {
	// Check if order exists
	_, err := s.orderRepo.GetByID(ctx, id)
	if err != nil {
		return ErrOrderNotFound
	}

	updates["updated_at"] = time.Now()

	return s.orderRepo.Update(ctx, id, updates)
}

func (s *OrderService) Delete(ctx context.Context, id uuid.UUID) error {
	// Check if order exists
	_, err := s.orderRepo.GetByID(ctx, id)
	if err != nil {
		return ErrOrderNotFound
	}

	return s.orderRepo.Delete(ctx, id)
}