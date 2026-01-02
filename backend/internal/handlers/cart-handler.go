package handlers

import (
	"encoding/json"
	"net/http"

	"ecommce-backend/internal/domain"
	"ecommce-backend/internal/middleware"
	"ecommce-backend/internal/service"

	"github.com/google/uuid"
	"github.com/gorilla/mux"
)

type CartHandlers struct {
	cartService *service.CartService
}

// NewCartHandlers creates a new cart handlers instance
func NewCartHandlers(cartService *service.CartService) *CartHandlers {
	return &CartHandlers{
		cartService: cartService,
	}
}

// AddToCart handles adding a product to cart
func (h *CartHandlers) AddToCart(w http.ResponseWriter, r *http.Request) {
	userID, ok := middleware.GetUserID(r)
	if !ok {
		sendErrorResponse(w, http.StatusUnauthorized, nil, "User not authenticated")
		return
	}

	var req domain.AddToCartRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid request body")
		return
	}

	if err := h.cartService.AddToCart(r.Context(), userID, req.ProductID, req.Quantity); err != nil {
		switch err {
		case service.ErrInvalidInput:
			sendErrorResponse(w, http.StatusBadRequest, err, "Invalid input")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to add item to cart")
		}
		return
	}

	sendJSONResponse(w, http.StatusOK, map[string]string{
		"message": "Item added to cart successfully",
	})
}

// GetCart handles retrieving the user's cart
func (h *CartHandlers) GetCart(w http.ResponseWriter, r *http.Request) {
	userID, ok := middleware.GetUserID(r)
	if !ok {
		sendErrorResponse(w, http.StatusUnauthorized, nil, "User not authenticated")
		return
	}

	cart, err := h.cartService.GetUserCart(r.Context(), userID)
	if err != nil {
		sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to get cart")
		return
	}

	sendJSONResponse(w, http.StatusOK, cart)
}

// UpdateCartItem handles updating a cart item's quantity
func (h *CartHandlers) UpdateCartItem(w http.ResponseWriter, r *http.Request) {
	userID, ok := middleware.GetUserID(r)
	if !ok {
		sendErrorResponse(w, http.StatusUnauthorized, nil, "User not authenticated")
		return
	}

	vars := mux.Vars(r)
	cartItemIDStr, ok := vars["id"]
	if !ok {
		sendErrorResponse(w, http.StatusBadRequest, nil, "Cart item ID is required")
		return
	}

	cartItemID, err := uuid.Parse(cartItemIDStr)
	if err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid cart item ID format")
		return
	}

	var req domain.UpdateCartItemRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid request body")
		return
	}

	if err := h.cartService.UpdateCartItem(r.Context(), cartItemID, userID, req.Quantity); err != nil {
		switch err {
		case service.ErrInvalidInput:
			sendErrorResponse(w, http.StatusBadRequest, err, "Invalid input")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to update cart item")
		}
		return
	}

	sendJSONResponse(w, http.StatusOK, map[string]string{
		"message": "Cart item updated successfully",
	})
}

// RemoveFromCart handles removing an item from the cart
func (h *CartHandlers) RemoveFromCart(w http.ResponseWriter, r *http.Request) {
	userID, ok := middleware.GetUserID(r)
	if !ok {
		sendErrorResponse(w, http.StatusUnauthorized, nil, "User not authenticated")
		return
	}

	vars := mux.Vars(r)
	cartItemIDStr, ok := vars["id"]
	if !ok {
		sendErrorResponse(w, http.StatusBadRequest, nil, "Cart item ID is required")
		return
	}

	cartItemID, err := uuid.Parse(cartItemIDStr)
	if err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid cart item ID format")
		return
	}

	if err := h.cartService.RemoveFromCart(r.Context(), cartItemID, userID); err != nil {
		switch err {
		case service.ErrInvalidInput:
			sendErrorResponse(w, http.StatusBadRequest, err, "Invalid input")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to remove cart item")
		}
		return
	}

	sendJSONResponse(w, http.StatusOK, map[string]string{
		"message": "Item removed from cart successfully",
	})
}

// ClearCart handles clearing all items from the user's cart
func (h *CartHandlers) ClearCart(w http.ResponseWriter, r *http.Request) {
	userID, ok := middleware.GetUserID(r)
	if !ok {
		sendErrorResponse(w, http.StatusUnauthorized, nil, "User not authenticated")
		return
	}

	if err := h.cartService.ClearCart(r.Context(), userID); err != nil {
		switch err {
		case service.ErrInvalidInput:
			sendErrorResponse(w, http.StatusBadRequest, err, "Invalid input")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to clear cart")
		}
		return
	}

	sendJSONResponse(w, http.StatusOK, map[string]string{
		"message": "Cart cleared successfully",
	})
}

// RegisterProtectedRoutes registers cart routes that require authentication
func (h *CartHandlers) RegisterProtectedRoutes(router *mux.Router) {
	router.HandleFunc("/cart", h.AddToCart).Methods("POST", "OPTIONS")
	router.HandleFunc("/cart", h.GetCart).Methods("GET", "OPTIONS")
	router.HandleFunc("/cart/{id}", h.UpdateCartItem).Methods("PUT", "OPTIONS")
	router.HandleFunc("/cart/{id}", h.RemoveFromCart).Methods("DELETE", "OPTIONS")
	router.HandleFunc("/cart/clear", h.ClearCart).Methods("DELETE", "OPTIONS")
}
