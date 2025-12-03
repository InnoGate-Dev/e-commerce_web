package handlers

import (
	"ecommce-backend/internal/service"

	"github.com/gorilla/mux"
)

// HandlerContainer holds all handlers for dependency injection
type HandlerContainer struct {
	UserHandler        *UserHandlers
	CategoryHandler    *CategoryHandler
	ProductHandler     *ProductHandler
	QuotationHandler   *QuotationHandler
	OrderHandler       *OrderHandler
	ReviewHandler      *ReviewHandler
	RequirementHandler *RequirementHandler
	UploadHandler      *UploadHandler
}

// NewHandlerContainer creates a new handler container with all dependencies
func NewHandlerContainer(services *service.ServiceContainer) *HandlerContainer {
	return &HandlerContainer{
		UserHandler:        NewUserHandlers(services.UserService, services.FileService),
		CategoryHandler:    NewCategoryHandler(services.CategoryService),
		ProductHandler:     NewProductHandler(services.ProductService),
		QuotationHandler:   NewQuotationHandler(services.QuotationService),
		OrderHandler:       NewOrderHandler(services.OrderService),
		ReviewHandler:      NewReviewHandler(services.ReviewService),
		RequirementHandler: NewRequirementHandler(services.RequirementService),
		UploadHandler:      NewUploadHandler(services.FileService),
	}
}

// RegisterPublicRoutes registers routes that don't require authentication
func (h *HandlerContainer) RegisterPublicRoutes(router *mux.Router) {
	// Register only public routes (auth routes)
	h.UserHandler.RegisterPublicRoutes(router)
	// Register upload routes (some may be public)
	h.UploadHandler.RegisterUploadRoutes(router)
}

// RegisterProtectedRoutes registers routes that require authentication
func (h *HandlerContainer) RegisterProtectedRoutes(router *mux.Router) {
	// Register all protected routes
	h.UserHandler.RegisterProtectedRoutes(router)
	h.CategoryHandler.RegisterCategoryRoutes(router)
	h.ProductHandler.RegisterProductRoutes(router)
	h.QuotationHandler.RegisterQuotationRoutes(router)
	h.OrderHandler.RegisterOrderRoutes(router)
	h.ReviewHandler.RegisterReviewRoutes(router)
	h.RequirementHandler.RegisterRequirementRoutes(router)
}
