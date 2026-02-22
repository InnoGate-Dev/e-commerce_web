package handlers

import (
	"ecommce-backend/internal/gateway"
	"ecommce-backend/internal/rabbitmq"
	"ecommce-backend/internal/service"

	"github.com/gorilla/mux"
)

// HandlerContainer holds all handlers for dependency injection
type HandlerContainer struct {
	UserHandler        *UserHandlers
	CategoryHandler    *CategoryHandler
	ProductHandler     *ProductHandler
	ShopHandler        *ShopHandler
	QuotationHandler   *QuotationHandler
	OrderHandler       *OrderHandler
	ReviewHandler      *ReviewHandler
	RequirementHandler *RequirementHandler
	UploadHandler      *UploadHandler
	CartHandler        *CartHandlers
	ProductModelHandler *ProductModelHandler
	SearchHandler      *SearchHandler
}


// NewHandlerContainer creates a new handler container with all dependencies
func NewHandlerContainer(
	services *service.ServiceContainer, 
	rabbitClient *rabbitmq.Client, 
	gatewayClient *gateway.Client,
	reqClient *gateway.RequirementsClient,
	shopClient *gateway.ShopClient,
	searchClient *gateway.SearchClient,
) *HandlerContainer {
	return &HandlerContainer{
		UserHandler:        NewUserHandlers(services.UserService, services.FileService),
		CategoryHandler:    NewCategoryHandler(services.CategoryService),
		ProductHandler:     NewProductHandler(services.ProductService, services.ShopService, rabbitClient, gatewayClient),
		ShopHandler:        NewShopHandler(services.ShopService, services.FileService, rabbitClient, shopClient),
		QuotationHandler:   NewQuotationHandler(services.QuotationService),
		OrderHandler:       NewOrderHandler(services.OrderService),
		ReviewHandler:      NewReviewHandler(services.ReviewService),
		RequirementHandler: NewRequirementHandler(services.RequirementService, rabbitClient, reqClient),
		UploadHandler:      NewUploadHandler(services.FileService),
		CartHandler:        NewCartHandlers(services.CartService),
		ProductModelHandler: NewProductModelHandler(services.ProductModelService),
		SearchHandler:      NewSearchHandler(services.ProductService, services.ShopService, services.RequirementService),
	}
}

// RegisterPublicRoutes registers routes that don't require authentication
func (h *HandlerContainer) RegisterPublicRoutes(router *mux.Router) {
	// Register only public routes (auth routes)
	h.UserHandler.RegisterPublicRoutes(router)
	// Register upload routes (some may be public)
	h.UploadHandler.RegisterUploadRoutes(router)
	// Register public requirement routes (view all requirements and individual requirements)
	h.RequirementHandler.RegisterPublicRequirementRoutes(router)
	// Register search routes (public)
	h.SearchHandler.RegisterSearchRoutes(router)
	// Register public shop routes (view all shops and individual shops)
	h.ShopHandler.RegisterPublicShopRoutes(router)
	// Register public product routes
	h.ProductHandler.RegisterPublicProductRoutes(router)
	// Register public review routes (GET only - read reviews without auth)
	h.ReviewHandler.RegisterPublicReviewRoutes(router)
}

// RegisterProtectedRoutes registers routes that require authentication
func (h *HandlerContainer) RegisterProtectedRoutes(router *mux.Router) {
	// Register all protected routes
	h.UserHandler.RegisterProtectedRoutes(router)
	h.CategoryHandler.RegisterCategoryRoutes(router)
	h.ProductHandler.RegisterProtectedProductRoutes(router)
	h.ShopHandler.RegisterProtectedShopRoutes(router)
	h.QuotationHandler.RegisterQuotationRoutes(router)
	h.OrderHandler.RegisterOrderRoutes(router)
	h.ReviewHandler.RegisterReviewRoutes(router)
	h.RequirementHandler.RegisterRequirementRoutes(router)
	h.CartHandler.RegisterProtectedRoutes(router)
	h.ProductModelHandler.RegisterProductModelRoutes(router)
}
