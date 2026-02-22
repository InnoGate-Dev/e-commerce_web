package service

import (
	"context"
	"ecommce-backend/internal/domain"
	"ecommce-backend/internal/repository"
	"fmt"
	"time"

	"github.com/google/uuid"
)

// QuotationService handles quotation business logic
type QuotationService struct {
	quotationRepo     repository.QuotationRepository
	quotationItemRepo repository.QuotationItemRepository
	productRepo       repository.ProductRepository
	userRepo          repository.UserRepository
}

func NewQuotationService(quotationRepo repository.QuotationRepository, quotationItemRepo repository.QuotationItemRepository, productRepo repository.ProductRepository, userRepo repository.UserRepository) *QuotationService {
	return &QuotationService{
		quotationRepo:     quotationRepo,
		quotationItemRepo: quotationItemRepo,
		productRepo:       productRepo,
		userRepo:          userRepo,
	}
}

func (s *QuotationService) Create(ctx context.Context, quotation *domain.Quotation, items []domain.CreateQuotationItemRequest) error {
	// Validate customer exists
	_, err := s.userRepo.GetUser(ctx, quotation.CustomerID)
	if err != nil {
		fmt.Printf("Create Quotation Error: Customer not found. CustomerID: %s, Error: %v\n", quotation.CustomerID, err)
		return ErrUserNotFound
	}

	// Validate seller exists
	_, err = s.userRepo.GetUser(ctx, quotation.SellerID)
	if err != nil {
		fmt.Printf("Create Quotation Error: Seller not found. SellerID: %s, Error: %v\n", quotation.SellerID, err)
		return ErrUserNotFound
	}

	// Set timestamps and default status
	now := time.Now()
	quotation.CreatedAt = now
	quotation.UpdatedAt = now
	if quotation.Status == "" {
		quotation.Status = "pending"
	}

	if err := s.quotationRepo.Create(ctx, quotation); err != nil {
		return err
	}

	// Create items
	var quotationItems []*domain.QuotationItem
	for _, itemReq := range items {
		// Validate product exists and check ownership
		fmt.Printf("Validating product ID: %s for quotation\n", itemReq.ProductID) // Debug log
		product, err := s.productRepo.GetByID(ctx, itemReq.ProductID)
		if err != nil {
			fmt.Printf("Product validation failed: %v\n", err) // Debug log
			return ErrProductNotFound
		}

		// Prevent self-quotation (customer cannot quote their own product)
		if product.SellerID == quotation.CustomerID {
			return ErrSelfQuotation
		}

		quotationItem := &domain.QuotationItem{
			QuotationID:    quotation.ID,
			ProductID:      itemReq.ProductID,
			Quantity:       itemReq.Quantity,
			RequestedPrice: itemReq.RequestedPrice,
			PriceType:      itemReq.PriceType,
			CreatedAt:      now,
			UpdatedAt:      now,
		}
		quotationItems = append(quotationItems, quotationItem)
	}

	return s.quotationItemRepo.CreateBatch(ctx, quotationItems)
}

func (s *QuotationService) GetByID(ctx context.Context, id uuid.UUID) (*domain.Quotation, error) {
	quotation, err := s.quotationRepo.GetByID(ctx, id)
	if err != nil {
		return nil, ErrQuotationNotFound
	}
	return quotation, nil
}

func (s *QuotationService) GetByCustomer(ctx context.Context, customerID uuid.UUID, page, limit int) ([]*domain.Quotation, int, error) {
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

	return s.quotationRepo.GetByCustomer(ctx, customerID, page, limit)
}

func (s *QuotationService) GetBySeller(ctx context.Context, sellerID uuid.UUID, page, limit int) ([]*domain.Quotation, int, error) {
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

	return s.quotationRepo.GetBySeller(ctx, sellerID, page, limit)
}

func (s *QuotationService) Update(ctx context.Context, id uuid.UUID, updates map[string]any) error {
	// Check if quotation exists
	_, err := s.quotationRepo.GetByID(ctx, id)
	if err != nil {
		return ErrQuotationNotFound
	}

	updates["updated_at"] = time.Now()

	return s.quotationRepo.Update(ctx, id, updates)
}

func (s *QuotationService) Delete(ctx context.Context, id uuid.UUID) error {
	// Check if quotation exists
	_, err := s.quotationRepo.GetByID(ctx, id)
	if err != nil {
		return ErrQuotationNotFound
	}

	return s.quotationRepo.Delete(ctx, id)
}

func (s *QuotationService) CreateComment(ctx context.Context, comment *domain.QuotationComment) error {
	if comment.Comment == "" {
		return ErrInvalidInput
	}

	// Validate quotation exists
	_, err := s.quotationRepo.GetByID(ctx, comment.QuotationID)
	if err != nil {
		return ErrQuotationNotFound
	}

	// Validate user exists
	_, err = s.userRepo.GetUser(ctx, comment.UserID)
	if err != nil {
		return ErrUserNotFound
	}

	// Set timestamp
	comment.CreatedAt = time.Now()

	return s.quotationRepo.CreateComment(ctx, comment)
}

func (s *QuotationService) GetComments(ctx context.Context, quotationID uuid.UUID) ([]*domain.QuotationComment, error) {
	// Validate quotation exists
	_, err := s.quotationRepo.GetByID(ctx, quotationID)
	if err != nil {
		return nil, ErrQuotationNotFound
	}

	return s.quotationRepo.GetComments(ctx, quotationID)
}

func (s *QuotationService) UpdateItem(ctx context.Context, quotationID uuid.UUID, itemID uuid.UUID, updates map[string]any) error {
	// Verify quotation exists
	_, err := s.quotationRepo.GetByID(ctx, quotationID)
	if err != nil {
		return ErrQuotationNotFound
	}

	// Verify item exists and belongs to quotation
	item, err := s.quotationItemRepo.GetByID(ctx, itemID)
	if err != nil {
		return fmt.Errorf("item not found")
	}
	if item.QuotationID != quotationID {
		return fmt.Errorf("item does not belong to this quotation")
	}

	return s.quotationItemRepo.Update(ctx, itemID, updates)
}

func (s *QuotationService) CreateCommentReply(ctx context.Context, reply *domain.QuotationCommentReply) error {
	if reply.ReplyText == "" {
		return ErrInvalidInput
	}

	// Validate user exists
	_, err := s.userRepo.GetUser(ctx, reply.UserID)
	if err != nil {
		return ErrUserNotFound
	}

	reply.CreatedAt = time.Now()
	reply.UpdatedAt = time.Now()

	return s.quotationRepo.CreateCommentReply(ctx, reply)
}

func (s *QuotationService) GetCommentReplies(ctx context.Context, commentID uuid.UUID) ([]*domain.QuotationCommentReply, error) {
	return s.quotationRepo.GetCommentReplies(ctx, commentID)
}

func (s *QuotationService) GetItems(ctx context.Context, quotationID uuid.UUID) ([]*domain.QuotationItem, error) {
	// Verify quotation exists
	_, err := s.quotationRepo.GetByID(ctx, quotationID)
	if err != nil {
		return nil, ErrQuotationNotFound
	}

	return s.quotationItemRepo.GetByQuotation(ctx, quotationID)
}
