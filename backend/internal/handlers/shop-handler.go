package handlers

import (
	"encoding/json"
	"net/http"
	"strconv"

	"ecommce-backend/internal/domain"
	"ecommce-backend/internal/middleware"
	"ecommce-backend/internal/service"

	"github.com/google/uuid"
	"github.com/gorilla/mux"
)

// ShopHandler handles HTTP requests for shop operations
type ShopHandler struct {
	shopService *service.ShopService
}

// NewShopHandler creates a new ShopHandler instance
func NewShopHandler(shopService *service.ShopService) *ShopHandler {
	return &ShopHandler{
		shopService: shopService,
	}
}

// CreateShop handles shop creation
func (h *ShopHandler) CreateShop(w http.ResponseWriter, r *http.Request) {
	// Get authenticated user ID from context
	userID, ok := middleware.GetUserIDFromContext(r.Context())
	if !ok {
		sendErrorResponse(w, http.StatusUnauthorized, nil, "Unauthorized")
		return
	}

	var req domain.CreateShopRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid request body")
		return
	}

	shop, err := h.shopService.CreateShop(r.Context(), userID, req)
	if err != nil {
		switch err {
		case service.ErrInvalidInput:
			sendErrorResponse(w, http.StatusBadRequest, err, "Shop name is required")
		case service.ErrUserNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "User not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to create shop")
		}
		return
	}

	sendJSONResponse(w, http.StatusCreated, map[string]interface{}{
		"message": "Shop created successfully",
		"shop":    shop,
	})
}

// GetShop handles getting a shop by ID
func (h *ShopHandler) GetShop(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	idStr, ok := vars["id"]
	if !ok {
		sendErrorResponse(w, http.StatusBadRequest, nil, "Shop ID is required")
		return
	}

	id, err := uuid.Parse(idStr)
	if err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid shop ID format")
		return
	}

	shop, err := h.shopService.GetShop(r.Context(), id)
	if err != nil {
		sendErrorResponse(w, http.StatusNotFound, err, "Shop not found")
		return
	}

	sendJSONResponse(w, http.StatusOK, shop)
}

// GetUserShops handles getting all shops for the authenticated user
func (h *ShopHandler) GetUserShops(w http.ResponseWriter, r *http.Request) {
	// Get authenticated user ID from context
	userID, ok := middleware.GetUserIDFromContext(r.Context())
	if !ok {
		sendErrorResponse(w, http.StatusUnauthorized, nil, "Unauthorized")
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

	shops, total, err := h.shopService.GetUserShops(r.Context(), userID, page, limit)
	if err != nil {
		sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to get shops")
		return
	}

	totalPages := (total + limit - 1) / limit
	sendJSONResponse(w, http.StatusOK, map[string]interface{}{
		"shops":       shops,
		"total":       total,
		"page":        page,
		"limit":       limit,
		"total_pages": totalPages,
	})
}

// GetAllShops handles getting all shops with filtering
func (h *ShopHandler) GetAllShops(w http.ResponseWriter, r *http.Request) {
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

	// Parse filter parameters
	filter := domain.ShopFilter{
		Page:  page,
		Limit: limit,
	}

	if search := r.URL.Query().Get("search"); search != "" {
		filter.Search = &search
	}
	if status := r.URL.Query().Get("status"); status != "" {
		filter.Status = &status
	}

	shops, total, err := h.shopService.GetAllShops(r.Context(), filter)
	if err != nil {
		sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to get shops")
		return
	}

	totalPages := (total + limit - 1) / limit
	sendJSONResponse(w, http.StatusOK, map[string]interface{}{
		"shops":       shops,
		"total":       total,
		"page":        page,
		"limit":       limit,
		"total_pages": totalPages,
	})
}

// UpdateShop handles shop updates
func (h *ShopHandler) UpdateShop(w http.ResponseWriter, r *http.Request) {
	// Get authenticated user ID from context
	userID, ok := middleware.GetUserIDFromContext(r.Context())
	if !ok {
		sendErrorResponse(w, http.StatusUnauthorized, nil, "Unauthorized")
		return
	}

	vars := mux.Vars(r)
	idStr, ok := vars["id"]
	if !ok {
		sendErrorResponse(w, http.StatusBadRequest, nil, "Shop ID is required")
		return
	}

	id, err := uuid.Parse(idStr)
	if err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid shop ID format")
		return
	}

	var req domain.UpdateShopRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid request body")
		return
	}

	if err := h.shopService.UpdateShop(r.Context(), id, userID, req); err != nil {
		if err.Error() == "unauthorized: shop does not belong to seller" {
			sendErrorResponse(w, http.StatusForbidden, err, "You do not have permission to update this shop")
			return
		}
		sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to update shop")
		return
	}

	sendJSONResponse(w, http.StatusOK, map[string]string{
		"message": "Shop updated successfully",
	})
}

// DeleteShop handles shop deletion
func (h *ShopHandler) DeleteShop(w http.ResponseWriter, r *http.Request) {
	// Get authenticated user ID from context
	userID, ok := middleware.GetUserIDFromContext(r.Context())
	if !ok {
		sendErrorResponse(w, http.StatusUnauthorized, nil, "Unauthorized")
		return
	}

	vars := mux.Vars(r)
	idStr, ok := vars["id"]
	if !ok {
		sendErrorResponse(w, http.StatusBadRequest, nil, "Shop ID is required")
		return
	}

	id, err := uuid.Parse(idStr)
	if err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid shop ID format")
		return
	}

	if err := h.shopService.DeleteShop(r.Context(), id, userID); err != nil {
		if err.Error() == "unauthorized: shop does not belong to seller" {
			sendErrorResponse(w, http.StatusForbidden, err, "You do not have permission to delete this shop")
			return
		}
		sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to delete shop")
		return
	}

	sendJSONResponse(w, http.StatusOK, map[string]string{
		"message": "Shop deleted successfully",
	})
}

// RegisterShopRoutes registers shop-related routes
func (h *ShopHandler) RegisterShopRoutes(router *mux.Router) {
	router.HandleFunc("/shops", h.CreateShop).Methods("POST")
	router.HandleFunc("/shops", h.GetAllShops).Methods("GET")
	router.HandleFunc("/shops/my-shops", h.GetUserShops).Methods("GET")
	router.HandleFunc("/shops/{id}", h.GetShop).Methods("GET")
	router.HandleFunc("/shops/{id}", h.UpdateShop).Methods("PUT")
	router.HandleFunc("/shops/{id}", h.DeleteShop).Methods("DELETE")
}
