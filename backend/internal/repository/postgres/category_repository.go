package repository

import (
	"context"
	"database/sql"
	"ecommce-backend/internal/domain"
	query "ecommce-backend/internal/query/postgres"
	"errors"
	"fmt"

	"github.com/google/uuid"
	"github.com/lib/pq"
)

type categoryRepository struct {
	q *query.Queries
}

func NewCategoryRepository(q *query.Queries) *categoryRepository {
	return &categoryRepository{q: q}
}

func (r *categoryRepository) Create(ctx context.Context, category *domain.Category) error {
	var image sql.NullString
	if len(category.Images) > 0 {
		image = sql.NullString{String: category.Images[0], Valid: true}
	}

	created, err := r.q.CreateCategory(ctx, query.CreateCategoryParams{
		Name:  category.Name,
		Image: image,
	})
	if err != nil {
		return err
	}

	// Map query.Category to domain.Category
	category.ID = int(created.ID.ID()) // Convert UUID to int representation
	category.CreatedAt = created.CreatedAt
	category.UpdatedAt = created.UpdatedAt
	if created.Image.Valid {
		category.Images = pq.StringArray{created.Image.String}
	}
	return nil
}

func (r *categoryRepository) GetAll(ctx context.Context) ([]*domain.Category, error) {
	dbCategories, err := r.q.GetAllCategories(ctx)
	if err != nil {
		return nil, err
	}

	categories := make([]*domain.Category, 0, len(dbCategories))
	for _, c := range dbCategories {
		var images pq.StringArray
		if c.Image.Valid {
			images = pq.StringArray{c.Image.String}
		}
		categories = append(categories, &domain.Category{
			ID:        int(c.ID.ID()), // Convert UUID to int representation
			Name:      c.Name,
			Images:    images,
			CreatedAt: c.CreatedAt,
			UpdatedAt: c.UpdatedAt,
		})
	}
	return categories, nil
}

func (r *categoryRepository) Update(ctx context.Context, id uuid.UUID, updates map[string]any) error {
	// First get existing category
	current, err := r.q.GetCategoryByID(ctx, id)
	if err != nil {
		return err
	}

	// Prepare update parameters
	params := query.UpdateCategoryParams{
		ID:    id,
		Name:  current.Name, // Default to existing
		Image: current.Image,
	}

	// Apply updates from map
	for key, value := range updates {
		switch key {
		case "name":
			if name, ok := value.(string); ok {
				params.Name = name
			} else {
				return errors.New("invalid name type")
			}
		case "images":
			if images, ok := value.([]string); ok {
				if len(images) > 0 {
					params.Image = sql.NullString{String: images[0], Valid: true}
				} else {
					params.Image = sql.NullString{Valid: false}
				}
			} else {
				return errors.New("invalid images type")
			}
		default:
			return fmt.Errorf("unsupported field: %s", key)
		}
	}

	return r.q.UpdateCategory(ctx, params)
}

func (r *categoryRepository) Delete(ctx context.Context, id uuid.UUID) error {
	return r.q.DeleteCategory(ctx, id)
}
