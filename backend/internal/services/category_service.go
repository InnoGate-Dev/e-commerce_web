package services

import (
	"context"
	"ecommce-backend/internal/domain"
	"ecommce-backend/internal/repository"
	"ecommce-backend/internal/utils"
	"fmt"
)

type CategorySevice struct {
	CategoryRepository repository.CategoryRepository
	JwtService         *utils.JWTService
}

func NewCategoryService(repo repository.CategoryRepository, jwtService *utils.JWTService) *CategorySevice {
	return &CategorySevice{
		CategoryRepository: repo,
		JwtService:         jwtService,
	}
}

func (s *CategorySevice) CreateCategory(ctx context.Context, category *domain.Category) error {
	if category.Name == "" {
		return fmt.Errorf("category name is required")
	}
	// Example: validate images length
	if len(category.Images) > 10 {
		return fmt.Errorf("maximum 10 images allowed per category")
	}

	return s.CategoryRepository.Create( ctx context.Context, category *domain.Category)
}

// GetAllCategories returns all categories
func (s *CategorySevice) GetAllCategories(ctx context.Context) ([]*domain.Category, error) {
	return s.CategoryRepository.GetAll(ctx context.Context)
}

// GetCategoryByID returns a category by ID
func (s *CategorySevice) GetCategoryByID(ctx context.Context, id uuid.UUID) (*domain.Category, error) {
	return s.CategoryRepository.GetByID(ctx context.Context, id uuid.UUID)
}

// UpdateCategory performs validation before updating
func (s *CategorySevice) UpdateCategory(ctx context.Context, id uuid.UUID, updates map[string]any) error {
	if name, ok := updates["name"]; ok {
		if nameStr, ok := name.(string); ok && len(nameStr) < 2 {
			return fmt.Errorf("name must be at least 2 characters")
		}
	}
	return s.CategoryRepository.Update(ctx context.Context, id uuid.UUID, updates map[string]any)
}

// DeleteCategory deletes a category
func (s *CategorySevice) DeleteCategory(ctx context.Context, id uuid.UUID) error {
	return s.CategoryRepository.Delete(ctx context.Context, id uuid.UUID)
}
