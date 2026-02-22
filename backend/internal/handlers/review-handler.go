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

// ReviewHandler handles HTTP requests for product review operations
type ReviewHandler struct {
	reviewService *service.ReviewService
}

// NewReviewHandler creates a new ReviewHandler instance
func NewReviewHandler(reviewService *service.ReviewService) *ReviewHandler {
	return &ReviewHandler{
		reviewService: reviewService,
	}
}

// CreateReview creates a new product review
func (h *ReviewHandler) CreateReview(w http.ResponseWriter, r *http.Request) {
	// Get user ID from context (assuming authentication middleware has set it)
	customerID, ok := r.Context().Value("user_id").(uuid.UUID)
	if !ok {
		sendErrorResponse(w, http.StatusUnauthorized, service.ErrUnauthorized, "Authentication required")
		return
	}

	vars := mux.Vars(r)
	productIDStr, ok := vars["product_id"]
	if !ok {
		sendErrorResponse(w, http.StatusBadRequest, nil, "Product ID is required")
		return
	}

	productID, err := uuid.Parse(productIDStr)
	if err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid product ID format")
		return
	}

	var req domain.CreateReviewRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid request body")
		return
	}

	// Create review domain object
	review := &domain.ProductReview{
		ID:         uuid.New(),
		ProductID:  productID,
		CustomerID: customerID,
		Rating:     req.Rating,
		Comment:    req.Comment,
	}

	if err := h.reviewService.Create(r.Context(), review); err != nil {
		switch err {
		case service.ErrInvalidInput:
			sendErrorResponse(w, http.StatusBadRequest, err, "Invalid review details")
		case service.ErrUserNotFound:
			sendErrorResponse(w, http.StatusBadRequest, err, "User not found")
		case service.ErrProductNotFound:
			sendErrorResponse(w, http.StatusBadRequest, err, "Product not found")
		case service.ErrProductOwner:
			sendErrorResponse(w, http.StatusForbidden, err, "Product owners cannot review their own products")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to create review")
		}
		return
	}

	// Return the created review
	sendJSONResponse(w, http.StatusCreated, review)
}

// GetReviewByID retrieves a review by ID
func (h *ReviewHandler) GetReviewByID(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	idStr, ok := vars["id"]
	if !ok {
		sendErrorResponse(w, http.StatusBadRequest, nil, "Review ID is required")
		return
	}

	id, err := uuid.Parse(idStr)
	if err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid review ID format")
		return
	}

	review, err := h.reviewService.GetByID(r.Context(), id)
	if err != nil {
		switch err {
		case service.ErrReviewNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "Review not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to retrieve review")
		}
		return
	}

	sendJSONResponse(w, http.StatusOK, review)
}

// GetProductReviews retrieves reviews for a product
func (h *ReviewHandler) GetProductReviews(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	productIDStr, ok := vars["product_id"]
	if !ok {
		sendErrorResponse(w, http.StatusBadRequest, nil, "Product ID is required")
		return
	}

	productID, err := uuid.Parse(productIDStr)
	if err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid product ID format")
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

	reviews, total, err := h.reviewService.GetByProduct(r.Context(), productID, page, limit)
	if err != nil {
		switch err {
		case service.ErrProductNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "Product not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to retrieve reviews")
		}
		return
	}

	// Create paginated response
	response := map[string]interface{}{
		"reviews":     reviews,
		"total":       total,
		"page":        page,
		"limit":       limit,
		"total_pages": (total + limit - 1) / limit,
	}

	sendJSONResponse(w, http.StatusOK, response)
}

// GetCustomerReviews retrieves reviews created by the authenticated customer
func (h *ReviewHandler) GetCustomerReviews(w http.ResponseWriter, r *http.Request) {
	customerID, ok := r.Context().Value("user_id").(uuid.UUID)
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

	reviews, total, err := h.reviewService.GetByCustomer(r.Context(), customerID, page, limit)
	if err != nil {
		switch err {
		case service.ErrUserNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "User not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to retrieve reviews")
		}
		return
	}

	// Create paginated response
	response := map[string]interface{}{
		"reviews":     reviews,
		"total":       total,
		"page":        page,
		"limit":       limit,
		"total_pages": (total + limit - 1) / limit,
	}

	sendJSONResponse(w, http.StatusOK, response)
}

// UpdateReview updates a review
func (h *ReviewHandler) UpdateReview(w http.ResponseWriter, r *http.Request) {
	// Get user ID from context (assuming authentication middleware has set it)
	userID, ok := r.Context().Value("user_id").(uuid.UUID)
	if !ok {
		sendErrorResponse(w, http.StatusUnauthorized, service.ErrUnauthorized, "Authentication required")
		return
	}

	vars := mux.Vars(r)
	idStr, ok := vars["id"]
	if !ok {
		sendErrorResponse(w, http.StatusBadRequest, nil, "Review ID is required")
		return
	}

	id, err := uuid.Parse(idStr)
	if err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid review ID format")
		return
	}

	// Verify the review belongs to the user
	review, err := h.reviewService.GetByID(r.Context(), id)
	if err != nil {
		switch err {
		case service.ErrReviewNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "Review not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to retrieve review")
		}
		return
	}

	// Check if user is the owner of the review or an admin
	isAdmin := r.Context().Value("user_role") == "admin"
	if review.CustomerID != userID && !isAdmin {
		sendErrorResponse(w, http.StatusForbidden, service.ErrUnauthorized, "You don't have permission to update this review")
		return
	}

	var req domain.UpdateReviewRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid request body")
		return
	}

	// Create updates map
	updates := make(map[string]any)
	if req.Rating != nil {
		updates["rating"] = *req.Rating
	}
	if req.Comment != nil {
		updates["comment"] = *req.Comment
	}

	if len(updates) == 0 {
		sendErrorResponse(w, http.StatusBadRequest, nil, "No fields to update")
		return
	}

	if err := h.reviewService.Update(r.Context(), id, updates); err != nil {
		switch err {
		case service.ErrReviewNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "Review not found")
		case service.ErrInvalidInput:
			sendErrorResponse(w, http.StatusBadRequest, err, "Invalid review details")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to update review")
		}
		return
	}

	sendJSONResponse(w, http.StatusOK, map[string]string{
		"message": "Review updated successfully",
	})
}

// DeleteReview deletes a review
func (h *ReviewHandler) DeleteReview(w http.ResponseWriter, r *http.Request) {
	// Get user ID from context (assuming authentication middleware has set it)
	userID, ok := r.Context().Value("user_id").(uuid.UUID)
	if !ok {
		sendErrorResponse(w, http.StatusUnauthorized, service.ErrUnauthorized, "Authentication required")
		return
	}

	vars := mux.Vars(r)
	idStr, ok := vars["id"]
	if !ok {
		sendErrorResponse(w, http.StatusBadRequest, nil, "Review ID is required")
		return
	}

	id, err := uuid.Parse(idStr)
	if err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid review ID format")
		return
	}

	// Verify the review belongs to the user
	review, err := h.reviewService.GetByID(r.Context(), id)
	if err != nil {
		switch err {
		case service.ErrReviewNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "Review not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to retrieve review")
		}
		return
	}

	// Check if user is the owner of the review or an admin
	isAdmin := r.Context().Value("user_role") == "admin"
	if review.CustomerID != userID && !isAdmin {
		sendErrorResponse(w, http.StatusForbidden, service.ErrUnauthorized, "You don't have permission to delete this review")
		return
	}

	if err := h.reviewService.Delete(r.Context(), id); err != nil {
		switch err {
		case service.ErrReviewNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "Review not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to delete review")
		}
		return
	}

	sendJSONResponse(w, http.StatusOK, map[string]string{
		"message": "Review deleted successfully",
	})
}

// RegisterPublicReviewRoutes registers review routes that don't require authentication (GET endpoints)
func (h *ReviewHandler) RegisterPublicReviewRoutes(router *mux.Router) {
	router.HandleFunc("/reviews/{id}", h.GetReviewByID).Methods("GET")
	router.HandleFunc("/products/{product_id}/reviews", h.GetProductReviews).Methods("GET")
}

// RegisterReviewRoutes registers review routes that require authentication (write operations)
func (h *ReviewHandler) RegisterReviewRoutes(router *mux.Router) {
	// Custom route for auth user to get their reviews
	router.HandleFunc("/users/me/reviews", h.GetCustomerReviews).Methods("GET")
	
	router.HandleFunc("/reviews/{id}", h.UpdateReview).Methods("PUT")
	router.HandleFunc("/reviews/{id}", h.DeleteReview).Methods("DELETE")
	router.HandleFunc("/products/{product_id}/reviews", h.CreateReview).Methods("POST")
}
