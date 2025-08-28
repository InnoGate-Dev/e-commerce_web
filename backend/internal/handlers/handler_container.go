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
}

// NewHandlerContainer creates a new handler container with all dependencies
func NewHandlerContainer(services *service.ServiceContainer) *HandlerContainer {
	return &HandlerContainer{
		UserHandler:        NewUserHandlers(services.UserService),
		CategoryHandler:    NewCategoryHandler(services.CategoryService),
		ProductHandler:     NewProductHandler(services.ProductService),
		QuotationHandler:   NewQuotationHandler(services.QuotationService),
		OrderHandler:       NewOrderHandler(services.OrderService),
		ReviewHandler:      NewReviewHandler(services.ReviewService),
		RequirementHandler: NewRequirementHandler(services.RequirementService),
	}
}

// RegisterRoutes registers all handlers with the router
func (h *HandlerContainer) RegisterRoutes(router *mux.Router) {
	// Register all handler routes
	h.UserHandler.RegisterRoutes(router)
	h.CategoryHandler.RegisterRoutes(router)
	h.ProductHandler.RegisterRoutes(router)
	h.QuotationHandler.RegisterRoutes(router)
	h.OrderHandler.RegisterRoutes(router)
	h.ReviewHandler.RegisterRoutes(router)
	h.RequirementHandler.RegisterRoutes(router)
}
