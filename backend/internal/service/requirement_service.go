package service

import (
	"context"
	"ecommce-backend/internal/domain"
	"ecommce-backend/internal/repository"
	"time"

	"github.com/google/uuid"
)

// RequirementService handles requirement business logic
type RequirementService struct {
	requirementRepo repository.RequirementRepository
	userRepo        repository.UserRepository
}

func NewRequirementService(requirementRepo repository.RequirementRepository, userRepo repository.UserRepository) *RequirementService {
	return &RequirementService{
		requirementRepo: requirementRepo,
		userRepo:        userRepo,
	}
}

func (s *RequirementService) Create(ctx context.Context, requirement *domain.Requirement) error {
	if requirement.Name == "" || requirement.Description == nil {
		return ErrInvalidInput
	}

	// Validate customer exists
	_, err := s.userRepo.GetUser(ctx, requirement.CustomerID)
	if err != nil {
		return ErrUserNotFound
	}

	// Set timestamps and default status
	now := time.Now()
	requirement.CreatedAt = now
	requirement.UpdatedAt = now

	return s.requirementRepo.Create(ctx, requirement)
}

func (s *RequirementService) GetByID(ctx context.Context, id uuid.UUID) (*domain.Requirement, error) {
	requirement, err := s.requirementRepo.GetByID(ctx, id)
	if err != nil {
		return nil, ErrRequirementNotFound
	}
	return requirement, nil
}

func (s *RequirementService) GetAll(ctx context.Context, page, limit int) ([]*domain.Requirement, int, error) {
	if page < 1 {
		page = 1
	}
	if limit < 1 {
		limit = 10
	}

	return s.requirementRepo.GetAll(ctx, page, limit)
}

func (s *RequirementService) GetByCustomer(ctx context.Context, customerID uuid.UUID, page, limit int) ([]*domain.Requirement, int, error) {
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

	return s.requirementRepo.GetByCustomer(ctx, customerID, page, limit)
}

func (s *RequirementService) Update(ctx context.Context, id uuid.UUID, updates map[string]any) error {
	// Check if requirement exists
	_, err := s.requirementRepo.GetByID(ctx, id)
	if err != nil {
		return ErrRequirementNotFound
	}

	updates["updated_at"] = time.Now()

	return s.requirementRepo.Update(ctx, id, updates)
}

func (s *RequirementService) Delete(ctx context.Context, id uuid.UUID) error {
	// Check if requirement exists
	_, err := s.requirementRepo.GetByID(ctx, id)
	if err != nil {
		return ErrRequirementNotFound
	}

	return s.requirementRepo.Delete(ctx, id)
}

func (s *RequirementService) GetComments(ctx context.Context, requirementID uuid.UUID) ([]*domain.RequirementComment, error) {
	// Validate requirement exists
	_, err := s.requirementRepo.GetByID(ctx, requirementID)
	if err != nil {
		return nil, ErrRequirementNotFound
	}

	return s.requirementRepo.GetComments(ctx, requirementID)
}


func (s *RequirementService) CreateComment(ctx context.Context, comment *domain.RequirementComment) error {
	if comment.Comment == "" {
		return ErrInvalidInput
	}

	// Validate requirement exists
	_, err := s.requirementRepo.GetByID(ctx, comment.RequirementID)
	if err != nil {
		return ErrRequirementNotFound
	}

	// Validate user exists
	_, err = s.userRepo.GetUser(ctx, comment.UserID)
	if err != nil {
		return ErrUserNotFound
	}

	return s.requirementRepo.CreateComment(ctx, comment)
}

func (s *RequirementService) CreateCommentReply(ctx context.Context, reply *domain.RequirementCommentReply) error {
	if reply.ReplyText == "" {
		return ErrInvalidInput
	}

	// Note: No validation for comment existence as repository handles it

	// Validate user exists
	_, err := s.userRepo.GetUser(ctx, reply.UserID)
	if err != nil {
		return ErrUserNotFound
	}

	return s.requirementRepo.CreateCommentReply(ctx, reply)
}

func (s *RequirementService) GetCommentReplies(ctx context.Context, commentID uuid.UUID) ([]*domain.RequirementCommentReply, error) {
	return s.requirementRepo.GetCommentReplies(ctx, commentID)
}
