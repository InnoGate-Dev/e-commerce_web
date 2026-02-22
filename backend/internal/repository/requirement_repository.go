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

type requirementRepository struct {
	db      *sql.DB
	queries *query.Queries
}

// NewRequirementRepository creates a new PostgreSQL requirement repository
func NewRequirementRepository(db *sql.DB) RequirementRepository {
	return &requirementRepository{
		db:      db,
		queries: query.New(db),
	}
}

// Create creates a new requirement in the database
func (r *requirementRepository) Create(ctx context.Context, requirement *domain.Requirement) error {
	var quantity sql.NullInt32
	if requirement.Quantity != nil {
		quantity = sql.NullInt32{Int32: int32(*requirement.Quantity), Valid: true}
	}

	params := query.CreateRequirementParams{
		CustomerID:  uuid.NullUUID{UUID: requirement.CustomerID, Valid: true},
		Name:        requirement.Name,
		Description: stringPtrToNullString(requirement.Description),
		Quantity:    quantity,
		CreatedAt:   requirement.CreatedAt,
		UpdatedAt:   requirement.UpdatedAt,
	}

	createdRequirement, err := r.queries.CreateRequirement(ctx, params)
	if err != nil {
		return fmt.Errorf("failed to create requirement: %w", err)
	}

	// Update the requirement with generated data
	requirement.ID = createdRequirement.ID
	requirement.CreatedAt = createdRequirement.CreatedAt
	requirement.UpdatedAt = createdRequirement.UpdatedAt

	return nil
}

// GetByID gets a requirement by ID
func (r *requirementRepository) GetByID(ctx context.Context, id uuid.UUID) (*domain.Requirement, error) {
	requirementRow, err := r.queries.GetRequirementByID(ctx, id)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, fmt.Errorf("requirement not found")
		}
		return nil, fmt.Errorf("failed to get requirement: %w", err)
	}

	return sqlcRequirementRowToDomain(requirementRow), nil
}

// GetAll gets all requirements with pagination
func (r *requirementRepository) GetAll(ctx context.Context, page, limit int) ([]*domain.Requirement, int, error) {
	offset := (page - 1) * limit

	params := query.GetAllRequirementsParams{
		Limit:  int32(limit),
		Offset: int32(offset),
	}

	requirements, err := r.queries.GetAllRequirements(ctx, params)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to get all requirements: %w", err)
	}

	// Get total count
	totalCount, err := r.queries.CountAllRequirements(ctx)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to count requirements: %w", err)
	}

	domainRequirements := make([]*domain.Requirement, len(requirements))
	for i, requirement := range requirements {
		domainRequirements[i] = sqlcRequirementAllRowToDomain(requirement)
	}

	return domainRequirements, int(totalCount), nil
}

// Search searches for requirements
func (r *requirementRepository) Search(ctx context.Context, queryStr string, limit, offset int) ([]*domain.Requirement, int, error) {
	params := query.SearchRequirementsParams{
		Column1: queryStr,
		Limit:   int32(limit),
		Offset:  int32(offset),
	}

	requirements, err := r.queries.SearchRequirements(ctx, params)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to search requirements: %w", err)
	}

	// Get total count
	totalCount, err := r.queries.CountSearchRequirements(ctx, queryStr)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to count search requirements: %w", err)
	}

	domainRequirements := make([]*domain.Requirement, len(requirements))
	for i, req := range requirements {
		domainRequirements[i] = &domain.Requirement{
			ID:        req.ID,
			Name:      req.Name,
			CreatedAt: req.CreatedAt,
			UpdatedAt: req.UpdatedAt,
		}
		if req.CustomerID.Valid {
			domainRequirements[i].CustomerID = req.CustomerID.UUID
		}
		if req.Description.Valid {
			val := req.Description.String
			domainRequirements[i].Description = &val
		}
		if req.Quantity.Valid {
			val := int(req.Quantity.Int32)
			domainRequirements[i].Quantity = &val
		}
		if req.CustomerName.Valid {
			val := req.CustomerName.String
			domainRequirements[i].CustomerName = &val
		}
	}

	return domainRequirements, int(totalCount), nil
}

// GetByCustomer gets requirements by customer with pagination
func (r *requirementRepository) GetByCustomer(ctx context.Context, customerID uuid.UUID, page, limit int) ([]*domain.Requirement, int, error) {
	offset := (page - 1) * limit

	params := query.GetRequirementsByCustomerParams{
		CustomerID: uuid.NullUUID{UUID: customerID, Valid: true},
		Limit:      int32(limit),
		Offset:     int32(offset),
	}

	requirements, err := r.queries.GetRequirementsByCustomer(ctx, params)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to get requirements by customer: %w", err)
	}

	// Get total count
	totalCount, err := r.queries.CountRequirementsByCustomer(ctx, uuid.NullUUID{UUID: customerID, Valid: true})
	if err != nil {
		return nil, 0, fmt.Errorf("failed to count requirements by customer: %w", err)
	}

	domainRequirements := make([]*domain.Requirement, len(requirements))
	for i, requirement := range requirements {
		domainRequirements[i] = sqlcRequirementCustomerRowToDomain(requirement)
	}

	return domainRequirements, int(totalCount), nil
}

// GetByIDs gets requirements by a list of IDs
func (r *requirementRepository) GetByIDs(ctx context.Context, ids []uuid.UUID) ([]*domain.Requirement, error) {
	if len(ids) == 0 {
		return []*domain.Requirement{}, nil
	}

	params := make([]uuid.UUID, len(ids))
	copy(params, ids)

	requirements, err := r.queries.GetRequirementsByIDs(ctx, params)
	if err != nil {
		return nil, fmt.Errorf("failed to get requirements by IDs: %w", err)
	}

	domainRequirements := make([]*domain.Requirement, len(requirements))
	for i, requirement := range requirements {
		domainRequirements[i] = sqlcRequirementIDsRowToDomain(requirement)
	}

	return domainRequirements, nil
}

// Update updates a requirement with partial updates
func (r *requirementRepository) Update(ctx context.Context, id uuid.UUID, updates map[string]any) error {
	// Get existing requirement first
	existing, err := r.queries.GetRequirementByID(ctx, id)
	if err != nil {
		return fmt.Errorf("failed to get existing requirement: %w", err)
	}

	// Prepare update parameters with existing values as defaults
	params := query.UpdateRequirementParams{
		ID:          id,
		Name:        existing.Name,
		Description: existing.Description,
		Quantity:    existing.Quantity,
		UpdatedAt:   time.Now(),
	}

	// Apply updates from map
	for key, value := range updates {
		fmt.Printf("DEBUG Repo: Processing key=%s, value=%v, type=%T\n", key, value, value)
		switch key {
		case "name":
			if name, ok := value.(string); ok {
				params.Name = name
				fmt.Printf("DEBUG Repo: Updated name to %s\n", name)
			}
		case "description":
			if description, ok := value.(*string); ok {
				params.Description = stringPtrToNullString(description)
				fmt.Printf("DEBUG Repo: Updated description to %v (NullString: %+v)\n", description, params.Description)
			} else {
				fmt.Printf("DEBUG Repo: Failed to assert description as *string\n")
			}
		case "quantity":
			if quantity, ok := value.(*int); ok {
				if quantity != nil {
					params.Quantity = sql.NullInt32{Int32: int32(*quantity), Valid: true}
					fmt.Printf("DEBUG Repo: Updated quantity to %d\n", *quantity)
				} else {
					params.Quantity = sql.NullInt32{Valid: false}
					fmt.Printf("DEBUG Repo: Set quantity to NULL\n")
				}
			} else {
				fmt.Printf("DEBUG Repo: Failed to assert quantity as *int\n")
			}
		}
	}

	err = r.queries.UpdateRequirement(ctx, params)
	if err != nil {
		return fmt.Errorf("failed to update requirement: %w", err)
	}

	return nil
}


// Delete deletes a requirement by ID
func (r *requirementRepository) Delete(ctx context.Context, id uuid.UUID) error {
	err := r.queries.DeleteRequirement(ctx, id)
	if err != nil {
		return fmt.Errorf("failed to delete requirement: %w", err)
	}

	return nil
}

// CreateComment adds a comment to a requirement
func (r *requirementRepository) CreateComment(ctx context.Context, comment *domain.RequirementComment) error {
	params := query.CreateRequirementCommentParams{
		RequirementID: uuid.NullUUID{UUID: comment.RequirementID, Valid: true},
		UserID:        uuid.NullUUID{UUID: comment.UserID, Valid: true},
		Comment:       comment.Comment,
		CreatedAt:     time.Now(),
	}

	createdComment, err := r.queries.CreateRequirementComment(ctx, params)
	if err != nil {
		return fmt.Errorf("failed to create requirement comment: %w", err)
	}

	comment.ID = createdComment.ID
	comment.CreatedAt = createdComment.CreatedAt

	return nil
}

// GetComments gets all comments for a requirement
func (r *requirementRepository) GetComments(ctx context.Context, requirementID uuid.UUID) ([]*domain.RequirementComment, error) {
	comments, err := r.queries.GetRequirementComments(ctx, uuid.NullUUID{UUID: requirementID, Valid: true})
	if err != nil {
		return nil, fmt.Errorf("failed to get requirement comments: %w", err)
	}

	domainComments := make([]*domain.RequirementComment, len(comments))
	for i, c := range comments {
		domainComments[i] = &domain.RequirementComment{
			ID:            c.ID,
			RequirementID: requirementID,
			UserID:        c.UserID.UUID,
			Comment:       c.Comment,
			CreatedAt:     c.CreatedAt,
			UserName:      &c.UserName.String,
			UserImage:     &c.UserImage.String,
		}
	}

	return domainComments, nil
}

// Helper functions

// sqlcRequirementRowToDomain converts sqlc GetRequirementByIDRow to domain Requirement
func sqlcRequirementRowToDomain(row query.GetRequirementByIDRow) *domain.Requirement {
	requirement := &domain.Requirement{
		ID:        row.ID,
		Name:      row.Name,
		CreatedAt: row.CreatedAt,
		UpdatedAt: row.UpdatedAt,
	}

	if row.CustomerID.Valid {
		requirement.CustomerID = row.CustomerID.UUID
	}
	if row.Description.Valid {
		requirement.Description = &row.Description.String
	}
	if row.Quantity.Valid {
		quantity := int(row.Quantity.Int32)
		requirement.Quantity = &quantity
	}
	if row.CustomerName.Valid {
		requirement.CustomerName = &row.CustomerName.String
	}

	return requirement
}

// sqlcRequirementAllRowToDomain converts sqlc GetAllRequirementsRow to domain Requirement
func sqlcRequirementAllRowToDomain(row query.GetAllRequirementsRow) *domain.Requirement {
	requirement := &domain.Requirement{
		ID:        row.ID,
		Name:      row.Name,
		CreatedAt: row.CreatedAt,
		UpdatedAt: row.UpdatedAt,
	}

	if row.CustomerID.Valid {
		requirement.CustomerID = row.CustomerID.UUID
	}
	if row.Description.Valid {
		requirement.Description = &row.Description.String
	}
	if row.Quantity.Valid {
		quantity := int(row.Quantity.Int32)
		requirement.Quantity = &quantity
	}
	if row.CustomerName.Valid {
		requirement.CustomerName = &row.CustomerName.String
	}

	return requirement
}

// sqlcRequirementCustomerRowToDomain converts sqlc GetRequirementsByCustomerRow to domain Requirement
func sqlcRequirementCustomerRowToDomain(row query.GetRequirementsByCustomerRow) *domain.Requirement {
	requirement := &domain.Requirement{
		ID:        row.ID,
		Name:      row.Name,
		CreatedAt: row.CreatedAt,
		UpdatedAt: row.UpdatedAt,
	}

	if row.CustomerID.Valid {
		requirement.CustomerID = row.CustomerID.UUID
	}
	if row.Description.Valid {
		requirement.Description = &row.Description.String
	}
	if row.Quantity.Valid {
		quantity := int(row.Quantity.Int32)
		requirement.Quantity = &quantity
	}
	if row.CustomerName.Valid {
		requirement.CustomerName = &row.CustomerName.String
	}

	return requirement
}

// CreateCommentReply adds a reply to a requirement comment
func (r *requirementRepository) CreateCommentReply(ctx context.Context, reply *domain.RequirementCommentReply) error {
	params := query.CreateRequirementCommentReplyParams{
		CommentID: uuid.NullUUID{UUID: reply.CommentID, Valid: true},
		UserID:    uuid.NullUUID{UUID: reply.UserID, Valid: true},
		ReplyText: reply.ReplyText,
		CreatedAt: time.Now(),
	}

	createdReply, err := r.queries.CreateRequirementCommentReply(ctx, params)
	if err != nil {
		return fmt.Errorf("failed to create requirement comment reply: %w", err)
	}

	reply.ID = createdReply.ID
	reply.CreatedAt = createdReply.CreatedAt

	return nil
}

// GetCommentReplies gets all replies for a requirement comment
func (r *requirementRepository) GetCommentReplies(ctx context.Context, commentID uuid.UUID) ([]*domain.RequirementCommentReply, error) {
	replies, err := r.queries.GetRequirementCommentReplies(ctx, uuid.NullUUID{UUID: commentID, Valid: true})
	if err != nil {
		return nil, fmt.Errorf("failed to get requirement comment replies: %w", err)
	}

	domainReplies := make([]*domain.RequirementCommentReply, len(replies))
	for i, r := range replies {
		domainReplies[i] = &domain.RequirementCommentReply{
			ID:        r.ID,
			CommentID: commentID,
			UserID:    r.UserID.UUID,
			ReplyText: r.ReplyText,
			CreatedAt: r.CreatedAt,
			UserName:  &r.UserName.String,
			UserImage: &r.UserImage.String,
		}
	}

	return domainReplies, nil
}

// GetCommentReplyByID gets a specific requirement comment reply by ID
func (r *requirementRepository) GetCommentReplyByID(ctx context.Context, replyID uuid.UUID) (*domain.RequirementCommentReply, error) {
	reply, err := r.queries.GetRequirementCommentReplyByID(ctx, replyID)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, fmt.Errorf("reply not found")
		}
		return nil, fmt.Errorf("failed to get requirement comment reply: %w", err)
	}

	return &domain.RequirementCommentReply{
		ID:        reply.ID,
		CommentID: reply.CommentID.UUID,
		UserID:    reply.UserID.UUID,
		ReplyText: reply.ReplyText,
		CreatedAt: reply.CreatedAt,
		UpdatedAt: reply.UpdatedAt,
		UserName:  &reply.UserName.String,
		UserImage: &reply.UserImage.String,
	}, nil
}

// UpdateCommentReply updates a requirement comment reply
func (r *requirementRepository) UpdateCommentReply(ctx context.Context, replyID uuid.UUID, replyText string) error {
	params := query.UpdateRequirementCommentReplyParams{
		ID:        replyID,
		ReplyText: replyText,
		UpdatedAt: time.Now(),
	}

	err := r.queries.UpdateRequirementCommentReply(ctx, params)
	if err != nil {
		return fmt.Errorf("failed to update requirement comment reply: %w", err)
	}

	return nil
}

// DeleteCommentReply deletes a requirement comment reply
func (r *requirementRepository) DeleteCommentReply(ctx context.Context, replyID uuid.UUID) error {
	err := r.queries.DeleteRequirementCommentReply(ctx, replyID)
	if err != nil {
		return fmt.Errorf("failed to delete requirement comment reply: %w", err)
	}

	return nil
}

// sqlcRequirementIDsRowToDomain converts sqlc GetRequirementsByIDsRow to domain Requirement
func sqlcRequirementIDsRowToDomain(row query.GetRequirementsByIDsRow) *domain.Requirement {
	requirement := &domain.Requirement{
		ID:        row.ID,
		Name:      row.Name,
		CreatedAt: row.CreatedAt,
		UpdatedAt: row.UpdatedAt,
	}

	if row.CustomerID.Valid {
		requirement.CustomerID = row.CustomerID.UUID
	}
	if row.Description.Valid {
		requirement.Description = &row.Description.String
	}
	if row.Quantity.Valid {
		quantity := int(row.Quantity.Int32)
		requirement.Quantity = &quantity
	}
	if row.CustomerName.Valid {
		requirement.CustomerName = &row.CustomerName.String
	}

	return requirement
}
