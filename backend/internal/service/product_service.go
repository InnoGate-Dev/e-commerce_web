package service

import (
	"context"
	"ecommce-backend/internal/domain"
	"ecommce-backend/internal/repository"
	"time"

	"github.com/google/uuid"
)

// ProductService handles product business logic
type ProductService struct {
	productRepo  repository.ProductRepository
	categoryRepo repository.CategoryRepository
	userRepo     repository.UserRepository
}

func NewProductService(productRepo repository.ProductRepository, categoryRepo repository.CategoryRepository, userRepo repository.UserRepository) *ProductService {
	return &ProductService{
		productRepo:  productRepo,
		categoryRepo: categoryRepo,
		userRepo:     userRepo,
	}
}

func (s *ProductService) Create(ctx context.Context, product *domain.Product) error {
	if product.Name == "" {
		return ErrInvalidInput
	}
	// Validate at least one price is set
	if (product.RetailPrice == nil || *product.RetailPrice <= 0) && (product.WholesalePrice == nil || *product.WholesalePrice <= 0) {
		return ErrInvalidInput
	}

	// Validate seller exists
	_, err := s.userRepo.GetUser(ctx, product.SellerID)
	if err != nil {
		return ErrUserNotFound
	}

	// Set timestamps
	now := time.Now()
	product.CreatedAt = now
	product.UpdatedAt = now

	return s.productRepo.Create(ctx, product)
}

func (s *ProductService) GetByID(ctx context.Context, id uuid.UUID) (*domain.Product, error) {
	product, err := s.productRepo.GetByID(ctx, id)
	if err != nil {
		return nil, ErrProductNotFound
	}
	return product, nil
}

func (s *ProductService) GetAll(ctx context.Context, filter domain.ProductFilter) ([]*domain.Product, int, error) {
	if filter.Page < 1 {
		filter.Page = 1
	}
	if filter.Limit < 1 {
		filter.Limit = 10
	}

	return s.productRepo.GetAll(ctx, filter)
}

func (s *ProductService) GetBySeller(ctx context.Context, sellerID uuid.UUID, page, limit int) ([]*domain.Product, int, error) {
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

	return s.productRepo.GetBySeller(ctx, sellerID, page, limit)
}

func (s *ProductService) Update(ctx context.Context, id uuid.UUID, updates map[string]any) error {
	// Check if product exists
	_, err := s.productRepo.GetByID(ctx, id)
	if err != nil {
		return ErrProductNotFound
	}

	// Validate category if being updated
	if categoryID, ok := updates["category_id"].(uuid.UUID); ok {
		_, err := s.categoryRepo.GetByID(ctx, categoryID)
		if err != nil {
			return ErrCategoryNotFound
		}
	}

	updates["updated_at"] = time.Now()

	return s.productRepo.Update(ctx, id, updates)
}

func (s *ProductService) Delete(ctx context.Context, id uuid.UUID) error {
	// Check if product exists
	_, err := s.productRepo.GetByID(ctx, id)
	if err != nil {
		return ErrProductNotFound
	}

	return s.productRepo.Delete(ctx, id)
}
