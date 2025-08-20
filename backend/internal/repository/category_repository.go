package repository

import (
	"context"
	"database/sql"
	"fmt"

	"ecommce-backend/internal/domain"
	query "ecommce-backend/internal/query/postgres"

	"github.com/google/uuid"
	"github.com/lib/pq"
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
	var image sql.NullString
	if len(category.Images) > 0 {
		image = sql.NullString{String: category.Images[0], Valid: true}
	}

	created, err := r.queries.CreateCategory(ctx, query.CreateCategoryParams{
		Name:  category.Name,
		Image: image,
	})
	if err != nil {
		return fmt.Errorf("failed to create category: %w", err)
	}

	// Update the category with generated data
	category.ID = int(created.ID.ClockSequence()) // Convert UUID to int representation
	category.CreatedAt = created.CreatedAt
	category.UpdatedAt = created.UpdatedAt
	if created.Image.Valid {
		category.Images = pq.StringArray{created.Image.String}
	}

	return nil
}

// GetAll gets all categories
func (r *categoryRepository) GetAll(ctx context.Context) ([]*domain.Category, error) {
	dbCategories, err := r.queries.GetAllCategories(ctx)
	if err != nil {
		return nil, fmt.Errorf("failed to get all categories: %w", err)
	}

	categories := make([]*domain.Category, len(dbCategories))
	for i, c := range dbCategories {
		var images pq.StringArray
		if c.Image.Valid {
			images = pq.StringArray{c.Image.String}
		}
		categories[i] = &domain.Category{
			ID:        int(c.ID.ClockSequence()), // Convert UUID to int representation
			Name:      c.Name,
			Images:    images,
			CreatedAt: c.CreatedAt,
			UpdatedAt: c.UpdatedAt,
		}
	}

	return categories, nil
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
		case "images":
			if images, ok := value.([]string); ok {
				if len(images) > 0 {
					params.Image = sql.NullString{String: images[0], Valid: true}
				} else {
					params.Image = sql.NullString{Valid: false}
				}
			} else if images, ok := value.(pq.StringArray); ok {
				if len(images) > 0 {
					params.Image = sql.NullString{String: images[0], Valid: true}
				} else {
					params.Image = sql.NullString{Valid: false}
				}
			} else {
				return fmt.Errorf("invalid images type")
			}
		default:
			return fmt.Errorf("unsupported field: %s", key)
		}
	}

	err = r.queries.UpdateCategory(ctx, params)
	if err != nil {
		return fmt.Errorf("failed to update category: %w", err)
	}

	return nil
}

// Delete deletes a category by ID
func (r *categoryRepository) Delete(ctx context.Context, id uuid.UUID) error {
	err := r.queries.DeleteCategory(ctx, id)
	if err != nil {
		return fmt.Errorf("failed to delete category: %w", err)
	}

	return nil
}

func (r *categoryRepository) GetByID(ctx context.Context, id uuid.UUID) (*domain.Category, error) {
	c, err := r.queries.GetCategoryByID(ctx, id)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, fmt.Errorf("category not found")
		}
		return nil, fmt.Errorf("failed to get category: %w", err)
	}

	return &domain.Category{
		// ID:        stting(c.ID,        // Keep UUID as UUID
		Name: c.Name,
		//Images:    c.Images, // Use images from DB record
		CreatedAt: c.CreatedAt,
		UpdatedAt: c.UpdatedAt,
	}, nil
}
