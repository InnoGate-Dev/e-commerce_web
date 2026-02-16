package handlers

import (
	"ecommce-backend/internal/service"
	"encoding/json"
	"net/http"
	"strconv"
	"time"

	"github.com/gorilla/mux"
)

// SearchHandler handles search-related HTTP requests
type SearchHandler struct {
	productService     *service.ProductService
	shopService        *service.ShopService
	requirementService *service.RequirementService
}

// NewSearchHandler creates a new search handler
func NewSearchHandler(productService *service.ProductService, shopService *service.ShopService, requirementService *service.RequirementService) *SearchHandler {
	return &SearchHandler{
		productService:     productService,
		shopService:        shopService,
		requirementService: requirementService,
	}
}

// RegisterSearchRoutes registers search routes (public)
func (h *SearchHandler) RegisterSearchRoutes(router *mux.Router) {
	router.HandleFunc("/v1/search", h.SearchProducts).Methods("GET", "OPTIONS")
	router.HandleFunc("/v1/search/shops", h.SearchShops).Methods("GET", "OPTIONS")
	router.HandleFunc("/v1/search/requirements", h.SearchRequirements).Methods("GET", "OPTIONS")
}

// SearchProducts handles product search requests
func (h *SearchHandler) SearchProducts(w http.ResponseWriter, r *http.Request) {
	start := time.Now()
	query := r.URL.Query().Get("q")
	if query == "" {
		http.Error(w, "Query parameter 'q' is required", http.StatusBadRequest)
		return
	}

	limitStr := r.URL.Query().Get("limit")
	limit := 20 // default limit
	if limitStr != "" {
		if parsedLimit, err := strconv.Atoi(limitStr); err == nil && parsedLimit > 0 {
			limit = parsedLimit
		}
	}

	products, total, err := h.productService.Search(r.Context(), query, limit)
	if err != nil {
		http.Error(w, "Failed to search products: "+err.Error(), http.StatusInternalServerError)
		return
	}

	// Transform products to match frontend expectations
	results := make([]map[string]interface{}, 0, len(products))
	for _, p := range products {
		price := 0.0
		if p.RetailPrice != nil {
			price = *p.RetailPrice
		} else if p.WholesalePrice != nil {
			price = *p.WholesalePrice
		}

		item := map[string]interface{}{
			"id":          p.ID,
			"name":        p.Name,
			"description": "",
			"price":       price,
			"image_url":   "",
		}

		if p.Description != nil {
			item["description"] = *p.Description
		}
		if len(p.Images) > 0 {
			item["image_url"] = p.Images[0]
		}
		results = append(results, item)
	}

	response := map[string]interface{}{
		"results":            results,
		"total_hits":         total,
		"processing_time_ms": time.Since(start).Milliseconds(),
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(response)
}

// SearchShops handles shop search requests
func (h *SearchHandler) SearchShops(w http.ResponseWriter, r *http.Request) {
	start := time.Now()
	query := r.URL.Query().Get("q")
	if query == "" {
		http.Error(w, "Query parameter 'q' is required", http.StatusBadRequest)
		return
	}

	limitStr := r.URL.Query().Get("limit")
	limit := 20 // default limit
	if limitStr != "" {
		if parsedLimit, err := strconv.Atoi(limitStr); err == nil && parsedLimit > 0 {
			limit = parsedLimit
		}
	}

	shops, total, err := h.shopService.Search(r.Context(), query, limit)
	if err != nil {
		http.Error(w, "Failed to search shops: "+err.Error(), http.StatusInternalServerError)
		return
	}

	// Transform shops to match frontend expectations (though shop structure might be compatible, explicit mapping is safer)
	results := make([]map[string]interface{}, 0, len(shops))
	for _, s := range shops {
		item := map[string]interface{}{
			"id":          s.ID,
			"name":        s.ShopName,
			"description": "",
			"image_url":   "",
		}

		if s.Description != nil {
			item["description"] = *s.Description
		}
		if s.Logo != nil {
			// Frontend might use Logo or Banner as image_url, or ShopCard handles it.
			// Looking at ShopCard, it uses `shop.name` and `shop.description`. It doesn't seem to use image_url explicitly in the card render logic provided in snippet, 
			// but proper mapping helps.
			// Actually ShopCard in GlobalSearch.tsx doesn't show image, just name and description.
			// But let's keep consistent ID/Name mapping.
			// Shop struct has ShopName, frontend expects Name.
			// Wait, frontend ShopSearchResult has `name`. Backend Shop has `ShopName`.
		}
		results = append(results, item)
	}

	response := map[string]interface{}{
		"results":            results,
		"total_hits":         total,
		"processing_time_ms": time.Since(start).Milliseconds(),
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(response)
}

// SearchRequirements handles requirement search requests
func (h *SearchHandler) SearchRequirements(w http.ResponseWriter, r *http.Request) {
	start := time.Now()
	query := r.URL.Query().Get("q")
	if query == "" {
		http.Error(w, "Query parameter 'q' is required", http.StatusBadRequest)
		return
	}

	limitStr := r.URL.Query().Get("limit")
	limit := 20 // default limit
	if limitStr != "" {
		if parsedLimit, err := strconv.Atoi(limitStr); err == nil && parsedLimit > 0 {
			limit = parsedLimit
		}
	}

	requirements, total, err := h.requirementService.Search(r.Context(), query, limit)
	if err != nil {
		http.Error(w, "Failed to search requirements: "+err.Error(), http.StatusInternalServerError)
		return
	}

	response := map[string]interface{}{
		"results":            requirements, // Requirements match domain structure mostly, but let's check
		"total_hits":         total,
		"processing_time_ms": time.Since(start).Milliseconds(),
	}

	// Requirement struct fields are json:"name", "description" etc. which matches frontend Requirement interface.
	// So direct return is fine for requirements.

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(response)
}
