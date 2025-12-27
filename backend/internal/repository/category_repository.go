package repository

import (
	"context"
	"database/sql"
	"fmt"

	"ecommce-backend/internal/domain"
	query "ecommce-backend/internal/query/postgres"

	"github.com/google/uuid"
)

type categoryRepository struct {
	db      *sql.DB
	queries *query.Queries
}

// NewCategoryRepository creates a new PostgreSQL category repository
func NewCategoryRepository(db *sql.DB) CategoryRepository {
	return &categoryRepository{
		db:      db,
		queries: query.New(db),
	}
}

// Create creates a new category in the database
func (r *categoryRepository) Create(ctx context.Context, category *domain.Category) error {
	// Convert parent_id and created_by to NullUUID
	var parentID uuid.NullUUID
	if category.ParentID != nil {
		parentID = uuid.NullUUID{UUID: *category.ParentID, Valid: true}
	}

	var createdBy uuid.NullUUID
	if category.CreatedBy != nil {
		createdBy = uuid.NullUUID{UUID: *category.CreatedBy, Valid: true}
	}

	created, err := r.queries.CreateCategory(ctx, query.CreateCategoryParams{
		Name:          category.Name,
		Image:         sql.NullString{}, // Keep empty for backward compatibility
		ParentID:      parentID,
		IsDefault:     category.IsDefault,
		CreatedBy:     createdBy,
		CategoryLevel: category.CategoryLevel,
	})
	if err != nil {
		return fmt.Errorf("failed to create category: %w", err)
	}

	// Update the category with generated data
	category.ID = created.ID // Use the actual UUID ID
	category.CreatedAt = created.CreatedAt
	category.UpdatedAt = created.UpdatedAt
	if created.ParentID.Valid {
		category.ParentID = &created.ParentID.UUID
	}
	if created.CreatedBy.Valid {
		category.CreatedBy = &created.CreatedBy.UUID
	}

	return nil
}

// GetAll gets all categories accessible to the user (defaults + user's custom)
func (r *categoryRepository) GetAll(ctx context.Context, userID uuid.UUID) ([]*domain.Category, error) {
	dbCategories, err := r.queries.GetAllCategories(ctx, uuid.NullUUID{UUID: userID, Valid: true})
	if err != nil {
		return nil, fmt.Errorf("failed to get all categories: %w", err)
	}

	return r.convertToCategories(dbCategories), nil
}

// GetMainCategories gets main categories with optional filtering
func (r *categoryRepository) GetMainCategories(ctx context.Context, isDefault *bool, createdBy *uuid.UUID) ([]*domain.Category, error) {
	var isDefaultVal bool
	var createdByVal uuid.UUID
	
	if isDefault != nil {
		isDefaultVal = *isDefault
	}
	if createdBy != nil {
		createdByVal = *createdBy
	}

	dbCategories, err := r.queries.GetMainCategories(ctx, query.GetMainCategoriesParams{
		Column1: isDefaultVal,
		Column2: createdByVal,
	})
	if err != nil {
		return nil, fmt.Errorf("failed to get main categories: %w", err)
	}

	return r.convertToCategories(dbCategories), nil
}

// GetSubCategories gets sub-categories for a parent category (filtered by user)
func (r *categoryRepository) GetSubCategories(ctx context.Context, parentID uuid.UUID, userID uuid.UUID) ([]*domain.Category, error) {
	dbCategories, err := r.queries.GetSubCategories(ctx, query.GetSubCategoriesParams{
		ParentID:  uuid.NullUUID{UUID: parentID, Valid: true},
		CreatedBy: uuid.NullUUID{UUID: userID, Valid: true},
	})
	if err != nil {
		return nil, fmt.Errorf("failed to get sub-categories: %w", err)
	}

	return r.convertToCategories(dbCategories), nil
}

// Update updates a category with partial updates
func (r *categoryRepository) Update(ctx context.Context, id uuid.UUID, updates map[string]any) error {
	// First get existing category
	current, err := r.queries.GetCategoryByID(ctx, id)
	if err != nil {
		if err == sql.ErrNoRows {
			return fmt.Errorf("category not found")
		}
		return fmt.Errorf("failed to get existing category: %w", err)
	}

	// Prepare update parameters with existing values as defaults
	params := query.UpdateCategoryParams{
		ID:    id,
		Name:  current.Name,
		Image: current.Image,
	}

	// Apply updates from map
	for key, value := range updates {
		switch key {
		case "name":
			if name, ok := value.(string); ok {
				params.Name = name
			} else {
				return fmt.Errorf("invalid name type")
			}
		default:
			// Ignore unsupported fields (like images)
			continue
		}
	}

	err = r.queries.UpdateCategory(ctx, params)
	if err != nil {
		return fmt.Errorf("failed to update category: %w", err)
	}

	return nil
}

// Delete deletes a category by ID (cascades to sub-categories)
func (r *categoryRepository) Delete(ctx context.Context, id uuid.UUID) error {
	err := r.queries.DeleteCategory(ctx, id)
	if err != nil {
		return fmt.Errorf("failed to delete category: %w", err)
	}

	return nil
}

// GetByID gets a category by ID
func (r *categoryRepository) GetByID(ctx context.Context, id uuid.UUID) (*domain.Category, error) {
	c, err := r.queries.GetCategoryByID(ctx, id)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, fmt.Errorf("category not found")
		}
		return nil, fmt.Errorf("failed to get category: %w", err)
	}

	return r.convertToCategory(c), nil
}

// GetByIDAndCreator gets a category by ID and creator (for permission checking)
func (r *categoryRepository) GetByIDAndCreator(ctx context.Context, id uuid.UUID, createdBy uuid.UUID) (*domain.Category, error) {
	c, err := r.queries.GetCategoryWithCreator(ctx, query.GetCategoryWithCreatorParams{
		ID:        id,
		CreatedBy: uuid.NullUUID{UUID: createdBy, Valid: true},
	})
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, fmt.Errorf("category not found or access denied")
		}
		return nil, fmt.Errorf("failed to get category: %w", err)
	}

	return r.convertToCategory(c), nil
}

// Helper methods

func (r *categoryRepository) convertToCategory(c query.Category) *domain.Category {
	category := &domain.Category{
		ID:            c.ID, // Use the actual UUID ID
		Name:          c.Name,
		IsDefault:     c.IsDefault,
		CategoryLevel: c.CategoryLevel,
		CreatedAt:     c.CreatedAt,
		UpdatedAt:     c.UpdatedAt,
	}

	if c.ParentID.Valid {
		category.ParentID = &c.ParentID.UUID
	}
	if c.CreatedBy.Valid {
		category.CreatedBy = &c.CreatedBy.UUID
	}

	return category
}

func (r *categoryRepository) convertToCategories(dbCategories []query.Category) []*domain.Category {
	categories := make([]*domain.Category, len(dbCategories))
	for i, c := range dbCategories {
		categories[i] = r.convertToCategory(c)
	}
	return categories
}

// GetDefaultCategories gets only default categories (visible to all users)
func (r *categoryRepository) GetDefaultCategories(ctx context.Context) ([]*domain.Category, error) {
	dbCategories, err := r.queries.GetDefaultCategories(ctx)
	if err != nil {
		return nil, fmt.Errorf("failed to get default categories: %w", err)
	}
	return r.convertToCategories(dbCategories), nil
}

// GetUserCustomCategories gets only user's custom categories
func (r *categoryRepository) GetUserCustomCategories(ctx context.Context, userID uuid.UUID) ([]*domain.Category, error) {
	dbCategories, err := r.queries.GetUserCustomCategories(ctx, uuid.NullUUID{UUID: userID, Valid: true})
	if err != nil {
		return nil, fmt.Errorf("failed to get user custom categories: %w", err)
	}
	return r.convertToCategories(dbCategories), nil
}
