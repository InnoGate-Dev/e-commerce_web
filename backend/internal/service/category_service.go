package service

import (
	"context"
	"errors"
	"time"

	"ecommce-backend/internal/domain"
	"ecommce-backend/internal/repository"

	"github.com/google/uuid"
)

// CategoryService handles category business logic
type CategoryService struct {
	categoryRepo repository.CategoryRepository
}

func NewCategoryService(categoryRepo repository.CategoryRepository) *CategoryService {
	return &CategoryService{
		categoryRepo: categoryRepo,
	}
}

// Create creates a new category with permission checks
func (s *CategoryService) Create(ctx context.Context, category *domain.Category, userID uuid.UUID, isAdmin bool) error {
	if category.Name == "" {
		return ErrInvalidInput
	}

	// Validate category level
	if category.CategoryLevel != "main" && category.CategoryLevel != "sub" {
		return errors.New("category_level must be 'main' or 'sub'")
	}

	// Validate parent-child relationship
	if category.CategoryLevel == "sub" && category.ParentID == nil {
		return errors.New("sub-category must have a parent_id")
	}
	if category.CategoryLevel == "main" && category.ParentID != nil {
		return errors.New("main category cannot have a parent_id")
	}

	// Permission check: only admins can create default categories
	if category.IsDefault && !isAdmin {
		return errors.New("only admins can create default categories")
	}

	// Set creator for custom categories
	if !category.IsDefault {
		category.CreatedBy = &userID
	} else {
		category.CreatedBy = nil // Default categories have no creator
	}

	// If sub-category, verify parent exists
	if category.ParentID != nil {
		parent, err := s.categoryRepo.GetByID(ctx, *category.ParentID)
		if err != nil {
			return errors.New("parent category not found")
		}
		if parent.CategoryLevel != "main" {
			return errors.New("parent must be a main category")
		}
	}

	// Set timestamps
	now := time.Now()
	category.CreatedAt = now
	category.UpdatedAt = now

	return s.categoryRepo.Create(ctx, category)
}

// GetAll gets all categories
func (s *CategoryService) GetAll(ctx context.Context, userID uuid.UUID) ([]*domain.Category, error) {
	return s.categoryRepo.GetAll(ctx, userID)
}

// GetMainCategories gets main categories with optional filtering
func (s *CategoryService) GetMainCategories(ctx context.Context, isDefault *bool, createdBy *uuid.UUID) ([]*domain.Category, error) {
	return s.categoryRepo.GetMainCategories(ctx, isDefault, createdBy)
}

// GetSubCategories gets sub-categories for a parent (filtered by user)
func (s *CategoryService) GetSubCategories(ctx context.Context, parentID uuid.UUID, userID uuid.UUID) ([]*domain.Category, error) {
	return s.categoryRepo.GetSubCategories(ctx, parentID, userID)
}

// GetCategoriesForUser gets categories accessible to a user
func (s *CategoryService) GetCategoriesForUser(ctx context.Context, userID uuid.UUID, isAdmin bool) ([]*domain.Category, error) {
	// Use the GetAll method which now handles both defaults and user-created categories
	return s.categoryRepo.GetAll(ctx, userID)
}

// Update updates a category with permission checks
func (s *CategoryService) Update(ctx context.Context, id uuid.UUID, updates map[string]any, userID uuid.UUID, isAdmin bool) error {
	// Check if category exists
	category, err := s.categoryRepo.GetByID(ctx, id)
	if err != nil {
		return ErrCategoryNotFound
	}

	// Permission check
	if category.IsDefault {
		// Only admins can modify default categories
		if !isAdmin {
			return errors.New("only admins can modify default categories")
		}
	} else {
		// For custom categories, user must be the creator (admins included)
		if category.CreatedBy == nil || *category.CreatedBy != userID {
			return errors.New("you can only modify your own custom categories")
		}
	}

	updates["updated_at"] = time.Now()

	return s.categoryRepo.Update(ctx, id, updates)
}

// Delete deletes a category with permission checks
func (s *CategoryService) Delete(ctx context.Context, id uuid.UUID, userID uuid.UUID, isAdmin bool) error {
	// Check if category exists
	category, err := s.categoryRepo.GetByID(ctx, id)
	if err != nil {
		return ErrCategoryNotFound
	}

	// Permission check
	if category.IsDefault {
		// Only admins can delete default categories
		if !isAdmin {
			return errors.New("only admins can delete default categories")
		}
	} else {
		// For custom categories, user must be the creator (admins included)
		if category.CreatedBy == nil || *category.CreatedBy != userID {
			return errors.New("you can only delete your own custom categories")
		}
	}

	// Delete will cascade to sub-categories due to FK constraint
	return s.categoryRepo.Delete(ctx, id)
}

// GetByID gets a category by ID
func (s *CategoryService) GetByID(ctx context.Context, id uuid.UUID) (*domain.Category, error) {
	category, err := s.categoryRepo.GetByID(ctx, id)
	if err != nil {
		return nil, ErrCategoryNotFound
	}
	return category, nil
}

// Helper function
func ptrBool(b bool) *bool {
	return &b
}

// GetDefaultCategories gets only default categories
func (s *CategoryService) GetDefaultCategories(ctx context.Context) ([]*domain.Category, error) {
	return s.categoryRepo.GetDefaultCategories(ctx)
}

// GetUserCustomCategories gets only user's custom categories
func (s *CategoryService) GetUserCustomCategories(ctx context.Context, userID uuid.UUID) ([]*domain.Category, error) {
	return s.categoryRepo.GetUserCustomCategories(ctx, userID)
}
