package service

import "ecommce-backend/internal/repository"

// ServiceContainer holds all services for dependency injection
type ServiceContainer struct {
	UserService        *UserService
	CategoryService    *CategoryService
	ProductService     *ProductService
	QuotationService   *QuotationService
	OrderService       *OrderService
	ReviewService      *ReviewService
	RequirementService *RequirementService
	FileService        *FileService
}

// NewServiceContainer creates a new service container with all dependencies
func NewServiceContainer(
	userRepo repository.UserRepository,
	categoryRepo repository.CategoryRepository,
	productRepo repository.ProductRepository,
	quotationRepo repository.QuotationRepository,
	orderRepo repository.OrderRepository,
	reviewRepo repository.ReviewRepository,
	requirementRepo repository.RequirementRepository,
) *ServiceContainer {
	return &ServiceContainer{
		UserService:        NewUserService(userRepo),
		CategoryService:    NewCategoryService(categoryRepo),
		ProductService:     NewProductService(productRepo, categoryRepo, userRepo),
		QuotationService:   NewQuotationService(quotationRepo, productRepo, userRepo),
		OrderService:       NewOrderService(orderRepo, productRepo, userRepo),
		ReviewService:      NewReviewService(reviewRepo, productRepo, userRepo),
		RequirementService: NewRequirementService(requirementRepo, userRepo),
		FileService:        NewFileService(),
	}
}
