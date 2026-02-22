package repository

import (
	"context"
	"database/sql"
	"fmt"
	"time"

	"ecommce-backend/internal/domain"
	query "ecommce-backend/internal/query/postgres"

	"github.com/google/uuid"
)

type reviewRepository struct {
	db      *sql.DB
	queries *query.Queries
}

// NewReviewRepository creates a new PostgreSQL review repository
func NewReviewRepository(db *sql.DB) ReviewRepository {
	return &reviewRepository{
		db:      db,
		queries: query.New(db),
	}
}

// Create creates a new product review in the database
func (r *reviewRepository) Create(ctx context.Context, review *domain.ProductReview) error {
	params := query.CreateProductReviewParams{
		ProductID:  uuid.NullUUID{UUID: review.ProductID, Valid: true},
		CustomerID: uuid.NullUUID{UUID: review.CustomerID, Valid: true},
		Rating:     sql.NullInt32{Int32: int32(review.Rating), Valid: true},
		Comment:    stringPtrToNullString(review.Comment),
	}

	createdReview, err := r.queries.CreateProductReview(ctx, params)
	if err != nil {
		return fmt.Errorf("failed to create product review: %w", err)
	}

	// Update the review with generated data
	review.ID = createdReview.ID
	review.CreatedAt = createdReview.CreatedAt
	review.UpdatedAt = createdReview.UpdatedAt

	return nil
}

// GetByID gets a product review by ID
func (r *reviewRepository) GetByID(ctx context.Context, id uuid.UUID) (*domain.ProductReview, error) {
	reviewRow, err := r.queries.GetProductReviewByID(ctx, id)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, fmt.Errorf("review not found")
		}
		return nil, fmt.Errorf("failed to get review: %w", err)
	}

	return sqlcReviewRowToDomain(reviewRow), nil
}

// GetByProduct gets product reviews by product with pagination
func (r *reviewRepository) GetByProduct(ctx context.Context, productID uuid.UUID, page, limit int) ([]*domain.ProductReview, int, error) {
	offset := (page - 1) * limit

	params := query.GetProductReviewsByProductParams{
		ProductID: uuid.NullUUID{UUID: productID, Valid: true},
		Limit:     int32(limit),
		Offset:    int32(offset),
	}

	reviews, err := r.queries.GetProductReviewsByProduct(ctx, params)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to get reviews by product: %w", err)
	}

	// Get total count
	totalCount, err := r.queries.CountProductReviewsByProduct(ctx, uuid.NullUUID{UUID: productID, Valid: true})
	if err != nil {
		return nil, 0, fmt.Errorf("failed to count reviews by product: %w", err)
	}

	domainReviews := make([]*domain.ProductReview, len(reviews))
	for i, review := range reviews {
		domainReviews[i] = sqlcReviewProductRowToDomain(review)
	}

	return domainReviews, int(totalCount), nil
}

// GetByCustomer gets product reviews by customer with pagination
func (r *reviewRepository) GetByCustomer(ctx context.Context, customerID uuid.UUID, page, limit int) ([]*domain.ProductReview, int, error) {
	offset := (page - 1) * limit

	params := query.GetProductReviewsByCustomerParams{
		CustomerID: uuid.NullUUID{UUID: customerID, Valid: true},
		Limit:      int32(limit),
		Offset:     int32(offset),
	}

	reviews, err := r.queries.GetProductReviewsByCustomer(ctx, params)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to get reviews by customer: %w", err)
	}

	// Get total count
	totalCount, err := r.queries.CountProductReviewsByCustomer(ctx, uuid.NullUUID{UUID: customerID, Valid: true})
	if err != nil {
		return nil, 0, fmt.Errorf("failed to count reviews by customer: %w", err)
	}

	domainReviews := make([]*domain.ProductReview, len(reviews))
	for i, review := range reviews {
		domainReviews[i] = sqlcReviewCustomerRowToDomain(review)
	}

	return domainReviews, int(totalCount), nil
}

// Update updates a product review with partial updates
func (r *reviewRepository) Update(ctx context.Context, id uuid.UUID, updates map[string]any) error {
	// Get existing review first
	existing, err := r.queries.GetProductReviewByID(ctx, id)
	if err != nil {
		return fmt.Errorf("failed to get existing review: %w", err)
	}

	// Prepare update parameters with existing values as defaults
	params := query.UpdateProductReviewParams{
		ID:        id,
		Rating:    existing.Rating,
		Comment:   existing.Comment,
		UpdatedAt: time.Now(),
	}

	// Apply updates from map
	for key, value := range updates {
		switch key {
		case "rating":
			if rating, ok := value.(int); ok {
				params.Rating = sql.NullInt32{Int32: int32(rating), Valid: true}
			}
		case "comment":
			if comment, ok := value.(*string); ok {
				params.Comment = stringPtrToNullString(comment)
			}
		}
	}

	err = r.queries.UpdateProductReview(ctx, params)
	if err != nil {
		return fmt.Errorf("failed to update review: %w", err)
	}

	return nil
}

// Delete deletes a product review by ID
func (r *reviewRepository) Delete(ctx context.Context, id uuid.UUID) error {
	err := r.queries.DeleteProductReview(ctx, id)
	if err != nil {
		return fmt.Errorf("failed to delete review: %w", err)
	}

	return nil
}

// Helper functions

// sqlcReviewRowToDomain converts sqlc GetProductReviewByIDRow to domain ProductReview
func sqlcReviewRowToDomain(row query.GetProductReviewByIDRow) *domain.ProductReview {
	review := &domain.ProductReview{
		ID:        row.ID,
		CreatedAt: row.CreatedAt,
		UpdatedAt: row.UpdatedAt,
	}

	if row.ProductID.Valid {
		review.ProductID = row.ProductID.UUID
	}
	if row.CustomerID.Valid {
		review.CustomerID = row.CustomerID.UUID
	}
	if row.Rating.Valid {
		review.Rating = int(row.Rating.Int32)
	}
	if row.Comment.Valid {
		review.Comment = &row.Comment.String
	}
	if row.CustomerName.Valid {
		review.CustomerName = &row.CustomerName.String
	}

	return review
}

// sqlcReviewProductRowToDomain converts sqlc GetProductReviewsByProductRow to domain ProductReview
func sqlcReviewProductRowToDomain(row query.GetProductReviewsByProductRow) *domain.ProductReview {
	review := &domain.ProductReview{
		ID:        row.ID,
		CreatedAt: row.CreatedAt,
		UpdatedAt: row.UpdatedAt,
	}

	if row.ProductID.Valid {
		review.ProductID = row.ProductID.UUID
	}
	if row.CustomerID.Valid {
		review.CustomerID = row.CustomerID.UUID
	}
	if row.Rating.Valid {
		review.Rating = int(row.Rating.Int32)
	}
	if row.Comment.Valid {
		review.Comment = &row.Comment.String
	}
	if row.CustomerName.Valid {
		review.CustomerName = &row.CustomerName.String
	}

	return review
}

// sqlcReviewCustomerRowToDomain converts sqlc GetProductReviewsByCustomerRow to domain ProductReview
func sqlcReviewCustomerRowToDomain(row query.GetProductReviewsByCustomerRow) *domain.ProductReview {
	review := &domain.ProductReview{
		ID:        row.ID,
		CreatedAt: row.CreatedAt,
		UpdatedAt: row.UpdatedAt,
	}

	if row.ProductID.Valid {
		review.ProductID = row.ProductID.UUID
	}
	if row.CustomerID.Valid {
		review.CustomerID = row.CustomerID.UUID
	}
	if row.Rating.Valid {
		review.Rating = int(row.Rating.Int32)
	}
	if row.Comment.Valid {
		review.Comment = &row.Comment.String
	}
	if row.ProductName.Valid {
		review.ProductName = &row.ProductName.String
	}

	return review
}
