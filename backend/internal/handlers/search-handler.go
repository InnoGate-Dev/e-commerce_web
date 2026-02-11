package handlers

import (
	"ecommce-backend/internal/gateway"
	pb "ecommce-backend/internal/proto"
	"encoding/json"
	"net/http"
	"strconv"

	"github.com/gorilla/mux"
)

// SearchHandler handles search-related HTTP requests
type SearchHandler struct {
	searchClient *gateway.SearchClient
}

// NewSearchHandler creates a new search handler
func NewSearchHandler(searchClient *gateway.SearchClient) *SearchHandler {
	return &SearchHandler{
		searchClient: searchClient,
	}
}

// RegisterSearchRoutes registers search routes (public)
func (h *SearchHandler) RegisterSearchRoutes(router *mux.Router) {
	router.HandleFunc("/v1/search", h.SearchProducts).Methods("GET", "OPTIONS")
	router.HandleFunc("/v1/search/shops", h.SearchShops).Methods("GET", "OPTIONS")
	router.HandleFunc("/v1/search/requirements", h.SearchRequirements).Methods("GET", "OPTIONS")
}

// convertProtoToJSON converts protobuf SearchResponse to JSON-friendly format
func convertProtoToJSON(protoResp *pb.SearchResponse) map[string]interface{} {
	results := make([]map[string]interface{}, 0, len(protoResp.Results))
	for _, result := range protoResp.Results {
		item := map[string]interface{}{
			"id":          result.Id,
			"name":        result.Name,
			"description": result.Description,
		}
		if result.Price > 0 {
			item["price"] = result.Price
		}
		if result.ImageUrl != "" {
			item["image_url"] = result.ImageUrl
		}
		results = append(results, item)
	}

	return map[string]interface{}{
		"results":           results,
		"total_hits":        protoResp.TotalHits,
		"processing_time_ms": protoResp.ProcessingTimeMs,
	}
}

// SearchProducts handles product search requests
func (h *SearchHandler) SearchProducts(w http.ResponseWriter, r *http.Request) {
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

	searchResp, err := h.searchClient.SearchProducts(r.Context(), query, limit)
	if err != nil {
		http.Error(w, "Failed to search products: "+err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(convertProtoToJSON(searchResp))
}

// SearchShops handles shop search requests
func (h *SearchHandler) SearchShops(w http.ResponseWriter, r *http.Request) {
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

	searchResp, err := h.searchClient.SearchShops(r.Context(), query, limit)
	if err != nil {
		http.Error(w, "Failed to search shops: "+err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(convertProtoToJSON(searchResp))
}

// SearchRequirements handles requirement search requests
func (h *SearchHandler) SearchRequirements(w http.ResponseWriter, r *http.Request) {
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

	searchResp, err := h.searchClient.SearchRequirements(r.Context(), query, limit)
	if err != nil {
		http.Error(w, "Failed to search requirements: "+err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(convertProtoToJSON(searchResp))
}
