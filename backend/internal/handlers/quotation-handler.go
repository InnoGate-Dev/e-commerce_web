package handlers

import (
	"encoding/json"
	"fmt"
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

	var req domain.CreateQuotationRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid request body")
		return
	}
	fmt.Printf("CreateQuotation Request: %+v\n", req)

	// Prevent users from creating quotations for their own shops (self-quotation)
	if customerID == req.SellerID {
		sendErrorResponse(w, http.StatusForbidden, service.ErrUnauthorized, "You cannot create a quotation for your own shop")
		return
	}

	// Create quotation domain object
	quotation := &domain.Quotation{
		ID:         uuid.New(),
		CustomerID: customerID,
		SellerID:   req.SellerID,
		Location:   req.Location,
		Subject:    req.Subject,
		QuoType:    req.QuoType,
		TotalPrice: req.TotalPrice,
		Status:     "pending",
	}

	if err := h.quotationService.Create(r.Context(), quotation, req.Items); err != nil {
		fmt.Printf("CreateQuotation Service Error: %v\n", err) // Debug log
		switch err {
		case service.ErrInvalidInput:
			sendErrorResponse(w, http.StatusBadRequest, err, "Invalid quotation details")
		case service.ErrSelfQuotation:
			sendErrorResponse(w, http.StatusForbidden, err, "You cannot create a quotation for your own products")
		case service.ErrUserNotFound:
			sendErrorResponse(w, http.StatusBadRequest, err, "User not found")
		case service.ErrProductNotFound:
			sendErrorResponse(w, http.StatusBadRequest, err, "Product not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to create quotation")
		}
		fmt.Print(err)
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

	// Any authenticated user can access the quotations they requested.
	// We no longer restrict this to "customer" role.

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
	fmt.Printf("UpdateQuotation Request ID: %s, Body: %+v\n", id, req)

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

	// Only seller can update total price
	if req.TotalPrice != nil {
		if userRole != "seller" && !isAdmin {
			sendErrorResponse(w, http.StatusForbidden, service.ErrUnauthorized, "Only sellers can update price")
			return
		}

		if quotation.SellerID != userID && !isAdmin {
			sendErrorResponse(w, http.StatusForbidden, service.ErrUnauthorized, "You don't have permission to update this quotation")
			return
		}

		updates["total_price"] = *req.TotalPrice
	}

	// Status can be updated by both customer and seller depending on the value
	if req.Status != nil {
		// Sellers can set status to 'approved', 'negotiation', 'finalised', 'offered'
		isValidSellerStatus := *req.Status == "approved" || *req.Status == "negotiation" || *req.Status == "finalised" || *req.Status == "offered" || *req.Status == "pending"
		
		if isValidSellerStatus {
			if userRole != "seller" && !isAdmin {
				sendErrorResponse(w, http.StatusForbidden, service.ErrUnauthorized, "Only sellers can set this status")
				return
			}

			if quotation.SellerID != userID && !isAdmin {
				sendErrorResponse(w, http.StatusForbidden, service.ErrUnauthorized, "You don't have permission to update this quotation")
				return
			}
		}

		// The user who created or the seller can set status to 'rejected'
		if *req.Status == "rejected" {
			if quotation.CustomerID != userID && quotation.SellerID != userID && !isAdmin {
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

// UpdateQuotationItem updates a specific item in a quotation (e.g. final_price)
func (h *QuotationHandler) UpdateQuotationItem(w http.ResponseWriter, r *http.Request) {
	userID, ok := r.Context().Value("user_id").(uuid.UUID)
	if !ok {
		sendErrorResponse(w, http.StatusUnauthorized, service.ErrUnauthorized, "Authentication required")
		return
	}

	vars := mux.Vars(r)
	quotationIDStr, ok := vars["id"]
	itemIDStr, okItem := vars["item_id"]
	if !ok || !okItem {
		sendErrorResponse(w, http.StatusBadRequest, nil, "Quotation ID and Item ID are required")
		return
	}

	quotationID, err := uuid.Parse(quotationIDStr)
	itemID, errItem := uuid.Parse(itemIDStr)
	if err != nil || errItem != nil {
		sendErrorResponse(w, http.StatusBadRequest, nil, "Invalid ID format")
		return
	}

	var req domain.UpdateQuotationItemRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid request body")
		return
	}

	// Verify permissions
	quotation, err := h.quotationService.GetByID(r.Context(), quotationID)
	if err != nil {
		sendErrorResponse(w, http.StatusNotFound, err, "Quotation not found")
		return
	}
	isAdmin := r.Context().Value("user_role") == "admin"
	userRole, _ := r.Context().Value("user_role").(string)

	if userRole != "seller" && !isAdmin {
		sendErrorResponse(w, http.StatusForbidden, service.ErrUnauthorized, "Only sellers can update items")
		return
	}
	if quotation.SellerID != userID && !isAdmin {
		sendErrorResponse(w, http.StatusForbidden, service.ErrUnauthorized, "You don't have permission to update this quotation")
		return
	}

	updates := make(map[string]any)
	if req.FinalPrice != nil {
		updates["final_price"] = *req.FinalPrice
	}
	if req.OfferedPrice != nil {
		updates["offered_price"] = *req.OfferedPrice
	}
	if req.Quantity != nil {
		updates["quantity"] = *req.Quantity
	}

	if len(updates) == 0 {
		sendErrorResponse(w, http.StatusBadRequest, nil, "No fields to update")
		return
	}

	if err := h.quotationService.UpdateItem(r.Context(), quotationID, itemID, updates); err != nil {
		sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to update item")
		return
	}

	sendJSONResponse(w, http.StatusOK, map[string]string{
		"message": "Quotation item updated successfully",
	})
}

// AddQuotationCommentReply adds a reply to a quotation comment
func (h *QuotationHandler) AddQuotationCommentReply(w http.ResponseWriter, r *http.Request) {
	userID, ok := r.Context().Value("user_id").(uuid.UUID)
	if !ok {
		sendErrorResponse(w, http.StatusUnauthorized, service.ErrUnauthorized, "Authentication required")
		return
	}

	vars := mux.Vars(r)
	commentIDStr, ok := vars["comment_id"]
	if !ok {
		sendErrorResponse(w, http.StatusBadRequest, nil, "Comment ID is required")
		return
	}
	commentID, err := uuid.Parse(commentIDStr)
	if err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid comment ID format")
		return
	}

	var req domain.CreateQuotationCommentReplyRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid request body")
		return
	}

	reply := &domain.QuotationCommentReply{
		CommentID: commentID,
		UserID:    userID,
		ReplyText: req.ReplyText,
	}

	if err := h.quotationService.CreateCommentReply(r.Context(), reply); err != nil {
		sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to create reply")
		return
	}

	sendJSONResponse(w, http.StatusCreated, reply)
}

// GetQuotationCommentReplies retrieves replies for a comment
func (h *QuotationHandler) GetQuotationCommentReplies(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	commentIDStr, ok := vars["comment_id"]
	if !ok {
		sendErrorResponse(w, http.StatusBadRequest, nil, "Comment ID is required")
		return
	}

	commentID, err := uuid.Parse(commentIDStr)
	if err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid comment ID format")
		return
	}

	replies, err := h.quotationService.GetCommentReplies(r.Context(), commentID)
	if err != nil {
		sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to retrieve replies")
		return
	}

	sendJSONResponse(w, http.StatusOK, map[string]interface{}{
		"replies": replies,
	})
}

// GetQuotationItems retrieves items for a quotation
func (h *QuotationHandler) GetQuotationItems(w http.ResponseWriter, r *http.Request) {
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

	quotation, err := h.quotationService.GetByID(r.Context(), quotationID)
	if err != nil {
		sendErrorResponse(w, http.StatusNotFound, err, "Quotation not found")
		return
	}

	isAdmin := r.Context().Value("user_role") == "admin"
	if quotation.CustomerID != userID && quotation.SellerID != userID && !isAdmin {
		sendErrorResponse(w, http.StatusForbidden, service.ErrUnauthorized, "You don't have permission to view items for this quotation")
		return
	}

	items, err := h.quotationService.GetItems(r.Context(), quotationID)
	if err != nil {
		sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to retrieve items")
		return
	}

	sendJSONResponse(w, http.StatusOK, map[string]interface{}{
		"items": items,
	})
}

// RegisterRoutes registers quotation routes
func (h *QuotationHandler) RegisterQuotationRoutes(router *mux.Router) {
	// NOTE: More specific routes MUST be registered before less specific ones.
	// /quotations/customer and /quotations/seller must be before /quotations/{id}
	// /quotations/{id}/comments must be before /quotations/{id}

	// Base list
	router.HandleFunc("/quotations", h.CreateQuotation).Methods("POST")

	// Static exact-path routes (must come before wildcard /{id})
	router.HandleFunc("/quotations/customer", h.GetCustomerQuotations).Methods("GET")
	router.HandleFunc("/quotations/seller", h.GetSellerQuotations).Methods("GET")

	// Comment sub-routes (must come before /quotations/{id})
	router.HandleFunc("/quotations/{id}/comments", h.GetQuotationComments).Methods("GET")
	router.HandleFunc("/quotations/{id}/comments", h.AddQuotationComment).Methods("POST")
	
	// Replies and Item routing
	router.HandleFunc("/quotations/{id}/comments/{comment_id}/replies", h.GetQuotationCommentReplies).Methods("GET")
	router.HandleFunc("/quotations/{id}/comments/{comment_id}/replies", h.AddQuotationCommentReply).Methods("POST")
	router.HandleFunc("/quotations/{id}/items", h.GetQuotationItems).Methods("GET")
	router.HandleFunc("/quotations/{id}/items/{item_id}", h.UpdateQuotationItem).Methods("PUT")

	// Generic {id} wildcard routes (must come last)
	router.HandleFunc("/quotations/{id}", h.GetQuotationByID).Methods("GET")
	router.HandleFunc("/quotations/{id}", h.UpdateQuotation).Methods("PUT")
	router.HandleFunc("/quotations/{id}", h.DeleteQuotation).Methods("DELETE")
}

