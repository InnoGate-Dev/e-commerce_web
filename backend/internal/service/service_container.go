package service

import (
	"database/sql"
	"ecommce-backend/internal/client"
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
	ProductModelService *ProductModelService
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
	productModelRepo repository.ProductModelRepository,
	db *sql.DB,
) *ServiceContainer {
	// Initialize FileService first as it's needed by other services
	fileService := NewFileService(config.GetGCSConfig().CredentialsPath, config.GetGCSConfig().BucketName)

	searchClient := client.NewSearchClient(config.GetSearchServiceURL())

	return &ServiceContainer{
		UserService:        NewUserService(userRepo),
		CategoryService:    NewCategoryService(categoryRepo),
		ProductService:     NewProductService(productRepo, categoryRepo, userRepo, productModelRepo, fileService, db, searchClient),
		ShopService:        NewShopService(shopRepo, userRepo, productRepo, productModelRepo, fileService, searchClient),
		QuotationService:   NewQuotationService(quotationRepo, productRepo, userRepo),
		OrderService:       NewOrderService(orderRepo, productRepo, userRepo),
		ReviewService:      NewReviewService(reviewRepo, productRepo, userRepo),
		RequirementService: NewRequirementService(requirementRepo, userRepo, searchClient),
		FileService:        fileService,
		CartService:        NewCartService(cartRepo),
		ProductModelService: NewProductModelService(productModelRepo, productRepo, fileService),
	}
}
