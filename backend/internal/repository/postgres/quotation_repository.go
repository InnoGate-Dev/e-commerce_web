package repository

import (
	"context"
	"database/sql"
	"fmt"
	"strconv"
	"time"

	"ecommce-backend/internal/domain"
	query "ecommce-backend/internal/query/postgres"
	"ecommce-backend/internal/repository"

	"github.com/google/uuid"
)

type quotationRepository struct {
	db      *sql.DB
	queries *query.Queries
}

// NewQuotationRepository creates a new PostgreSQL quotation repository
func NewQuotationRepository(db *sql.DB) repository.QuotationRepository {
	return &quotationRepository{
		db:      db,
		queries: query.New(db),
	}
}

// Create creates a new quotation in the database
func (r *quotationRepository) Create(ctx context.Context, quotation *domain.Quotation) error {
	var productID uuid.NullUUID
	if quotation.ProductID != nil {
		productID = uuid.NullUUID{UUID: *quotation.ProductID, Valid: true}
	}

	var price sql.NullString
	if quotation.Price != nil {
		price = sql.NullString{String: fmt.Sprintf("%.2f", *quotation.Price), Valid: true}
	}

	params := query.CreateQuotationParams{
		ProductID:  productID,
		CustomerID: uuid.NullUUID{UUID: quotation.CustomerID, Valid: true},
		SellerID:   uuid.NullUUID{UUID: quotation.SellerID, Valid: true},
		Quantity:   int32(quotation.Quantity),
		Location:   stringPtrToNullString(quotation.Location),
		QuoType:    quotation.QuoType,
		Price:      price,
		Status:     sql.NullString{String: quotation.Status, Valid: true},
	}

	createdQuotation, err := r.queries.CreateQuotation(ctx, params)
	if err != nil {
		return fmt.Errorf("failed to create quotation: %w", err)
	}

	// Update the quotation with generated data
	quotation.ID = createdQuotation.ID
	quotation.CreatedAt = createdQuotation.CreatedAt
	quotation.UpdatedAt = createdQuotation.UpdatedAt

	return nil
}

// GetByID gets a quotation by ID
func (r *quotationRepository) GetByID(ctx context.Context, id uuid.UUID) (*domain.Quotation, error) {
	quotationRow, err := r.queries.GetQuotationByID(ctx, id)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, fmt.Errorf("quotation not found")
		}
		return nil, fmt.Errorf("failed to get quotation: %w", err)
	}

	return sqlcQuotationRowToDomain(quotationRow), nil
}

// GetByCustomer gets quotations by customer with pagination
func (r *quotationRepository) GetByCustomer(ctx context.Context, customerID uuid.UUID, page, limit int) ([]*domain.Quotation, int, error) {
	offset := (page - 1) * limit

	params := query.GetQuotationsByCustomerParams{
		CustomerID: uuid.NullUUID{UUID: customerID, Valid: true},
		Limit:      int32(limit),
		Offset:     int32(offset),
	}

	quotations, err := r.queries.GetQuotationsByCustomer(ctx, params)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to get quotations by customer: %w", err)
	}

	// Get total count
	totalCount, err := r.queries.CountQuotationsByCustomer(ctx, uuid.NullUUID{UUID: customerID, Valid: true})
	if err != nil {
		return nil, 0, fmt.Errorf("failed to count quotations by customer: %w", err)
	}

	domainQuotations := make([]*domain.Quotation, len(quotations))
	for i, quotation := range quotations {
		domainQuotations[i] = sqlcQuotationCustomerRowToDomain(quotation)
	}

	return domainQuotations, int(totalCount), nil
}

// GetBySeller gets quotations by seller with pagination
func (r *quotationRepository) GetBySeller(ctx context.Context, sellerID uuid.UUID, page, limit int) ([]*domain.Quotation, int, error) {
	offset := (page - 1) * limit

	params := query.GetQuotationsBySellerParams{
		SellerID: uuid.NullUUID{UUID: sellerID, Valid: true},
		Limit:    int32(limit),
		Offset:   int32(offset),
	}

	quotations, err := r.queries.GetQuotationsBySeller(ctx, params)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to get quotations by seller: %w", err)
	}

	// Get total count
	totalCount, err := r.queries.CountQuotationsBySeller(ctx, uuid.NullUUID{UUID: sellerID, Valid: true})
	if err != nil {
		return nil, 0, fmt.Errorf("failed to count quotations by seller: %w", err)
	}

	domainQuotations := make([]*domain.Quotation, len(quotations))
	for i, quotation := range quotations {
		domainQuotations[i] = sqlcQuotationSellerRowToDomain(quotation)
	}

	return domainQuotations, int(totalCount), nil
}

// Update updates a quotation with partial updates
func (r *quotationRepository) Update(ctx context.Context, id uuid.UUID, updates map[string]any) error {
	// Get existing quotation first
	existing, err := r.queries.GetQuotationByID(ctx, id)
	if err != nil {
		return fmt.Errorf("failed to get existing quotation: %w", err)
	}

	// Prepare update parameters with existing values as defaults
	params := query.UpdateQuotationParams{
		ID:        id,
		Price:     existing.Price,
		Status:    existing.Status,
		UpdatedAt: time.Now(),
	}

	// Apply updates from map - only Price and Status can be updated based on the generated struct
	for key, value := range updates {
		switch key {
		case "price":
			if price, ok := value.(*float64); ok {
				if price != nil {
					params.Price = sql.NullString{String: fmt.Sprintf("%.2f", *price), Valid: true}
				} else {
					params.Price = sql.NullString{Valid: false}
				}
			}
		case "status":
			if status, ok := value.(string); ok {
				params.Status = sql.NullString{String: status, Valid: true}
			}
		}
	}

	err = r.queries.UpdateQuotation(ctx, params)
	if err != nil {
		return fmt.Errorf("failed to update quotation: %w", err)
	}

	return nil
}

// Delete deletes a quotation by ID
func (r *quotationRepository) Delete(ctx context.Context, id uuid.UUID) error {
	err := r.queries.DeleteQuotation(ctx, id)
	if err != nil {
		return fmt.Errorf("failed to delete quotation: %w", err)
	}

	return nil
}

// CreateComment creates a new quotation comment
func (r *quotationRepository) CreateComment(ctx context.Context, comment *domain.QuotationComment) error {
	params := query.CreateQuotationCommentParams{
		QuotationID: uuid.NullUUID{UUID: comment.QuotationID, Valid: true},
		UserID:      uuid.NullUUID{UUID: comment.UserID, Valid: true},
		Comment:     sql.NullString{String: comment.Comment, Valid: true},
	}

	createdComment, err := r.queries.CreateQuotationComment(ctx, params)
	if err != nil {
		return fmt.Errorf("failed to create quotation comment: %w", err)
	}

	// Update the comment with generated data
	comment.ID = createdComment.ID
	comment.CreatedAt = createdComment.CreatedAt

	return nil
}

// GetComments gets all comments for a quotation
func (r *quotationRepository) GetComments(ctx context.Context, quotationID uuid.UUID) ([]*domain.QuotationComment, error) {
	comments, err := r.queries.GetQuotationComments(ctx, uuid.NullUUID{UUID: quotationID, Valid: true})
	if err != nil {
		return nil, fmt.Errorf("failed to get quotation comments: %w", err)
	}

	domainComments := make([]*domain.QuotationComment, len(comments))
	for i, comment := range comments {
		domainComments[i] = sqlcQuotationCommentRowToDomain(comment)
	}

	return domainComments, nil
}

// Helper functions

// sqlcQuotationRowToDomain converts sqlc GetQuotationByIDRow to domain Quotation
func sqlcQuotationRowToDomain(row query.GetQuotationByIDRow) *domain.Quotation {
	quotation := &domain.Quotation{
		ID:        row.ID,
		Quantity:  int(row.Quantity),
		QuoType:   row.QuoType,
		CreatedAt: row.CreatedAt,
		UpdatedAt: row.UpdatedAt,
	}

	if row.ProductID.Valid {
		quotation.ProductID = &row.ProductID.UUID
	}
	if row.CustomerID.Valid {
		quotation.CustomerID = row.CustomerID.UUID
	}
	if row.SellerID.Valid {
		quotation.SellerID = row.SellerID.UUID
	}
	if row.Location.Valid {
		quotation.Location = &row.Location.String
	}
	if row.Price.Valid {
		price, _ := strconv.ParseFloat(row.Price.String, 64)
		quotation.Price = &price
	}
	if row.Status.Valid {
		quotation.Status = row.Status.String
	}
	if row.ProductName.Valid {
		quotation.ProductName = &row.ProductName.String
	}
	if row.CustomerName.Valid {
		quotation.CustomerName = &row.CustomerName.String
	}
	if row.SellerName.Valid {
		quotation.SellerName = &row.SellerName.String
	}
	if row.SellerBusiness.Valid {
		quotation.SellerBusiness = &row.SellerBusiness.String
	}

	return quotation
}

// sqlcQuotationCustomerRowToDomain converts sqlc GetQuotationsByCustomerRow to domain Quotation
func sqlcQuotationCustomerRowToDomain(row query.GetQuotationsByCustomerRow) *domain.Quotation {
	quotation := &domain.Quotation{
		ID:        row.ID,
		Quantity:  int(row.Quantity),
		QuoType:   row.QuoType,
		CreatedAt: row.CreatedAt,
		UpdatedAt: row.UpdatedAt,
	}

	if row.ProductID.Valid {
		quotation.ProductID = &row.ProductID.UUID
	}
	if row.CustomerID.Valid {
		quotation.CustomerID = row.CustomerID.UUID
	}
	if row.SellerID.Valid {
		quotation.SellerID = row.SellerID.UUID
	}
	if row.Location.Valid {
		quotation.Location = &row.Location.String
	}
	if row.Price.Valid {
		price, _ := strconv.ParseFloat(row.Price.String, 64)
		quotation.Price = &price
	}
	if row.Status.Valid {
		quotation.Status = row.Status.String
	}
	if row.ProductName.Valid {
		quotation.ProductName = &row.ProductName.String
	}
	// Note: GetQuotationsByCustomerRow doesn't have CustomerName field
	if row.SellerName.Valid {
		quotation.SellerName = &row.SellerName.String
	}
	if row.SellerBusiness.Valid {
		quotation.SellerBusiness = &row.SellerBusiness.String
	}

	return quotation
}

// sqlcQuotationSellerRowToDomain converts sqlc GetQuotationsBySellerRow to domain Quotation
func sqlcQuotationSellerRowToDomain(row query.GetQuotationsBySellerRow) *domain.Quotation {
	quotation := &domain.Quotation{
		ID:        row.ID,
		Quantity:  int(row.Quantity),
		QuoType:   row.QuoType,
		CreatedAt: row.CreatedAt,
		UpdatedAt: row.UpdatedAt,
	}

	if row.ProductID.Valid {
		quotation.ProductID = &row.ProductID.UUID
	}
	if row.CustomerID.Valid {
		quotation.CustomerID = row.CustomerID.UUID
	}
	if row.SellerID.Valid {
		quotation.SellerID = row.SellerID.UUID
	}
	if row.Location.Valid {
		quotation.Location = &row.Location.String
	}
	if row.Price.Valid {
		price, _ := strconv.ParseFloat(row.Price.String, 64)
		quotation.Price = &price
	}
	if row.Status.Valid {
		quotation.Status = row.Status.String
	}
	if row.ProductName.Valid {
		quotation.ProductName = &row.ProductName.String
	}
	if row.CustomerName.Valid {
		quotation.CustomerName = &row.CustomerName.String
	}
	// Note: GetQuotationsBySellerRow doesn't have SellerName or SellerBusiness fields

	return quotation
}

// sqlcQuotationCommentRowToDomain converts sqlc GetQuotationCommentsRow to domain QuotationComment
func sqlcQuotationCommentRowToDomain(row query.GetQuotationCommentsRow) *domain.QuotationComment {
	comment := &domain.QuotationComment{
		ID:        row.ID,
		CreatedAt: row.CreatedAt,
	}

	if row.QuotationID.Valid {
		comment.QuotationID = row.QuotationID.UUID
	}
	if row.UserID.Valid {
		comment.UserID = row.UserID.UUID
	}
	if row.Comment.Valid {
		comment.Comment = row.Comment.String
	}
	if row.UserName.Valid {
		comment.UserName = &row.UserName.String
	}

	return comment
}
