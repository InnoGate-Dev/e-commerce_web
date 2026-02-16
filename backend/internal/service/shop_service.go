package service

import (
	"context"
	"ecommce-backend/internal/client"
	"fmt"

	"ecommce-backend/internal/domain"
	"ecommce-backend/internal/repository"

	"github.com/google/uuid"
)

// ShopService handles business logic for shop operations
type ShopService struct {
	shopRepo    repository.ShopRepository
	userRepo    repository.UserRepository
	productRepo repository.ProductRepository
	modelRepo   repository.ProductModelRepository
	fileService *FileService
	searchClient *client.SearchClient
}

// NewShopService creates a new ShopService instance
func NewShopService(
	shopRepo repository.ShopRepository,
	userRepo repository.UserRepository,
	productRepo repository.ProductRepository,
	modelRepo repository.ProductModelRepository,
	fileService *FileService,
	searchClient *client.SearchClient,
) *ShopService {
	return &ShopService{
		shopRepo:    shopRepo,
		userRepo:    userRepo,
		productRepo: productRepo,
		modelRepo:   modelRepo,
		fileService: fileService,
		searchClient: searchClient,
	}
}

// CreateShop creates a new shop for a seller
func (s *ShopService) CreateShop(ctx context.Context, sellerID uuid.UUID, req domain.CreateShopRequest) (*domain.Shop, error) {
	// Validate input
	if req.Name == "" {
		return nil, ErrInvalidInput
	}

	// Verify seller exists
	_, err := s.userRepo.GetUser(ctx, sellerID)
	if err != nil {
		return nil, ErrUserNotFound
	}

	// Create shop
	shop := &domain.Shop{
		SellerID:    sellerID,
		ShopName:    req.Name,
		Description: req.Description,
		Logo:        req.Logo,
		Banner:      req.Banner,
		Status:      "active",
	}

	if err := s.shopRepo.Create(ctx, shop); err != nil {
		return nil, fmt.Errorf("failed to create shop: %w", err)
	}

	// Index shop
	go func() {
		if err := s.searchClient.IndexShop(shop); err != nil {
			fmt.Printf("Failed to index shop: %v\n", err)
		}
	}()

	return shop, nil
}

// GetShop retrieves a shop by ID
func (s *ShopService) GetShop(ctx context.Context, shopID uuid.UUID) (*domain.Shop, error) {
	shop, err := s.shopRepo.GetByID(ctx, shopID)
	if err != nil {
		return nil, fmt.Errorf("failed to get shop: %w", err)
	}

	// Generate fresh signed URLs for logo and banner
	if shop.Logo != nil && *shop.Logo != "" {
		if freshURL, err := s.fileService.GetSignedURLForImage(*shop.Logo); err == nil && freshURL != "" {
			shop.Logo = &freshURL
		}
	}
	if shop.Banner != nil && *shop.Banner != "" {
		if freshURL, err := s.fileService.GetSignedURLForImage(*shop.Banner); err == nil && freshURL != "" {
			shop.Banner = &freshURL
		}
	}

	return shop, nil
}

// GetUserShops retrieves all shops for a seller
func (s *ShopService) GetUserShops(ctx context.Context, sellerID uuid.UUID, page, limit int) ([]*domain.Shop, int, error) {
	if page < 1 {
		page = 1
	}
	if limit < 1 || limit > 100 {
		limit = 10
	}

	shops, total, err := s.shopRepo.GetBySeller(ctx, sellerID, page, limit)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to get user shops: %w", err)
	}

	// Generate fresh signed URLs for logos and banners
	for _, shop := range shops {
		if shop.Logo != nil && *shop.Logo != "" {
			if freshURL, err := s.fileService.GetSignedURLForImage(*shop.Logo); err == nil && freshURL != "" {
				shop.Logo = &freshURL
			}
		}
		if shop.Banner != nil && *shop.Banner != "" {
			if freshURL, err := s.fileService.GetSignedURLForImage(*shop.Banner); err == nil && freshURL != "" {
				shop.Banner = &freshURL
			}
		}
	}

	return shops, total, nil
}

// GetAllShops retrieves all shops with filtering
func (s *ShopService) GetAllShops(ctx context.Context, filter domain.ShopFilter) ([]*domain.Shop, int, error) {
	if filter.Page < 1 {
		filter.Page = 1
	}
	if filter.Limit < 1 || filter.Limit > 100 {
		filter.Limit = 10
	}

	shops, total, err := s.shopRepo.GetAll(ctx, filter)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to get shops: %w", err)
	}

	// Generate fresh signed URLs for logos and banners
	for _, shop := range shops {
		if shop.Logo != nil && *shop.Logo != "" {
			if freshURL, err := s.fileService.GetSignedURLForImage(*shop.Logo); err == nil && freshURL != "" {
				shop.Logo = &freshURL
			}
		}
		if shop.Banner != nil && *shop.Banner != "" {
			if freshURL, err := s.fileService.GetSignedURLForImage(*shop.Banner); err == nil && freshURL != "" {
				shop.Banner = &freshURL
			}
		}
	}

	return shops, total, nil
}

func (s *ShopService) Search(ctx context.Context, query string, limit int) ([]*domain.Shop, int, error) {
	if limit < 1 {
		limit = 10
	}
	filter := domain.ShopFilter{
		Search: &query,
		Limit:  limit,
		Page:   1,
	}
	return s.GetAllShops(ctx, filter)
}

// UpdateShop updates a shop's details
func (s *ShopService) UpdateShop(ctx context.Context, shopID uuid.UUID, sellerID uuid.UUID, req domain.UpdateShopRequest) error {
	// Verify shop exists and belongs to seller
	shop, err := s.shopRepo.GetByID(ctx, shopID)
	if err != nil {
		return fmt.Errorf("shop not found: %w", err)
	}

	if shop.SellerID != sellerID {
		return fmt.Errorf("unauthorized: shop does not belong to seller")
	}

	// Build updates
	updates := make(map[string]any)
	if req.Name != nil {
		updates["shop_name"] = *req.Name
	}
	if req.Description != nil {
		updates["description"] = *req.Description
	}
	
	// Handle Logo update with cleanup
	if req.Logo != nil {
		updates["logo"] = *req.Logo
		
		// If there's an existing logo and it's different from the new one, delete the old one
		if shop.Logo != nil && *shop.Logo != "" && *shop.Logo != *req.Logo {
			if err := s.fileService.DeleteImageFromGCS(*shop.Logo); err != nil {
				fmt.Printf("[WARNING] Failed to delete old shop logo %s: %v\n", *shop.Logo, err)
			} else {
				fmt.Printf("[INFO] Successfully deleted old shop logo: %s\n", *shop.Logo)
			}
		}
	}
	
	// Handle Banner update with cleanup
	if req.Banner != nil {
		updates["banner"] = *req.Banner
		
		// If there's an existing banner and it's different from the new one, delete the old one
		if shop.Banner != nil && *shop.Banner != "" && *shop.Banner != *req.Banner {
			if err := s.fileService.DeleteImageFromGCS(*shop.Banner); err != nil {
				fmt.Printf("[WARNING] Failed to delete old shop banner %s: %v\n", *shop.Banner, err)
			} else {
				fmt.Printf("[INFO] Successfully deleted old shop banner: %s\n", *shop.Banner)
			}
		}
	}
	
	if req.Status != nil {
		updates["status"] = *req.Status
	}

	if len(updates) == 0 {
		return ErrInvalidInput
	}

	if err := s.shopRepo.Update(ctx, shopID, updates); err != nil {
		return fmt.Errorf("failed to update shop: %w", err)
	}

	// Index updated shop
	go func() {
		// Create a detached context just in case
		if updatedShop, err := s.shopRepo.GetByID(context.Background(), shopID); err == nil {
			if err := s.searchClient.IndexShop(updatedShop); err != nil {
				fmt.Printf("Failed to index updated shop: %v\n", err)
			}
		}
	}()

	return nil
}

// DeleteShop deletes a shop and all associated resources
func (s *ShopService) DeleteShop(ctx context.Context, shopID uuid.UUID, sellerID uuid.UUID) error {
	// Verify shop exists and belongs to seller
	shop, err := s.shopRepo.GetByID(ctx, shopID)
	if err != nil {
		return fmt.Errorf("shop not found: %w", err)
	}

	if shop.SellerID != sellerID {
		return fmt.Errorf("unauthorized: shop does not belong to seller")
	}

	fmt.Printf("[ShopService.DeleteShop] Starting deletion of shop %s\n", shopID)

	// Get all products in this shop directly from repository (raw object paths, not signed URLs)
	products, _, err := s.productRepo.GetByShop(ctx, shopID, 1, 1000) // Get up to 1000 products
	if err != nil {
		fmt.Printf("[WARNING] Failed to get shop products for deletion: %v\n", err)
		products = []*domain.Product{}
	}

	fmt.Printf("[ShopService.DeleteShop] Found %d products to clean up\n", len(products))

	// For each product, delete model images and product images
	for _, product := range products {
		fmt.Printf("[ShopService.DeleteShop] Processing product %s\n", product.ID)
		
		// Get all models directly from repository (raw object paths)
		models, err := s.modelRepo.GetByProductID(ctx, product.ID)
		if err != nil {
			fmt.Printf("[WARNING] Failed to get models for product %s: %v\n", product.ID, err)
			models = []*domain.ProductModel{}
		}

		fmt.Printf("[ShopService.DeleteShop] Found %d models for product %s\n", len(models), product.ID)

		// Delete all model images
		for _, model := range models {
			if len(model.Images) > 0 {
				fmt.Printf("[ShopService.DeleteShop] Model %s has %d images\n", model.ModelID, len(model.Images))
				for _, imageURL := range model.Images {
					if imageURL != "" {
						fmt.Printf("[ShopService.DeleteShop] Deleting model image: %s\n", imageURL)
						if err := s.fileService.DeleteImageFromGCS(imageURL); err != nil {
							fmt.Printf("[WARNING] Failed to delete model image %s: %v\n", imageURL, err)
						} else {
							fmt.Printf("[SUCCESS] Deleted model image: %s\n", imageURL)
						}
					}
				}
			}
		}

		// Delete all product images
		if len(product.Images) > 0 {
			fmt.Printf("[ShopService.DeleteShop] Product %s has %d images\n", product.ID, len(product.Images))
			for _, imageURL := range product.Images {
				if imageURL != "" {
					fmt.Printf("[ShopService.DeleteShop] Deleting product image: %s\n", imageURL)
					if err := s.fileService.DeleteImageFromGCS(imageURL); err != nil {
						fmt.Printf("[WARNING] Failed to delete product image %s: %v\n", imageURL, err)
					} else {
						fmt.Printf("[SUCCESS] Deleted product image: %s\n", imageURL)
					}
				}
			}
		}
	}

	// Delete shop logo and banner
	if shop.Logo != nil && *shop.Logo != "" {
		fmt.Printf("[ShopService.DeleteShop] Deleting shop logo: %s\n", *shop.Logo)
		if err := s.fileService.DeleteImageFromGCS(*shop.Logo); err != nil {
			fmt.Printf("[WARNING] Failed to delete shop logo: %v\n", err)
		} else {
			fmt.Printf("[SUCCESS] Deleted shop logo: %s\n", *shop.Logo)
		}
	}
	if shop.Banner != nil && *shop.Banner != "" {
		fmt.Printf("[ShopService.DeleteShop] Deleting shop banner: %s\n", *shop.Banner)
		if err := s.fileService.DeleteImageFromGCS(*shop.Banner); err != nil {
			fmt.Printf("[WARNING] Failed to delete shop banner: %v\n", err)
		} else {
			fmt.Printf("[SUCCESS] Deleted shop banner: %s\n", *shop.Banner)
		}
	}

	// Delete shop from database (CASCADE will delete products and models)
	if err := s.shopRepo.Delete(ctx, shopID); err != nil {
		return fmt.Errorf("failed to delete shop: %w", err)
	}

	fmt.Printf("[ShopService.DeleteShop] Successfully deleted shop %s and all associated resources\n", shopID)
	return nil
}
