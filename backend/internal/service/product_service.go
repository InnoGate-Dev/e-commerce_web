package service

import (
	"context"
	"database/sql"
	"ecommce-backend/internal/domain"
	"ecommce-backend/internal/rabbitmq"
	"ecommce-backend/internal/repository"
	"fmt"
	"strings"
	"time"

	"github.com/google/uuid"
)

// ProductService handles product business logic
type ProductService struct {
	productRepo  repository.ProductRepository
	categoryRepo repository.CategoryRepository
	userRepo     repository.UserRepository
	modelRepo    repository.ProductModelRepository
	fileService  *FileService
	db           *sql.DB
	rabbitClient *rabbitmq.Client
}

func NewProductService(productRepo repository.ProductRepository, categoryRepo repository.CategoryRepository, userRepo repository.UserRepository, modelRepo repository.ProductModelRepository, fileService *FileService, db *sql.DB, rabbitClient *rabbitmq.Client) *ProductService {
	return &ProductService{
		productRepo:  productRepo,
		categoryRepo: categoryRepo,
		userRepo:     userRepo,
		modelRepo:    modelRepo,
		fileService:  fileService,
		db:           db,
		rabbitClient: rabbitClient,
	}
}

func (s *ProductService) Create(ctx context.Context, product *domain.Product) error {
	if product.Name == "" {
		return ErrInvalidInput
	}
	// Validate at least one price is set
	if (product.RetailPrice == nil || *product.RetailPrice <= 0) && (product.WholesalePrice == nil || *product.WholesalePrice <= 0) {
		return ErrInvalidInput
	}

	// Validate seller exists
	_, err := s.userRepo.GetUser(ctx, product.SellerID)
	if err != nil {
		return ErrUserNotFound
	}

	// Set timestamps
	now := time.Now()
	product.CreatedAt = now
	product.UpdatedAt = now

	fmt.Printf("[ProductService.Create] About to save product to DB\n")
	fmt.Printf("[ProductService.Create] Product ID: %s\n", product.ID)
	fmt.Printf("[ProductService.Create] Images array length: %d\n", len(product.Images))
	fmt.Printf("[ProductService.Create] Images content: %+v\n", product.Images)

	if err := s.productRepo.Create(ctx, product); err != nil {
		return err
	}

	// Index product
	go func() {
		if err := s.rabbitClient.PublishProductIndexEvent(product); err != nil {
			fmt.Printf("Failed to publish product index event: %v\n", err)
		}
	}()

	return nil
}

func (s *ProductService) GetByID(ctx context.Context, id uuid.UUID) (*domain.Product, error) {
	product, err := s.productRepo.GetByID(ctx, id)
	if err != nil {
		return nil, ErrProductNotFound
	}
	
	// Convert image object paths to signed URLs
	s.convertImagePathsToSignedURLs(product)
	
	return product, nil
}

func (s *ProductService) GetAll(ctx context.Context, filter domain.ProductFilter) ([]*domain.Product, int, error) {
	if filter.Page < 1 {
		filter.Page = 1
	}
	if filter.Limit < 1 {
		filter.Limit = 10
	}

	products, total, err := s.productRepo.GetAll(ctx, filter)
	if err != nil {
		return nil, 0, err
	}
	
	// Convert image object paths to signed URLs for all products
	for _, product := range products {
		s.convertImagePathsToSignedURLs(product)
	}
	
	return products, total, nil
}

func (s *ProductService) Search(ctx context.Context, query string, limit int) ([]*domain.Product, int, error) {
	if limit < 1 {
		limit = 10
	}
	filter := domain.ProductFilter{
		Search: &query,
		Limit:  limit,
		Page:   1,
	}
	return s.GetAll(ctx, filter)
}

func (s *ProductService) GetBySeller(ctx context.Context, sellerID uuid.UUID, page, limit int) ([]*domain.Product, int, error) {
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

	products, total, err := s.productRepo.GetBySeller(ctx, sellerID, page, limit)
	if err != nil {
		return nil, 0, err
	}
	
	// Convert image object paths to signed URLs for all products
	for _, product := range products {
		s.convertImagePathsToSignedURLs(product)
	}
	
	return products, total, nil
}

func (s *ProductService) Update(ctx context.Context, id uuid.UUID, updates map[string]any) error {
	// Check if product exists and get current data
	product, err := s.productRepo.GetByID(ctx, id)
	if err != nil {
		return ErrProductNotFound
	}

	// Validate category if being updated
	if categoryID, ok := updates["category_id"].(uuid.UUID); ok {
		_, err := s.categoryRepo.GetByID(ctx, categoryID)
		if err != nil {
			return ErrCategoryNotFound
		}
	}

	// Clean up old images if images are being updated
	// Only delete images that are present in the old list but MISSING from the new list
	if newImagesInterface, ok := updates["images"]; ok {
		// handle both []string and []interface{} which might come from JSON unmarshal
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

		// Normalize new images: if they are signed URLs, extract the object path
		// This is CRITICAL because frontend sends back signed URLs, but DB stores raw object paths
		var cleanNewImages []string
		for _, img := range newImages {
			if strings.HasPrefix(img, "http") {
				// It's a URL (likely signed), extract the object path
				// We use the fileService helper for this
				objectName := s.fileService.extractObjectNameFromGCSURL(img)
				if objectName != "" {
					cleanNewImages = append(cleanNewImages, objectName)
				} else {
					// Fallback to original if extraction fails (though it shouldn't for our GCS URLs)
					cleanNewImages = append(cleanNewImages, img)
				}
			} else {
				// It's already a path or empty
				cleanNewImages = append(cleanNewImages, img)
			}
		}

		// Create a map for fast lookup of new images (using cleaned paths)
		newImagesMap := make(map[string]bool)
		for _, img := range cleanNewImages {
			newImagesMap[img] = true
		}

		if product.Images != nil {
			fmt.Printf("[ProductService.Update] Checking for images to cleanup\n")
			fmt.Printf("[ProductService.Update] Old images (raw paths): %v\n", product.Images)
			fmt.Printf("[ProductService.Update] New images (cleaned paths): %v\n", cleanNewImages)
			
			for _, oldImagePath := range product.Images {
				if oldImagePath != "" {
					// If the old image path is NOT in the new list, it has been removed and should be deleted
					if !newImagesMap[oldImagePath] {
						fmt.Printf("[ProductService.Update] Deleting removed image: %s\n", oldImagePath)
						if err := s.fileService.DeleteImageFromGCS(oldImagePath); err != nil {
							// Log warning but don't fail the update
							fmt.Printf("[WARNING] Failed to delete old product image %s: %v (continuing with update)\n", oldImagePath, err)
						} else {
							fmt.Printf("[SUCCESS] Deleted removed product image: %s\n", oldImagePath)
						}
					} else {
						fmt.Printf("[ProductService.Update] Keeping existing image: %s\n", oldImagePath)
					}
				}
			}
		}
		
		// Ensure we store the properly typed slice of CLEANED paths
		updates["images"] = cleanNewImages
	}

	updates["updated_at"] = time.Now()

	if err := s.productRepo.Update(ctx, id, updates); err != nil {
		return err
	}

	// Index updated product
	go func() {
		if updatedProduct, err := s.productRepo.GetByID(context.Background(), id); err == nil {
			if err := s.rabbitClient.PublishProductIndexEvent(updatedProduct); err != nil {
				fmt.Printf("Failed to publish updated product index event: %v\n", err)
			}
		}
	}()

	return nil
}

func (s *ProductService) Delete(ctx context.Context, id uuid.UUID) error {
	// Get product directly from repository (raw object paths, not signed URLs)
	product, err := s.productRepo.GetByID(ctx, id)
	if err != nil {
		return ErrProductNotFound
	}

	// Get all product models directly from repository (raw object paths)
	models, err := s.modelRepo.GetByProductID(ctx, id)
	if err != nil {
		fmt.Printf("[WARNING] Failed to get product models for deletion: %v\n", err)
		// Continue with product deletion even if we can't get models
		models = []*domain.ProductModel{}
	}

	// Delete all model images from GCS
	if len(models) > 0 {
		fmt.Printf("[ProductService.Delete] Deleting images for %d models\n", len(models))
		for _, model := range models {
			if len(model.Images) > 0 {
				for _, imageURL := range model.Images {
					if imageURL != "" {
						fmt.Printf("[ProductService.Delete] Deleting model image: %s\n", imageURL)
						if err := s.fileService.DeleteImageFromGCS(imageURL); err != nil {
							fmt.Printf("[WARNING] Failed to delete model image %s: %v\n", imageURL, err)
						} else {
							fmt.Printf("[SUCCESS] Deleted model image: %s\n", imageURL)
						}
					}
				}
			}
		}
	}

	// Delete all product images from GCS
	if len(product.Images) > 0 {
		fmt.Printf("[ProductService.Delete] Deleting %d images for product %s\n", len(product.Images), id)
		for _, imageURL := range product.Images {
			if imageURL != "" {
				fmt.Printf("[ProductService.Delete] Deleting product image: %s\n", imageURL)
				if err := s.fileService.DeleteImageFromGCS(imageURL); err != nil {
					// Log warning but don't fail the deletion
					fmt.Printf("[WARNING] Failed to delete product image %s: %v\n", imageURL, err)
				} else {
					fmt.Printf("[SUCCESS] Deleted product image: %s\n", imageURL)
				}
			}
		}
	} else {
		fmt.Printf("[ProductService.Delete] No product images to delete for product %s\n", id)
	}

	// Delete product from database (CASCADE will automatically delete models)
	if err := s.productRepo.Delete(ctx, id); err != nil {
		return err
	}

	// Publish delete event
	go func() {
		if err := s.rabbitClient.PublishProductDeleteEvent(id.String()); err != nil {
			fmt.Printf("Failed to publish product delete event: %v\n", err)
		}
	}()

	return nil
}

// GetByShop gets products by shop with pagination
func (s *ProductService) GetByShop(ctx context.Context, shopID uuid.UUID, page, limit int) ([]*domain.Product, int, error) {
	if page < 1 {
		page = 1
	}
	if limit < 1 {
		limit = 10
	}

	products, total, err := s.productRepo.GetByShop(ctx, shopID, page, limit)
	if err != nil {
		return nil, 0, err
	}
	
	// Convert image object paths to signed URLs for all products
	for _, product := range products {
		s.convertImagePathsToSignedURLs(product)
	}
	
	return products, total, nil
}

// convertImagePathsToSignedURLs converts stored image object paths to fresh signed URLs
func (s *ProductService) convertImagePathsToSignedURLs(product *domain.Product) {
	if len(product.Images) == 0 {
		return
	}
	
	signedURLs := make([]string, len(product.Images))
	for i, imagePath := range product.Images {
		if imagePath == "" {
			signedURLs[i] = ""
			continue
		}
		
		// Generate signed URL for this image path
		signedURL, err := s.fileService.GetSignedURLForImage(imagePath)
		if err != nil {
			// Log error but use original path as fallback
			fmt.Printf("[WARNING] Failed to generate signed URL for %s: %v\n", imagePath, err)
			signedURLs[i] = imagePath
		} else {
			signedURLs[i] = signedURL
		}
	}
	
	product.Images = signedURLs
}

