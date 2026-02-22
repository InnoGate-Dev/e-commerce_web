package service

import (
	"context"
	"ecommce-backend/internal/domain"
	"ecommce-backend/internal/repository"
	"fmt"
	"time"

	"github.com/google/uuid"
)

// ReviewService handles review business logic
type ReviewService struct {
	reviewRepo  repository.ReviewRepository
	productRepo repository.ProductRepository
	userRepo    repository.UserRepository
}

func NewReviewService(reviewRepo repository.ReviewRepository, productRepo repository.ProductRepository, userRepo repository.UserRepository) *ReviewService {
	return &ReviewService{
		reviewRepo:  reviewRepo,
		productRepo: productRepo,
		userRepo:    userRepo,
	}
}

func (s *ReviewService) Create(ctx context.Context, review *domain.ProductReview) error {
	if review.Rating < 1 || review.Rating > 5 {
		return fmt.Errorf("%w: rating must be between 1 and 5", ErrInvalidInput)
	}

	// Validate user exists
	_, err := s.userRepo.GetUser(ctx, review.CustomerID)
	if err != nil {
		return ErrUserNotFound
	}

	// Validate product exists
	product, err := s.productRepo.GetByID(ctx, review.ProductID)
	if err != nil {
		return ErrProductNotFound
	}

	// Prevent the product owner from reviewing their own product
	if product.SellerID == review.CustomerID {
		return ErrProductOwner
	}

	// Set timestamp
	review.CreatedAt = time.Now()

	return s.reviewRepo.Create(ctx, review)
}

func (s *ReviewService) GetByID(ctx context.Context, id uuid.UUID) (*domain.ProductReview, error) {
	review, err := s.reviewRepo.GetByID(ctx, id)
	if err != nil {
		return nil, ErrReviewNotFound
	}
	return review, nil
}

func (s *ReviewService) GetByProduct(ctx context.Context, productID uuid.UUID, page, limit int) ([]*domain.ProductReview, int, error) {
	// Validate product exists
	_, err := s.productRepo.GetByID(ctx, productID)
	if err != nil {
		return nil, 0, ErrProductNotFound
	}

	if page < 1 {
		page = 1
	}
	if limit < 1 {
		limit = 10
	}

	return s.reviewRepo.GetByProduct(ctx, productID, page, limit)
}

func (s *ReviewService) GetByCustomer(ctx context.Context, customerID uuid.UUID, page, limit int) ([]*domain.ProductReview, int, error) {
	// Validate user exists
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

	return s.reviewRepo.GetByCustomer(ctx, customerID, page, limit)
}

func (s *ReviewService) Update(ctx context.Context, id uuid.UUID, updates map[string]any) error {
	// Check if review exists
	_, err := s.reviewRepo.GetByID(ctx, id)
	if err != nil {
		return ErrReviewNotFound
	}

	// Validate rating if being updated
	if rating, ok := updates["rating"].(int); ok {
		if rating < 1 || rating > 5 {
			return fmt.Errorf("%w: rating must be between 1 and 5", ErrInvalidInput)
		}
	}

	return s.reviewRepo.Update(ctx, id, updates)
}

func (s *ReviewService) Delete(ctx context.Context, id uuid.UUID) error {
	// Check if review exists
	_, err := s.reviewRepo.GetByID(ctx, id)
	if err != nil {
		return ErrReviewNotFound
	}

	return s.reviewRepo.Delete(ctx, id)
}
