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

// QuotationHandler handles HTTP requests for quotation operations
type QuotationHandler struct {
	quotationService *service.QuotationService
}

// NewQuotationHandler creates a new QuotationHandler instance
func NewQuotationHandler(quotationService *service.QuotationService) *QuotationHandler {
	return &QuotationHandler{
		quotationService: quotationService,
	}
}

// CreateQuotation creates a new quotation
func (h *QuotationHandler) CreateQuotation(w http.ResponseWriter, r *http.Request) {
	// Get user ID from context (assuming authentication middleware has set it)
	customerID, ok := r.Context().Value("user_id").(uuid.UUID)
	if !ok {
		sendErrorResponse(w, http.StatusUnauthorized, service.ErrUnauthorized, "Authentication required")
		return
	}

	// Check if user is a customer
	userRole, ok := r.Context().Value("user_role").(string)
	if !ok || userRole != "customer" {
		sendErrorResponse(w, http.StatusForbidden, service.ErrUnauthorized, "Only customers can create quotations")
		return
	}

	var req domain.CreateQuotationRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid request body")
		return
	}

	// Create quotation domain object
	quotation := &domain.Quotation{
		ID:         uuid.New(),
		ProductID:  req.ProductID,
		CustomerID: customerID,
		SellerID:   req.SellerID,
		Quantity:   req.Quantity,
		Location:   req.Location,
		QuoType:    req.QuoType,
		Price:      req.Price,
		Status:     "pending",
	}

	if err := h.quotationService.Create(r.Context(), quotation); err != nil {
		switch err {
		case service.ErrInvalidInput:
			sendErrorResponse(w, http.StatusBadRequest, err, "Invalid quotation details")
		case service.ErrUserNotFound:
			sendErrorResponse(w, http.StatusBadRequest, err, "User not found")
		case service.ErrProductNotFound:
			sendErrorResponse(w, http.StatusBadRequest, err, "Product not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to create quotation")
		}
		return
	}

	// Return the created quotation
	sendJSONResponse(w, http.StatusCreated, quotation)
}

// GetQuotationByID retrieves a quotation by ID
func (h *QuotationHandler) GetQuotationByID(w http.ResponseWriter, r *http.Request) {
	// Get user ID from context (assuming authentication middleware has set it)
	userID, ok := r.Context().Value("user_id").(uuid.UUID)
	if !ok {
		sendErrorResponse(w, http.StatusUnauthorized, service.ErrUnauthorized, "Authentication required")
		return
	}

	vars := mux.Vars(r)
	idStr, ok := vars["id"]
	if !ok {
		sendErrorResponse(w, http.StatusBadRequest, nil, "Quotation ID is required")
		return
	}

	id, err := uuid.Parse(idStr)
	if err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid quotation ID format")
		return
	}

	quotation, err := h.quotationService.GetByID(r.Context(), id)
	if err != nil {
		switch err {
		case service.ErrQuotationNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "Quotation not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to retrieve quotation")
		}
		return
	}

	// Check if user is associated with this quotation or is an admin
	isAdmin := r.Context().Value("user_role") == "admin"
	if quotation.CustomerID != userID && quotation.SellerID != userID && !isAdmin {
		sendErrorResponse(w, http.StatusForbidden, service.ErrUnauthorized, "You don't have permission to view this quotation")
		return
	}

	sendJSONResponse(w, http.StatusOK, quotation)
}

// GetCustomerQuotations retrieves quotations for a customer
func (h *QuotationHandler) GetCustomerQuotations(w http.ResponseWriter, r *http.Request) {
	// Get user ID from context (assuming authentication middleware has set it)
	userID, ok := r.Context().Value("user_id").(uuid.UUID)
	if !ok {
		sendErrorResponse(w, http.StatusUnauthorized, service.ErrUnauthorized, "Authentication required")
		return
	}

	// Check if user is a customer
	userRole, ok := r.Context().Value("user_role").(string)
	if !ok || userRole != "customer" {
		sendErrorResponse(w, http.StatusForbidden, service.ErrUnauthorized, "Only customers can access their quotations")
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

	quotations, total, err := h.quotationService.GetByCustomer(r.Context(), userID, page, limit)
	if err != nil {
		switch err {
		case service.ErrUserNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "Customer not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to retrieve quotations")
		}
		return
	}

	// Create paginated response
	response := map[string]interface{}{
		"quotations":  quotations,
		"total":       total,
		"page":        page,
		"limit":       limit,
		"total_pages": (total + limit - 1) / limit,
	}

	sendJSONResponse(w, http.StatusOK, response)
}

// GetSellerQuotations retrieves quotations for a seller
func (h *QuotationHandler) GetSellerQuotations(w http.ResponseWriter, r *http.Request) {
	// Get user ID from context (assuming authentication middleware has set it)
	userID, ok := r.Context().Value("user_id").(uuid.UUID)
	if !ok {
		sendErrorResponse(w, http.StatusUnauthorized, service.ErrUnauthorized, "Authentication required")
		return
	}

	// Check if user is a seller
	userRole, ok := r.Context().Value("user_role").(string)
	if !ok || userRole != "seller" {
		sendErrorResponse(w, http.StatusForbidden, service.ErrUnauthorized, "Only sellers can access their quotations")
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

	quotations, total, err := h.quotationService.GetBySeller(r.Context(), userID, page, limit)
	if err != nil {
		switch err {
		case service.ErrUserNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "Seller not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to retrieve quotations")
		}
		return
	}

	// Create paginated response
	response := map[string]interface{}{
		"quotations":  quotations,
		"total":       total,
		"page":        page,
		"limit":       limit,
		"total_pages": (total + limit - 1) / limit,
	}

	sendJSONResponse(w, http.StatusOK, response)
}

// UpdateQuotation updates a quotation (typically the seller responding with a price)
func (h *QuotationHandler) UpdateQuotation(w http.ResponseWriter, r *http.Request) {
	// Get user ID from context (assuming authentication middleware has set it)
	userID, ok := r.Context().Value("user_id").(uuid.UUID)
	if !ok {
		sendErrorResponse(w, http.StatusUnauthorized, service.ErrUnauthorized, "Authentication required")
		return
	}

	vars := mux.Vars(r)
	idStr, ok := vars["id"]
	if !ok {
		sendErrorResponse(w, http.StatusBadRequest, nil, "Quotation ID is required")
		return
	}

	id, err := uuid.Parse(idStr)
	if err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid quotation ID format")
		return
	}

	var req domain.UpdateQuotationRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid request body")
		return
	}

	// Get the quotation to verify permissions
	quotation, err := h.quotationService.GetByID(r.Context(), id)
	if err != nil {
		switch err {
		case service.ErrQuotationNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "Quotation not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to retrieve quotation")
		}
		return
	}

	// Check permissions based on the update type
	isAdmin := r.Context().Value("user_role") == "admin"
	userRole, _ := r.Context().Value("user_role").(string)

	// Create updates map
	updates := make(map[string]any)

	// Only seller can update price
	if req.Price != nil {
		if userRole != "seller" && !isAdmin {
			sendErrorResponse(w, http.StatusForbidden, service.ErrUnauthorized, "Only sellers can update price")
			return
		}

		if quotation.SellerID != userID && !isAdmin {
			sendErrorResponse(w, http.StatusForbidden, service.ErrUnauthorized, "You don't have permission to update this quotation")
			return
		}

		updates["price"] = *req.Price
	}

	// Status can be updated by both customer and seller depending on the value
	if req.Status != nil {
		// Sellers can set status to 'offered'
		if *req.Status == "offered" {
			if userRole != "seller" && !isAdmin {
				sendErrorResponse(w, http.StatusForbidden, service.ErrUnauthorized, "Only sellers can set status to offered")
				return
			}

			if quotation.SellerID != userID && !isAdmin {
				sendErrorResponse(w, http.StatusForbidden, service.ErrUnauthorized, "You don't have permission to update this quotation")
				return
			}
		}

		// Customers can set status to 'accepted' or 'rejected'
		if *req.Status == "accepted" || *req.Status == "rejected" {
			if userRole != "customer" && !isAdmin {
				sendErrorResponse(w, http.StatusForbidden, service.ErrUnauthorized, "Only customers can accept or reject quotations")
				return
			}

			if quotation.CustomerID != userID && !isAdmin {
				sendErrorResponse(w, http.StatusForbidden, service.ErrUnauthorized, "You don't have permission to update this quotation")
				return
			}
		}

		updates["status"] = *req.Status
	}

	if len(updates) == 0 {
		sendErrorResponse(w, http.StatusBadRequest, nil, "No fields to update")
		return
	}

	if err := h.quotationService.Update(r.Context(), id, updates); err != nil {
		switch err {
		case service.ErrQuotationNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "Quotation not found")
		case service.ErrInvalidInput:
			sendErrorResponse(w, http.StatusBadRequest, err, "Invalid input")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to update quotation")
		}
		return
	}

	sendJSONResponse(w, http.StatusOK, map[string]string{
		"message": "Quotation updated successfully",
	})
}

// AddQuotationComment adds a comment to a quotation
func (h *QuotationHandler) AddQuotationComment(w http.ResponseWriter, r *http.Request) {
	// Get user ID from context (assuming authentication middleware has set it)
	userID, ok := r.Context().Value("user_id").(uuid.UUID)
	if !ok {
		sendErrorResponse(w, http.StatusUnauthorized, service.ErrUnauthorized, "Authentication required")
		return
	}

	vars := mux.Vars(r)
	quotationIDStr, ok := vars["id"]
	if !ok {
		sendErrorResponse(w, http.StatusBadRequest, nil, "Quotation ID is required")
		return
	}

	quotationID, err := uuid.Parse(quotationIDStr)
	if err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid quotation ID format")
		return
	}

	// Verify the user is associated with this quotation
	quotation, err := h.quotationService.GetByID(r.Context(), quotationID)
	if err != nil {
		switch err {
		case service.ErrQuotationNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "Quotation not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to retrieve quotation")
		}
		return
	}

	// Check if user is associated with this quotation or is an admin
	isAdmin := r.Context().Value("user_role") == "admin"
	if quotation.CustomerID != userID && quotation.SellerID != userID && !isAdmin {
		sendErrorResponse(w, http.StatusForbidden, service.ErrUnauthorized, "You don't have permission to comment on this quotation")
		return
	}

	var req domain.CreateQuotationCommentRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid request body")
		return
	}

	comment := &domain.QuotationComment{
		ID:          uuid.New(),
		QuotationID: quotationID,
		UserID:      userID,
		Comment:     req.Comment,
	}

	if err := h.quotationService.CreateComment(r.Context(), comment); err != nil {
		switch err {
		case service.ErrInvalidInput:
			sendErrorResponse(w, http.StatusBadRequest, err, "Comment text is required")
		case service.ErrQuotationNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "Quotation not found")
		case service.ErrUserNotFound:
			sendErrorResponse(w, http.StatusBadRequest, err, "User not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to create comment")
		}
		return
	}

	sendJSONResponse(w, http.StatusCreated, comment)
}

// GetQuotationComments retrieves comments for a quotation
func (h *QuotationHandler) GetQuotationComments(w http.ResponseWriter, r *http.Request) {
	// Get user ID from context (assuming authentication middleware has set it)
	userID, ok := r.Context().Value("user_id").(uuid.UUID)
	if !ok {
		sendErrorResponse(w, http.StatusUnauthorized, service.ErrUnauthorized, "Authentication required")
		return
	}

	vars := mux.Vars(r)
	quotationIDStr, ok := vars["id"]
	if !ok {
		sendErrorResponse(w, http.StatusBadRequest, nil, "Quotation ID is required")
		return
	}

	quotationID, err := uuid.Parse(quotationIDStr)
	if err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid quotation ID format")
		return
	}

	// Verify the user is associated with this quotation
	quotation, err := h.quotationService.GetByID(r.Context(), quotationID)
	if err != nil {
		switch err {
		case service.ErrQuotationNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "Quotation not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to retrieve quotation")
		}
		return
	}

	// Check if user is associated with this quotation or is an admin
	isAdmin := r.Context().Value("user_role") == "admin"
	if quotation.CustomerID != userID && quotation.SellerID != userID && !isAdmin {
		sendErrorResponse(w, http.StatusForbidden, service.ErrUnauthorized, "You don't have permission to view comments on this quotation")
		return
	}

	comments, err := h.quotationService.GetComments(r.Context(), quotationID)
	if err != nil {
		switch err {
		case service.ErrQuotationNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "Quotation not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to retrieve comments")
		}
		return
	}

	sendJSONResponse(w, http.StatusOK, map[string]interface{}{
		"comments": comments,
	})
}

// DeleteQuotation deletes a quotation
func (h *QuotationHandler) DeleteQuotation(w http.ResponseWriter, r *http.Request) {
	// Get user ID from context (assuming authentication middleware has set it)
	userID, ok := r.Context().Value("user_id").(uuid.UUID)
	if !ok {
		sendErrorResponse(w, http.StatusUnauthorized, service.ErrUnauthorized, "Authentication required")
		return
	}

	vars := mux.Vars(r)
	idStr, ok := vars["id"]
	if !ok {
		sendErrorResponse(w, http.StatusBadRequest, nil, "Quotation ID is required")
		return
	}

	id, err := uuid.Parse(idStr)
	if err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid quotation ID format")
		return
	}

	// Verify the user can delete this quotation
	quotation, err := h.quotationService.GetByID(r.Context(), id)
	if err != nil {
		switch err {
		case service.ErrQuotationNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "Quotation not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to retrieve quotation")
		}
		return
	}

	// Only the customer who created the quotation or an admin can delete it
	isAdmin := r.Context().Value("user_role") == "admin"
	if quotation.CustomerID != userID && !isAdmin {
		sendErrorResponse(w, http.StatusForbidden, service.ErrUnauthorized, "You don't have permission to delete this quotation")
		return
	}

	if err := h.quotationService.Delete(r.Context(), id); err != nil {
		switch err {
		case service.ErrQuotationNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "Quotation not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to delete quotation")
		}
		return
	}

	sendJSONResponse(w, http.StatusOK, map[string]string{
		"message": "Quotation deleted successfully",
	})
}

// RegisterRoutes registers quotation routes
func (h *QuotationHandler) RegisterQuotationRoutes(router *mux.Router) {
	router.HandleFunc("/quotations", h.CreateQuotation).Methods("POST")
	router.HandleFunc("/quotations/{id}", h.GetQuotationByID).Methods("GET")
	router.HandleFunc("/quotations/{id}", h.UpdateQuotation).Methods("PUT")
	router.HandleFunc("/quotations/{id}", h.DeleteQuotation).Methods("DELETE")
	router.HandleFunc("/quotations/{id}/comments", h.GetQuotationComments).Methods("GET")
	router.HandleFunc("/quotations/{id}/comments", h.AddQuotationComment).Methods("POST")
	router.HandleFunc("/customer/quotations", h.GetCustomerQuotations).Methods("GET")
	router.HandleFunc("/seller/quotations", h.GetSellerQuotations).Methods("GET")
}
