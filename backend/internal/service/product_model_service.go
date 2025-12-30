package service

import (
	"context"
	"ecommce-backend/internal/domain"
	"ecommce-backend/internal/repository"
	"fmt"

	"github.com/google/uuid"
)

type ProductModelService struct {
	modelRepo   repository.ProductModelRepository
	productRepo repository.ProductRepository
	fileService *FileService
}

func NewProductModelService(modelRepo repository.ProductModelRepository, productRepo repository.ProductRepository, fileService *FileService) *ProductModelService {
	return &ProductModelService{
		modelRepo:   modelRepo,
		productRepo: productRepo,
		fileService: fileService,
	}
}

func (s *ProductModelService) Create(ctx context.Context, model *domain.ProductModel) error {
	// Verify product exists
	_, err := s.productRepo.GetByID(ctx, model.ProductID)
	if err != nil {
		return ErrProductNotFound
	}

	// Validate prices
	if model.ModelRetailPrice != nil && *model.ModelRetailPrice <= 0 {
		return ErrInvalidInput
	}
	if model.ModelWholesalePrice != nil && *model.ModelWholesalePrice <= 0 {
		return ErrInvalidInput
	}

	return s.modelRepo.Create(ctx, model)
}

func (s *ProductModelService) GetByProductID(ctx context.Context, productID uuid.UUID) ([]*domain.ProductModel, error) {
	// Verify product exists
	fmt.Printf("[ProductModelService] Checking if product exists: %s\n", productID)
	_, err := s.productRepo.GetByID(ctx, productID)
	if err != nil {
		fmt.Printf("[ProductModelService] Product not found: %v\n", err)
		return nil, ErrProductNotFound
	}
	
	fmt.Printf("[ProductModelService] Fetching models for product: %s\n", productID)
	models, err := s.modelRepo.GetByProductID(ctx, productID)
	if err != nil {
		fmt.Printf("[ProductModelService] Error fetching models: %v\n", err)
        return nil, err
    }
    
    fmt.Printf("[ProductModelService] Found %d models\n", len(models))
    
    // Generate fresh signed URLs for images
    for i, model := range models {
        if len(model.Images) > 0 {
            fmt.Printf("[ProductModelService] Generating signed URLs for model %d with %d images\n", i, len(model.Images))
            var freshImages []string
            for _, imgPath := range model.Images {
                if freshURL, err := s.fileService.GetSignedURLForImage(imgPath); err == nil && freshURL != "" {
                    freshImages = append(freshImages, freshURL)
                } else {
                    fmt.Printf("[ProductModelService] Warning: Failed to sign URL for %s: %v\n", imgPath, err)
                    // Fallback to original if signing fails or keep empty? 
                    // Usually we might just log error or keep original path if it's already a URL
                    freshImages = append(freshImages, imgPath)
                }
            }
            model.Images = freshImages
        }
    }

	return models, nil
}

func (s *ProductModelService) GetByID(ctx context.Context, id uuid.UUID) (*domain.ProductModel, error) {
	model, err := s.modelRepo.GetByID(ctx, id)
    if err != nil {
        return nil, err
    }
    
    // Generate fresh signed URLs for images
    if len(model.Images) > 0 {
        var freshImages []string
        for _, imgPath := range model.Images {
            if freshURL, err := s.fileService.GetSignedURLForImage(imgPath); err == nil && freshURL != "" {
                freshImages = append(freshImages, freshURL)
            } else {
                freshImages = append(freshImages, imgPath)
            }
        }
        model.Images = freshImages
    }

    return model, nil
}

func (s *ProductModelService) Update(ctx context.Context, id uuid.UUID, updates map[string]any) error {
	// Check if model exists
	model, err := s.modelRepo.GetByID(ctx, id)
	if err != nil {
		return fmt.Errorf("model not found: %w", err)
	}

	// Handle Image cleanup
	if newImagesInterface, ok := updates["images"]; ok {
		var newImages []string
		switch v := newImagesInterface.(type) {
		case []string:
			newImages = v
		case []interface{}:
			for _, item := range v {
				if str, ok := item.(string); ok {
					newImages = append(newImages, str)
				}
			}
		}

		newImagesMap := make(map[string]bool)
		for _, img := range newImages {
			newImagesMap[img] = true
		}

		if model.Images != nil {
			for _, oldImageURL := range model.Images {
				if oldImageURL != "" && !newImagesMap[oldImageURL] {
					if err := s.fileService.DeleteImageFromGCS(oldImageURL); err != nil {
						fmt.Printf("[WARNING] Failed to delete old model image %s: %v\n", oldImageURL, err)
					}
				}
			}
		}
		updates["images"] = newImages
	}

	return s.modelRepo.Update(ctx, id, updates)
}

func (s *ProductModelService) Delete(ctx context.Context, id uuid.UUID) error {
	// Check if model exists
	model, err := s.modelRepo.GetByID(ctx, id)
	if err != nil {
		return fmt.Errorf("model not found: %w", err)
	}

	// Delete associated images
	for _, imageURL := range model.Images {
		if imageURL != "" {
			if err := s.fileService.DeleteImageFromGCS(imageURL); err != nil {
				fmt.Printf("[WARNING] Failed to delete model image %s: %v\n", imageURL, err)
			}
		}
	}

	return s.modelRepo.Delete(ctx, id)
}
