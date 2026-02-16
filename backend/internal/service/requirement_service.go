package service

import (
	"context"
	"ecommce-backend/internal/client"
	"ecommce-backend/internal/domain"
	"ecommce-backend/internal/rabbitmq"
	"ecommce-backend/internal/repository"
	"time"

	"github.com/google/uuid"
)

// RequirementService handles requirement business logic
type RequirementService struct {
	requirementRepo repository.RequirementRepository
	userRepo        repository.UserRepository
	searchClient    *client.SearchClient
	rabbitClient    *rabbitmq.Client
}

func NewRequirementService(requirementRepo repository.RequirementRepository, userRepo repository.UserRepository, searchClient *client.SearchClient, rabbitClient *rabbitmq.Client) *RequirementService {
	return &RequirementService{
		requirementRepo: requirementRepo,
		userRepo:        userRepo,
		searchClient:    searchClient,
		rabbitClient:    rabbitClient,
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

	if err := s.requirementRepo.Create(ctx, requirement); err != nil {
		return err
	}

	// Index requirement
	go func() {
		if err := s.searchClient.IndexRequirement(requirement); err != nil {
			// Log error
		}
	}()

	return nil
}

func (s *RequirementService) GetByID(ctx context.Context, id uuid.UUID) (*domain.Requirement, error) {
	requirement, err := s.requirementRepo.GetByID(ctx, id)
	if err != nil {
		return nil, ErrRequirementNotFound
	}
	return requirement, nil
}

func (s *RequirementService) GetAll(ctx context.Context, userID *uuid.UUID, page, limit int) ([]*domain.Requirement, int, error) {
	if page < 1 {
		page = 1
	}
	if limit < 1 {
		limit = 10
	}

	// Try to get recommendations
	if s.rabbitClient != nil {
		uidStr := ""
		if userID != nil {
			uidStr = userID.String()
		}

		// Get recommendation IDs
		recIDs, err := s.rabbitClient.GetRecommendations(uidStr, limit, "requirement")
		if err == nil && len(recIDs) > 0 {
			var ids []uuid.UUID
			for _, idStr := range recIDs {
				if id, err := uuid.Parse(idStr); err == nil {
					ids = append(ids, id)
				}
			}

			if len(ids) > 0 {
				reqs, err := s.requirementRepo.GetByIDs(ctx, ids)
				if err == nil {
					// Sort results based on the order of IDs from recommendation
					reqMap := make(map[uuid.UUID]*domain.Requirement)
					for _, r := range reqs {
						reqMap[r.ID] = r
					}

					var sortedReqs []*domain.Requirement
					for _, id := range ids {
						if r, ok := reqMap[id]; ok {
							sortedReqs = append(sortedReqs, r)
						}
					}

					// Get total count for pagination info
					_, total, _ := s.requirementRepo.GetAll(ctx, 1, 1)
					return sortedReqs, total, nil
				}
			}
		}
	}

	return s.requirementRepo.GetAll(ctx, page, limit)
}

func (s *RequirementService) Search(ctx context.Context, query string, limit int) ([]*domain.Requirement, int, error) {
	if limit < 1 {
		limit = 10
	}
	return s.requirementRepo.Search(ctx, query, limit, 0)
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

	if err := s.requirementRepo.Update(ctx, id, updates); err != nil {
		return err
	}

	// Index updated requirement
	go func() {
		if updatedReq, err := s.requirementRepo.GetByID(context.Background(), id); err == nil {
			if err := s.searchClient.IndexRequirement(updatedReq); err != nil {
				// Log error
			}
		}
	}()

	return nil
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

func (s *RequirementService) GetCommentReplyByID(ctx context.Context, replyID uuid.UUID) (*domain.RequirementCommentReply, error) {
	reply, err := s.requirementRepo.GetCommentReplyByID(ctx, replyID)
	if err != nil {
		return nil, ErrReplyNotFound
	}
	return reply, nil
}

func (s *RequirementService) UpdateCommentReply(ctx context.Context, replyID uuid.UUID, replyText string) error {
	if replyText == "" {
		return ErrInvalidInput
	}

	// Check if reply exists
	_, err := s.requirementRepo.GetCommentReplyByID(ctx, replyID)
	if err != nil {
		return ErrReplyNotFound
	}

	return s.requirementRepo.UpdateCommentReply(ctx, replyID, replyText)
}

func (s *RequirementService) DeleteCommentReply(ctx context.Context, replyID uuid.UUID) error {
	// Check if reply exists
	_, err := s.requirementRepo.GetCommentReplyByID(ctx, replyID)
	if err != nil {
		return ErrReplyNotFound
	}

	return s.requirementRepo.DeleteCommentReply(ctx, replyID)
}
