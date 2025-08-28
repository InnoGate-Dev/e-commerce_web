package handlers

import (
	"encoding/json"
	"net/http"
	"strconv"

	"ecommce-backend/internal/domain"
	"ecommce-backend/internal/service"

	"github.com/google/uuid"
	"github.com/gorilla/mux"
)

// OrderHandler handles HTTP requests for order operations
type OrderHandler struct {
	orderService *service.OrderService
}

// NewOrderHandler creates a new OrderHandler instance
func NewOrderHandler(orderService *service.OrderService) *OrderHandler {
	return &OrderHandler{
		orderService: orderService,
	}
}

// CreateOrder creates a new order
func (h *OrderHandler) CreateOrder(w http.ResponseWriter, r *http.Request) {
	// Get user ID from context (assuming authentication middleware has set it)
	customerID, ok := r.Context().Value("user_id").(uuid.UUID)
	if !ok {
		sendErrorResponse(w, http.StatusUnauthorized, service.ErrUnauthorized, "Authentication required")
		return
	}

	var req domain.CreateOrderRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid request body")
		return
	}

	// Create order domain object
	order := &domain.Order{
		ID:          uuid.New(),
		QuotationID: req.QuotationID,
		ProductID:   req.ProductID,
		CustomerID:  customerID,
		SellerID:    req.SellerID,
		Quantity:    req.Quantity,
		TotalPrice:  req.TotalPrice,
		Status:      "pending",
	}

	if err := h.orderService.Create(r.Context(), order); err != nil {
		switch err {
		case service.ErrInvalidInput:
			sendErrorResponse(w, http.StatusBadRequest, err, "Invalid order details")
		case service.ErrUserNotFound:
			sendErrorResponse(w, http.StatusBadRequest, err, "User not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to create order")
		}
		return
	}

	// Return the created order
	sendJSONResponse(w, http.StatusCreated, order)
}

// GetOrderByID retrieves an order by ID
func (h *OrderHandler) GetOrderByID(w http.ResponseWriter, r *http.Request) {
	// Get user ID from context (assuming authentication middleware has set it)
	userID, ok := r.Context().Value("user_id").(uuid.UUID)
	if !ok {
		sendErrorResponse(w, http.StatusUnauthorized, service.ErrUnauthorized, "Authentication required")
		return
	}

	vars := mux.Vars(r)
	idStr, ok := vars["id"]
	if !ok {
		sendErrorResponse(w, http.StatusBadRequest, nil, "Order ID is required")
		return
	}

	id, err := uuid.Parse(idStr)
	if err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid order ID format")
		return
	}

	order, err := h.orderService.GetByID(r.Context(), id)
	if err != nil {
		switch err {
		case service.ErrOrderNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "Order not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to retrieve order")
		}
		return
	}

	// Check if user is associated with this order or is an admin
	isAdmin := r.Context().Value("user_role") == "admin"
	if order.CustomerID != userID && order.SellerID != userID && !isAdmin {
		sendErrorResponse(w, http.StatusForbidden, service.ErrUnauthorized, "You don't have permission to view this order")
		return
	}

	sendJSONResponse(w, http.StatusOK, order)
}

// GetCustomerOrders retrieves orders for a customer
func (h *OrderHandler) GetCustomerOrders(w http.ResponseWriter, r *http.Request) {
	// Get user ID from context (assuming authentication middleware has set it)
	userID, ok := r.Context().Value("user_id").(uuid.UUID)
	if !ok {
		sendErrorResponse(w, http.StatusUnauthorized, service.ErrUnauthorized, "Authentication required")
		return
	}

	// Parse pagination parameters
	page := 1
	limit := 10

	if pageStr := r.URL.Query().Get("page"); pageStr != "" {
		if p, err := strconv.Atoi(pageStr); err == nil && p > 0 {
			page = p
		}
	}

	if limitStr := r.URL.Query().Get("limit"); limitStr != "" {
		if l, err := strconv.Atoi(limitStr); err == nil && l > 0 && l <= 100 {
			limit = l
		}
	}

	orders, total, err := h.orderService.GetByCustomer(r.Context(), userID, page, limit)
	if err != nil {
		switch err {
		case service.ErrUserNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "Customer not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to retrieve orders")
		}
		return
	}

	// Create paginated response
	response := map[string]interface{}{
		"orders":      orders,
		"total":       total,
		"page":        page,
		"limit":       limit,
		"total_pages": (total + limit - 1) / limit,
	}

	sendJSONResponse(w, http.StatusOK, response)
}

// GetSellerOrders retrieves orders for a seller
func (h *OrderHandler) GetSellerOrders(w http.ResponseWriter, r *http.Request) {
	// Get user ID from context (assuming authentication middleware has set it)
	userID, ok := r.Context().Value("user_id").(uuid.UUID)
	if !ok {
		sendErrorResponse(w, http.StatusUnauthorized, service.ErrUnauthorized, "Authentication required")
		return
	}

	// Check if user is a seller
	userRole, ok := r.Context().Value("user_role").(string)
	if !ok || userRole != "seller" {
		sendErrorResponse(w, http.StatusForbidden, service.ErrUnauthorized, "Only sellers can access their orders")
		return
	}

	// Parse pagination parameters
	page := 1
	limit := 10

	if pageStr := r.URL.Query().Get("page"); pageStr != "" {
		if p, err := strconv.Atoi(pageStr); err == nil && p > 0 {
			page = p
		}
	}

	if limitStr := r.URL.Query().Get("limit"); limitStr != "" {
		if l, err := strconv.Atoi(limitStr); err == nil && l > 0 && l <= 100 {
			limit = l
		}
	}

	orders, total, err := h.orderService.GetBySeller(r.Context(), userID, page, limit)
	if err != nil {
		switch err {
		case service.ErrUserNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "Seller not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to retrieve orders")
		}
		return
	}

	// Create paginated response
	response := map[string]interface{}{
		"orders":      orders,
		"total":       total,
		"page":        page,
		"limit":       limit,
		"total_pages": (total + limit - 1) / limit,
	}

	sendJSONResponse(w, http.StatusOK, response)
}

// UpdateOrderStatus updates the status of an order
func (h *OrderHandler) UpdateOrderStatus(w http.ResponseWriter, r *http.Request) {
	// Get user ID from context (assuming authentication middleware has set it)
	userID, ok := r.Context().Value("user_id").(uuid.UUID)
	if !ok {
		sendErrorResponse(w, http.StatusUnauthorized, service.ErrUnauthorized, "Authentication required")
		return
	}

	vars := mux.Vars(r)
	idStr, ok := vars["id"]
	if !ok {
		sendErrorResponse(w, http.StatusBadRequest, nil, "Order ID is required")
		return
	}

	id, err := uuid.Parse(idStr)
	if err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid order ID format")
		return
	}

	var req domain.UpdateOrderStatusRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid request body")
		return
	}

	// Get the order to verify permissions
	order, err := h.orderService.GetByID(r.Context(), id)
	if err != nil {
		switch err {
		case service.ErrOrderNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "Order not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to retrieve order")
		}
		return
	}

	// Check permissions based on the status change
	isAdmin := r.Context().Value("user_role") == "admin"

	// Only seller can update status to accepted, shipped, or delivered
	// Only customer can update status to cancelled
	// Admin can update any status
	if !isAdmin {
		if (req.Status == "accepted" || req.Status == "shipped" || req.Status == "delivered") && order.SellerID != userID {
			sendErrorResponse(w, http.StatusForbidden, service.ErrUnauthorized, "Only the seller can update to this status")
			return
		}

		if req.Status == "cancelled" && order.CustomerID != userID {
			sendErrorResponse(w, http.StatusForbidden, service.ErrUnauthorized, "Only the customer can cancel the order")
			return
		}
	}

	// Create updates map
	updates := map[string]any{
		"status": req.Status,
	}

	if err := h.orderService.Update(r.Context(), id, updates); err != nil {
		switch err {
		case service.ErrOrderNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "Order not found")
		case service.ErrInvalidInput:
			sendErrorResponse(w, http.StatusBadRequest, err, "Invalid status value")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to update order status")
		}
		return
	}

	sendJSONResponse(w, http.StatusOK, map[string]string{
		"message": "Order status updated successfully",
	})
}

// DeleteOrder deletes an order
func (h *OrderHandler) DeleteOrder(w http.ResponseWriter, r *http.Request) {
	// Get user ID from context (assuming authentication middleware has set it)
	userID, ok := r.Context().Value("user_id").(uuid.UUID)
	if !ok {
		sendErrorResponse(w, http.StatusUnauthorized, service.ErrUnauthorized, "Authentication required")
		return
	}

	// Check if user is an admin
	isAdmin := r.Context().Value("user_role") == "admin"
	if !isAdmin {
		sendErrorResponse(w, http.StatusForbidden, service.ErrUnauthorized, "Only admins can delete orders")
		return
	}

	vars := mux.Vars(r)
	idStr, ok := vars["id"]
	if !ok {
		sendErrorResponse(w, http.StatusBadRequest, nil, "Order ID is required")
		return
	}

	id, err := uuid.Parse(idStr)
	if err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid order ID format")
		return
	}

	if err := h.orderService.Delete(r.Context(), id); err != nil {
		switch err {
		case service.ErrOrderNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "Order not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to delete order")
		}
		return
	}

	sendJSONResponse(w, http.StatusOK, map[string]string{
		"message": "Order deleted successfully",
	})
}

// RegisterRoutes registers order routes
func (h *OrderHandler) RegisterRoutes(router *mux.Router) {
	router.HandleFunc("/orders", h.CreateOrder).Methods("POST")
	router.HandleFunc("/orders/{id}", h.GetOrderByID).Methods("GET")
	router.HandleFunc("/orders/{id}/status", h.UpdateOrderStatus).Methods("PUT")
	router.HandleFunc("/orders/{id}", h.DeleteOrder).Methods("DELETE")
	router.HandleFunc("/customer/orders", h.GetCustomerOrders).Methods("GET")
	router.HandleFunc("/seller/orders", h.GetSellerOrders).Methods("GET")
}
