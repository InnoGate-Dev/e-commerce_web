package handlers

import (
	"encoding/json"
	"log"
	"net/http"
	"strconv"
	"strings"

	"ecommce-backend/internal/domain"
	"ecommce-backend/internal/gateway"
	"ecommce-backend/internal/middleware"
	"ecommce-backend/internal/rabbitmq"
	"ecommce-backend/internal/service"

	"github.com/google/uuid"
	"github.com/gorilla/mux"
)

// ShopHandler handles HTTP requests for shop operations
type ShopHandler struct {
	shopService *service.ShopService
	fileService *service.FileService
	rabbitClient *rabbitmq.Client
	shopClient *gateway.ShopClient
}

// NewShopHandler creates a new ShopHandler instance
func NewShopHandler(shopService *service.ShopService, fileService *service.FileService, rabbitClient *rabbitmq.Client, shopClient *gateway.ShopClient) *ShopHandler {
	return &ShopHandler{
		shopService: shopService,
		fileService: fileService,
		rabbitClient: rabbitClient,
		shopClient: shopClient,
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

	// Parse multipart form data (max 10MB)
	if err := r.ParseMultipartForm(10 << 20); err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Failed to parse form data")
		return
	}

	// Create request from form data
	name := r.FormValue("name")
	description := r.FormValue("description")

	req := domain.CreateShopRequest{
		Name: name,
	}
	if description != "" {
		req.Description = &description
	}

	// Handle logo image upload
	var logoPath string
	logoFile, logoHeader, err := r.FormFile("logo")
	if err == nil {
		defer logoFile.Close()
		logoImageInfo, err := h.fileService.SaveLogoImage(logoFile, logoHeader)
		if err != nil {
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to save logo image")
			return
		}
		// Store the object path (e.g., "business_logo/filename.jpg") instead of signed URL
		logoPath = logoImageInfo.Path
		req.Logo = &logoPath
	}

	// Handle banner image upload
	var bannerPath string
	bannerFile, bannerHeader, err := r.FormFile("banner")
	if err == nil {
		defer bannerFile.Close()
		bannerImageInfo, err := h.fileService.SaveBannerImage(bannerFile, bannerHeader)
		if err != nil {
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to save banner image")
			return
		}
		// Store the object path (e.g., "business_banner/filename.jpg") instead of signed URL
		bannerPath = bannerImageInfo.Path
		req.Banner = &bannerPath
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

	// Notify the gateway
	if h.shopClient != nil {
		if err := h.shopClient.NotifyShopCreated(shop); err != nil {
			log.Printf("[WARNING] Failed to notify gateway about shop creation: %v", err)
		}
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
		log.Printf("Failed to get user shops: %v", err)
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

	// Get current shop to check for existing images
	currentShop, err := h.shopService.GetShop(r.Context(), id)
	if err != nil {
		sendErrorResponse(w, http.StatusNotFound, err, "Shop not found")
		return
	}

	// Verify shop belongs to seller
	if currentShop.SellerID != userID {
		sendErrorResponse(w, http.StatusForbidden, nil, "You do not have permission to update this shop")
		return
	}

	var req domain.UpdateShopRequest

	// Check Content-Type to determine how to parse the request
	contentType := r.Header.Get("Content-Type")

	if strings.HasPrefix(contentType, "multipart/form-data") {
		// Handle multipart form data (with file uploads)
		if err := r.ParseMultipartForm(10 << 20); err != nil { // 10MB max
			sendErrorResponse(w, http.StatusBadRequest, err, "Failed to parse form data")
			return
		}

		// Parse form values
		name := r.FormValue("name")
		description := r.FormValue("description")
		status := r.FormValue("status")

		if name != "" {
			req.Name = &name
		}
		if description != "" {
			req.Description = &description
		}
		if status != "" {
			req.Status = &status
		}

		// Handle logo upload
		logoFile, logoHeader, err := r.FormFile("logo")
		if err == nil {
			defer logoFile.Close()

			// Delete old logo before uploading new one
			if currentShop.Logo != nil && *currentShop.Logo != "" {
				if err := h.fileService.DeleteImageFromGCS(*currentShop.Logo); err != nil {
					log.Printf("[WARNING] Failed to delete old logo: %v\n", err)
				}
			}

			logoImageInfo, err := h.fileService.SaveLogoImage(logoFile, logoHeader)
			if err != nil {
				sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to save logo image")
				return
			}
			// Store the object path
			logoPath := logoImageInfo.Path
			req.Logo = &logoPath
		}

		// Handle banner upload
		bannerFile, bannerHeader, err := r.FormFile("banner")
		if err == nil {
			defer bannerFile.Close()

			// Delete old banner before uploading new one
			if currentShop.Banner != nil && *currentShop.Banner != "" {
				if err := h.fileService.DeleteImageFromGCS(*currentShop.Banner); err != nil {
					log.Printf("[WARNING] Failed to delete old banner: %v\n", err)
				}
			}

			bannerImageInfo, err := h.fileService.SaveBannerImage(bannerFile, bannerHeader)
			if err != nil {
				sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to save banner image")
				return
			}
			// Store the object path
			bannerPath := bannerImageInfo.Path
			req.Banner = &bannerPath
		}
	} else {
		// Handle JSON request (text-only updates)
		if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
			sendErrorResponse(w, http.StatusBadRequest, err, "Invalid request body")
			return
		}
	}

	if err := h.shopService.UpdateShop(r.Context(), id, userID, req); err != nil {
		if err.Error() == "unauthorized: shop does not belong to seller" {
			sendErrorResponse(w, http.StatusForbidden, err, "You do not have permission to update this shop")
			return
		}
		sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to update shop")
		return
	}

	// Notify the gateway
	if h.shopClient != nil {
		updatedShop, err := h.shopService.GetShop(r.Context(), id)
		if err == nil {
			if err := h.shopClient.NotifyShopUpdated(updatedShop); err != nil {
				log.Printf("[WARNING] Failed to notify gateway about shop update: %v", err)
			}
		}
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

	// Notify the gateway
	if h.shopClient != nil {
		if err := h.shopClient.NotifyShopDeleted(id.String()); err != nil {
			log.Printf("[WARNING] Failed to notify gateway about shop deletion: %v", err)
		}
	}

	sendJSONResponse(w, http.StatusOK, map[string]string{
		"message": "Shop deleted successfully",
	})
}

// GetRecommendedShops handles fetching shop recommendations
func (h *ShopHandler) GetRecommendedShops(w http.ResponseWriter, r *http.Request) {
	userID, ok := middleware.GetUserIDFromContext(r.Context())
	if !ok {
		// For unauthenticated users, we might want to return popular shops instead?
		// For now, require auth
		sendErrorResponse(w, http.StatusUnauthorized, nil, "Authentication required")
		return
	}

	limit := 10
	if limitStr := r.URL.Query().Get("limit"); limitStr != "" {
		if l, err := strconv.Atoi(limitStr); err == nil && l > 0 {
			limit = l
		}
	}

	if h.rabbitClient == nil {
		sendErrorResponse(w, http.StatusServiceUnavailable, nil, "Recommendation service unavailable")
		return
	}

	shopIDs, err := h.rabbitClient.GetRecommendations(userID.String(), limit, "shop")
	if err != nil {
		log.Printf("Failed to get shop recommendations: %v", err)
		sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to fetch recommendations")
		return
	}

	sendJSONResponse(w, http.StatusOK, map[string]interface{}{
		"recommendations": shopIDs,
	})
}

// RegisterPublicShopRoutes registers public shop-related routes
func (h *ShopHandler) RegisterPublicShopRoutes(router *mux.Router) {
	router.HandleFunc("/shops", h.GetAllShops).Methods("GET", "OPTIONS")
	router.HandleFunc("/shops/{id:[0-9a-fA-F\\-]+}", h.GetShop).Methods("GET", "OPTIONS")
}

// RegisterProtectedShopRoutes registers protected shop-related routes
func (h *ShopHandler) RegisterProtectedShopRoutes(router *mux.Router) {
	router.HandleFunc("/shops", h.CreateShop).Methods("POST", "OPTIONS")
	router.HandleFunc("/shops/my-shops", h.GetUserShops).Methods("GET", "OPTIONS")
	router.HandleFunc("/shops/{id:[0-9a-fA-F\\-]+}", h.UpdateShop).Methods("PUT", "OPTIONS")
	router.HandleFunc("/shops/{id:[0-9a-fA-F\\-]+}", h.DeleteShop).Methods("DELETE", "OPTIONS")
	router.HandleFunc("/recommendations/shops", h.GetRecommendedShops).Methods("GET", "OPTIONS")
}

// RegisterShopRoutes registers all shop-related routes (deprecated - use RegisterPublicShopRoutes and RegisterProtectedShopRoutes)
func (h *ShopHandler) RegisterShopRoutes(router *mux.Router) {
	router.HandleFunc("/shops", h.CreateShop).Methods("POST", "OPTIONS")
	router.HandleFunc("/shops", h.GetAllShops).Methods("GET", "OPTIONS")
	router.HandleFunc("/shops/my-shops", h.GetUserShops).Methods("GET", "OPTIONS")
	router.HandleFunc("/shops/{id:[0-9a-fA-F\\-]+}", h.GetShop).Methods("GET", "OPTIONS")
	router.HandleFunc("/shops/{id:[0-9a-fA-F\\-]+}", h.UpdateShop).Methods("PUT", "OPTIONS")
	router.HandleFunc("/shops/{id:[0-9a-fA-F\\-]+}", h.DeleteShop).Methods("DELETE", "OPTIONS")
	router.HandleFunc("/recommendations/shops", h.GetRecommendedShops).Methods("GET", "OPTIONS")
}
