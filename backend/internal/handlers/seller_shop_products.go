package handlers

import (
	"fmt"
	"net/http"
	"strconv"

	"ecommce-backend/internal/domain"
	"ecommce-backend/internal/middleware"

	"github.com/google/uuid"
)

// GetSellerShopProducts retrieves shops and products from the authenticated seller's shops
func (h *ProductHandler) GetSellerShopProducts(w http.ResponseWriter, r *http.Request) {
	// Get authenticated user ID from context
	userID, ok := middleware.GetUserIDFromContext(r.Context())
	if !ok {
		sendErrorResponse(w, http.StatusUnauthorized, nil, "Unauthorized")
		return
	}

	// Parse pagination parameters
	page := 1
	limit := 50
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

	// Get seller's shops
	shops, _, err := h.shopService.GetUserShops(r.Context(), userID, 1, 100) // Get all shops (up to 100)
	if err != nil {
		fmt.Printf("[GetSellerShopProducts] ERROR: Failed to get shops: %v\n", err)
		sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to get shops")
		return
	}

	// If seller has no shops, return empty response
	if len(shops) == 0 {
		sendJSONResponse(w, http.StatusOK, map[string]interface{}{
			"shops":       []interface{}{},
			"products":    []interface{}{},
			"total":       0,
			"page":        page,
			"limit":       limit,
			"total_pages": 0,
		})
		return
	}

	// Extract shop IDs
	shopIDs := make([]uuid.UUID, len(shops))
	for i, shop := range shops {
		shopIDs[i] = shop.ID
	}

	// Get all products from these shops
	// We'll query products for each shop and combine them
	// This is simpler than modifying the repository to support IN clause
	allProducts := []*domain.Product{}
	totalCount := 0

	for _, shopID := range shopIDs {
		filter := domain.ProductFilter{
			ShopID: &shopID,
			Page:   1,
			Limit:  1000, // Get all products from this shop
		}
		products, count, err := h.productService.GetAll(r.Context(), filter)
		if err != nil {
			fmt.Printf("[GetSellerShopProducts] ERROR: Failed to get products for shop %s: %v\n", shopID, err)
			continue
		}
		allProducts = append(allProducts, products...)
		totalCount += count
	}

	// Apply pagination to combined results
	start := (page - 1) * limit
	end := start + limit
	if start > len(allProducts) {
		start = len(allProducts)
	}
	if end > len(allProducts) {
		end = len(allProducts)
	}

	paginatedProducts := allProducts[start:end]
	totalPages := (totalCount + limit - 1) / limit

	// Return response with both shops and products
	sendJSONResponse(w, http.StatusOK, map[string]interface{}{
		"shops":       shops,
		"products":    paginatedProducts,
		"total":       totalCount,
		"page":        page,
		"limit":       limit,
		"total_pages": totalPages,
	})
}
