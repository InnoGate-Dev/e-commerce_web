package service

import (
	"ecommce-backend/internal/config"
	"ecommce-backend/internal/repository"
)

// ServiceContainer holds all services for dependency injection
type ServiceContainer struct {
	UserService        *UserService
	CategoryService    *CategoryService
	ProductService     *ProductService
	ShopService        *ShopService
	QuotationService   *QuotationService
	OrderService       *OrderService
	ReviewService      *ReviewService
	RequirementService *RequirementService
	FileService        *FileService
	CartService        *CartService
}

// NewServiceContainer creates a new service container with all dependencies
func NewServiceContainer(
	userRepo repository.UserRepository,
	categoryRepo repository.CategoryRepository,
	productRepo repository.ProductRepository,
	shopRepo repository.ShopRepository,
	quotationRepo repository.QuotationRepository,
	orderRepo repository.OrderRepository,
	reviewRepo repository.ReviewRepository,
	requirementRepo repository.RequirementRepository,
	cartRepo repository.CartRepository,
) *ServiceContainer {
	return &ServiceContainer{
		UserService:        NewUserService(userRepo),
		CategoryService:    NewCategoryService(categoryRepo),
		ProductService:     NewProductService(productRepo, categoryRepo, userRepo),
		ShopService:        NewShopService(shopRepo, userRepo),
		QuotationService:   NewQuotationService(quotationRepo, productRepo, userRepo),
		OrderService:       NewOrderService(orderRepo, productRepo, userRepo),
		ReviewService:      NewReviewService(reviewRepo, productRepo, userRepo),
		RequirementService: NewRequirementService(requirementRepo, userRepo),
		FileService:        NewFileService(config.GetGCSConfig().CredentialsPath, config.GetGCSConfig().BucketName),
		CartService:        NewCartService(cartRepo),
	}
}
