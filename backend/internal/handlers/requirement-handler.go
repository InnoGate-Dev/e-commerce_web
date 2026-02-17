package handlers

import (
	"encoding/json"
	"log"
	"net/http"
	"strconv"
	"time"

	"ecommce-backend/internal/domain"
	"ecommce-backend/internal/gateway"
	"ecommce-backend/internal/middleware"
	"ecommce-backend/internal/rabbitmq"
	"ecommce-backend/internal/service"

	"github.com/google/uuid"
	"github.com/gorilla/mux"
)

// RequirementHandler handles HTTP requests for requirement operations
type RequirementHandler struct {
	requirementService *service.RequirementService
	rabbitClient *rabbitmq.Client
	requirementsClient *gateway.RequirementsClient
}

// NewRequirementHandler creates a new RequirementHandler instance
func NewRequirementHandler(requirementService *service.RequirementService, rabbitClient *rabbitmq.Client, requirementsClient *gateway.RequirementsClient) *RequirementHandler {
	return &RequirementHandler{
		requirementService: requirementService,
		rabbitClient: rabbitClient,
		requirementsClient: requirementsClient,
	}
}

// CreateRequirement creates a new requirement
func (h *RequirementHandler) CreateRequirement(w http.ResponseWriter, r *http.Request) {
	// Get user ID from context (assuming authentication middleware has set it)
	customerID, ok := r.Context().Value("user_id").(uuid.UUID)
	if !ok {
		sendErrorResponse(w, http.StatusUnauthorized, service.ErrUnauthorized, "Authentication required")
		return
	}

	var req domain.CreateRequirementRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid request body")
		return
	}

	// Determine created_at time
	createdAt := time.Now()
	if req.CreatedAt != nil {
		createdAt = *req.CreatedAt
	}

	// Create requirement domain object
	requirement := &domain.Requirement{
		ID:          uuid.New(),
		CustomerID:  customerID,
		Name:        req.Name,
		Description: req.Description,
		Quantity:    req.Quantity,
		Priority:    req.Priority,
		CreatedAt:   createdAt,
		UpdatedAt:   time.Now(),
	}

	if err := h.requirementService.Create(r.Context(), requirement); err != nil {
		switch err {
		case service.ErrInvalidInput:
			sendErrorResponse(w, http.StatusBadRequest, err, "Invalid requirement details")
		case service.ErrUserNotFound:
			sendErrorResponse(w, http.StatusBadRequest, err, "User not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to create requirement")
		}
		return
	}

	// Notify the gateway
	if h.requirementsClient != nil {
		if err := h.requirementsClient.NotifyRequirementCreated(requirement); err != nil {
			log.Printf("[WARNING] Failed to notify gateway about requirement creation: %v", err)
		}
	}

	// Return the created requirement
	sendJSONResponse(w, http.StatusCreated, requirement)
}

// GetRequirementByID retrieves a requirement by ID
func (h *RequirementHandler) GetRequirementByID(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	idStr, ok := vars["id"]
	if !ok {
		sendErrorResponse(w, http.StatusBadRequest, nil, "Requirement ID is required")
		return
	}

	id, err := uuid.Parse(idStr)
	if err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid requirement ID format")
		return
	}

	requirement, err := h.requirementService.GetByID(r.Context(), id)
	if err != nil {
		switch err {
		case service.ErrRequirementNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "Requirement not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to retrieve requirement")
		}
		return
	}

	sendJSONResponse(w, http.StatusOK, requirement)
}

// GetAllRequirements retrieves all requirements with pagination
func (h *RequirementHandler) GetAllRequirements(w http.ResponseWriter, r *http.Request) {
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

	// Get user ID from context if available (optional)
	var userID *uuid.UUID
	if ctxUserID, ok := r.Context().Value("user_id").(uuid.UUID); ok {
		userID = &ctxUserID
	}

	requirements, total, err := h.requirementService.GetAll(r.Context(), userID, page, limit)
	if err != nil {
		sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to retrieve requirements")
		return
	}

	// Create paginated response
	response := map[string]interface{}{
		"requirements": requirements,
		"total":        total,
		"page":         page,
		"limit":        limit,
		"total_pages":  (total + limit - 1) / limit,
	}

	sendJSONResponse(w, http.StatusOK, response)
}

// GetCustomerRequirements retrieves requirements for a customer
func (h *RequirementHandler) GetCustomerRequirements(w http.ResponseWriter, r *http.Request) {
	// Get user ID from context (assuming authentication middleware has set it)
	userID, ok := r.Context().Value("user_id").(uuid.UUID)
	if !ok {
		sendErrorResponse(w, http.StatusUnauthorized, service.ErrUnauthorized, "Authentication required")
		return
	}

	// Check if user is a customer - strict check removed to allow sellers/admins to also see their requirements
	// if a seller posts a requirement, they should be able to see it.
	// userRole, ok := r.Context().Value("user_role").(string)
	// if !ok || userRole != "customer" {
	// 	sendErrorResponse(w, http.StatusForbidden, service.ErrUnauthorized, "Only customers can access their requirements")
	// 	return
	// }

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

	requirements, total, err := h.requirementService.GetByCustomer(r.Context(), userID, page, limit)
	if err != nil {
		switch err {
		case service.ErrUserNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "Customer not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to retrieve requirements")
		}
		return
	}

	// Create paginated response
	response := map[string]interface{}{
		"requirements": requirements,
		"total":        total,
		"page":         page,
		"limit":        limit,
		"total_pages":  (total + limit - 1) / limit,
	}

	sendJSONResponse(w, http.StatusOK, response)
}

// UpdateRequirement updates a requirement
func (h *RequirementHandler) UpdateRequirement(w http.ResponseWriter, r *http.Request) {
	// Get user ID from context (assuming authentication middleware has set it)
	userID, ok := r.Context().Value("user_id").(uuid.UUID)
	if !ok {
		sendErrorResponse(w, http.StatusUnauthorized, service.ErrUnauthorized, "Authentication required")
		return
	}

	vars := mux.Vars(r)
	idStr, ok := vars["id"]
	if !ok {
		sendErrorResponse(w, http.StatusBadRequest, nil, "Requirement ID is required")
		return
	}

	id, err := uuid.Parse(idStr)
	if err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid requirement ID format")
		return
	}

	// Verify the requirement belongs to the user
	requirement, err := h.requirementService.GetByID(r.Context(), id)
	if err != nil {
		switch err {
		case service.ErrRequirementNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "Requirement not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to retrieve requirement")
		}
		return
	}

	// Check if user is the owner of the requirement or an admin
	isAdmin := r.Context().Value("user_role") == "admin"
	if requirement.CustomerID != userID && !isAdmin {
		sendErrorResponse(w, http.StatusForbidden, service.ErrUnauthorized, "You don't have permission to update this requirement")
		return
	}

	var req domain.UpdateRequirementRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid request body")
		return
	}

	// Create updates map
	updates := make(map[string]any)
	if req.Name != nil {
		updates["name"] = *req.Name
	}
	if req.Description != nil {
		updates["description"] = req.Description
	}
	if req.Priority != nil {
		updates["priority"] = *req.Priority
	}
	if req.Quantity != nil {
		updates["quantity"] = req.Quantity
	}

	if len(updates) == 0 {
		sendErrorResponse(w, http.StatusBadRequest, nil, "No fields to update")
		return
	}

	if err := h.requirementService.Update(r.Context(), id, updates); err != nil {
		switch err {
		case service.ErrRequirementNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "Requirement not found")
		case service.ErrInvalidInput:
			sendErrorResponse(w, http.StatusBadRequest, err, "Invalid requirement details")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to update requirement")
		}
		return
	}

	// Notify the gateway
	if h.requirementsClient != nil {
		updatedReq, err := h.requirementService.GetByID(r.Context(), id)
		if err == nil {
			if err := h.requirementsClient.NotifyRequirementUpdated(updatedReq); err != nil {
				log.Printf("[WARNING] Failed to notify gateway about requirement update: %v", err)
			}
		}
	}

	sendJSONResponse(w, http.StatusOK, map[string]string{
		"message": "Requirement updated successfully",
	})
}

// DeleteRequirement deletes a requirement
func (h *RequirementHandler) DeleteRequirement(w http.ResponseWriter, r *http.Request) {
	// Get user ID from context (assuming authentication middleware has set it)
	userID, ok := r.Context().Value("user_id").(uuid.UUID)
	if !ok {
		sendErrorResponse(w, http.StatusUnauthorized, service.ErrUnauthorized, "Authentication required")
		return
	}

	vars := mux.Vars(r)
	idStr, ok := vars["id"]
	if !ok {
		sendErrorResponse(w, http.StatusBadRequest, nil, "Requirement ID is required")
		return
	}

	id, err := uuid.Parse(idStr)
	if err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid requirement ID format")
		return
	}

	// Verify the requirement belongs to the user
	requirement, err := h.requirementService.GetByID(r.Context(), id)
	if err != nil {
		switch err {
		case service.ErrRequirementNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "Requirement not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to retrieve requirement")
		}
		return
	}

	// Check if user is the owner of the requirement or an admin
	isAdmin := r.Context().Value("user_role") == "admin"
	if requirement.CustomerID != userID && !isAdmin {
		sendErrorResponse(w, http.StatusForbidden, service.ErrUnauthorized, "You don't have permission to delete this requirement")
		return
	}

	if err := h.requirementService.Delete(r.Context(), id); err != nil {
		switch err {
		case service.ErrRequirementNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "Requirement not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to delete requirement")
		}
		return
	}

	// Notify the gateway
	if h.requirementsClient != nil {
		if err := h.requirementsClient.NotifyRequirementDeleted(id.String()); err != nil {
			log.Printf("[WARNING] Failed to notify gateway about requirement deletion: %v", err)
		}
	}

	sendJSONResponse(w, http.StatusOK, map[string]string{
		"message": "Requirement deleted successfully",
	})
}

// GetRecommendedRequirements handles fetching requirement recommendations
func (h *RequirementHandler) GetRecommendedRequirements(w http.ResponseWriter, r *http.Request) {
	userID, ok := middleware.GetUserIDFromContext(r.Context())
	if !ok {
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

	reqIDs, err := h.rabbitClient.GetRecommendations(userID.String(), limit, "requirement")
	if err != nil {
		log.Printf("Failed to get requirement recommendations: %v", err)
		sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to fetch recommendations")
		return
	}

	sendJSONResponse(w, http.StatusOK, map[string]interface{}{
		"recommendations": reqIDs,
	})
}

// RegisterPublicRequirementRoutes registers public requirement routes that don't require authentication
func (h *RequirementHandler) RegisterPublicRequirementRoutes(router *mux.Router) {
	router.HandleFunc("/requirements", h.GetAllRequirements).Methods("GET")
	router.HandleFunc("/requirements/{id}", h.GetRequirementByID).Methods("GET")
}

// RegisterRequirementRoutes registers protected requirement routes that require authentication
func (h *RequirementHandler) RegisterRequirementRoutes(router *mux.Router) {
	router.HandleFunc("/requirements", h.CreateRequirement).Methods("POST")
	router.HandleFunc("/requirements/{id}", h.UpdateRequirement).Methods("PUT")
	router.HandleFunc("/requirements/{id}", h.DeleteRequirement).Methods("DELETE")
	router.HandleFunc("/requirements/{id}/comments", h.GetRequirementComments).Methods("GET")
	router.HandleFunc("/requirements/{id}/comments", h.AddRequirementComment).Methods("POST")
	router.HandleFunc("/requirements/comments/{commentId}/replies", h.GetRequirementCommentReplies).Methods("GET")
	router.HandleFunc("/requirements/comments/{commentId}/replies", h.AddRequirementCommentReply).Methods("POST")
	router.HandleFunc("/requirements/comments/replies/{replyId}", h.UpdateRequirementCommentReply).Methods("PUT")
	router.HandleFunc("/requirements/comments/replies/{replyId}", h.DeleteRequirementCommentReply).Methods("DELETE")
	router.HandleFunc("/customer/requirements", h.GetCustomerRequirements).Methods("GET")
	router.HandleFunc("/recommendations/requirements", h.GetRecommendedRequirements).Methods("GET")
}

// AddRequirementComment adds a comment to a requirement
func (h *RequirementHandler) AddRequirementComment(w http.ResponseWriter, r *http.Request) {
	// Get user ID from context (assuming authentication middleware has set it)
	userID, ok := r.Context().Value("user_id").(uuid.UUID)
	if !ok {
		sendErrorResponse(w, http.StatusUnauthorized, service.ErrUnauthorized, "Authentication required")
		return
	}

	vars := mux.Vars(r)
	requirementIDStr, ok := vars["id"]
	if !ok {
		sendErrorResponse(w, http.StatusBadRequest, nil, "Requirement ID is required")
		return
	}

	requirementID, err := uuid.Parse(requirementIDStr)
	if err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid requirement ID format")
		return
	}

	// Verify the user is associated with this requirement (either creator or admin)
	requirement, err := h.requirementService.GetByID(r.Context(), requirementID)
	if err != nil {
		switch err {
		case service.ErrRequirementNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "Requirement not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to retrieve requirement")
		}
		return
	}

	// Check if user is associated with this requirement or is an admin
	// For now, let's assume any authenticated user can comment? Or only the customer and admin?
	// The user requirement "users need to be able to add comments to the requirments same like quatations"
	// implies interaction. Usually this means the customer who created it and sellers/admins.
	// But requirements are usually from customer to platform/sellers.
	// Quotations are 1-on-1 between customer and seller.
	// Requirements are public or broadcast?
	// Based on schema `requirements` has `customer_id`. It doesn't seem to have a seller_id.
	// So maybe any seller can comment? Or is it for admin-user communication?
	// Let's assume for now the owner and any user with role 'seller' or 'admin'.

	userRole, _ := r.Context().Value("user_role").(string)
	isOwner := requirement.CustomerID == userID
	isAdmin := userRole == "admin"
	isSeller := userRole == "seller"

	if !isOwner && !isAdmin && !isSeller {
		sendErrorResponse(w, http.StatusForbidden, service.ErrUnauthorized, "You don't have permission to comment on this requirement")
		return
	}

	var req domain.CreateRequirementCommentRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid request body")
		return
	}

	comment := &domain.RequirementComment{
		ID:            uuid.New(),
		RequirementID: requirementID,
		UserID:        userID,
		Comment:       req.Comment,
	}

	if err := h.requirementService.CreateComment(r.Context(), comment); err != nil {
		switch err {
		case service.ErrInvalidInput:
			sendErrorResponse(w, http.StatusBadRequest, err, "Comment text is required")
		case service.ErrRequirementNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "Requirement not found")
		case service.ErrUserNotFound:
			sendErrorResponse(w, http.StatusBadRequest, err, "User not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to create comment")
		}
		return
	}

	sendJSONResponse(w, http.StatusCreated, comment)
}

// GetRequirementComments retrieves comments for a requirement
func (h *RequirementHandler) GetRequirementComments(w http.ResponseWriter, r *http.Request) {
	// Get user ID from context (assuming authentication middleware has set it)
	userID, ok := r.Context().Value("user_id").(uuid.UUID)
	if !ok {
		sendErrorResponse(w, http.StatusUnauthorized, service.ErrUnauthorized, "Authentication required")
		return
	}

	vars := mux.Vars(r)
	requirementIDStr, ok := vars["id"]
	if !ok {
		sendErrorResponse(w, http.StatusBadRequest, nil, "Requirement ID is required")
		return
	}

	requirementID, err := uuid.Parse(requirementIDStr)
	if err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid requirement ID format")
		return
	}

	// Verify the requirement exists
	requirement, err := h.requirementService.GetByID(r.Context(), requirementID)
	if err != nil {
		switch err {
		case service.ErrRequirementNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "Requirement not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to retrieve requirement")
		}
		return
	}

	// Check permissions. Same as add comment?
	userRole, _ := r.Context().Value("user_role").(string)
	isOwner := requirement.CustomerID == userID
	isAdmin := userRole == "admin"
	isSeller := userRole == "seller"

	if !isOwner && !isAdmin && !isSeller {
		sendErrorResponse(w, http.StatusForbidden, service.ErrUnauthorized, "You don't have permission to view comments on this requirement")
		return
	}

	comments, err := h.requirementService.GetComments(r.Context(), requirementID)
	if err != nil {
		switch err {
		case service.ErrRequirementNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "Requirement not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to retrieve comments")
		}
		return
	}

	sendJSONResponse(w, http.StatusOK, map[string]interface{}{
		"comments": comments,
	})
}

// AddRequirementCommentReply adds a reply to a requirement comment
func (h *RequirementHandler) AddRequirementCommentReply(w http.ResponseWriter, r *http.Request) {
	userID, ok := r.Context().Value("user_id").(uuid.UUID)
	if !ok {
		sendErrorResponse(w, http.StatusUnauthorized, service.ErrUnauthorized, "Authentication required")
		return
	}

	vars := mux.Vars(r)
	commentIDStr, ok := vars["commentId"]
	if !ok {
		sendErrorResponse(w, http.StatusBadRequest, nil, "Comment ID is required")
		return
	}

	commentID, err := uuid.Parse(commentIDStr)
	if err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid comment ID format")
		return
	}

	var req domain.CreateRequirementCommentReplyRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid request body")
		return
	}

	reply := &domain.RequirementCommentReply{
		ID:        uuid.New(),
		CommentID: commentID,
		UserID:    userID,
		ReplyText: req.ReplyText,
	}

	if err := h.requirementService.CreateCommentReply(r.Context(), reply); err != nil {
		switch err {
		case service.ErrInvalidInput:
			sendErrorResponse(w, http.StatusBadRequest, err, "Reply text is required")
		case service.ErrUserNotFound:
			sendErrorResponse(w, http.StatusBadRequest, err, "User not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to create reply")
		}
		return
	}

	sendJSONResponse(w, http.StatusCreated, reply)
}

// GetRequirementCommentReplies retrieves replies for a comment
func (h *RequirementHandler) GetRequirementCommentReplies(w http.ResponseWriter, r *http.Request) {
	_, ok := r.Context().Value("user_id").(uuid.UUID)
	if !ok {
		sendErrorResponse(w, http.StatusUnauthorized, service.ErrUnauthorized, "Authentication required")
		return
	}

	vars := mux.Vars(r)
	commentIDStr, ok := vars["commentId"]
	if !ok {
		sendErrorResponse(w, http.StatusBadRequest, nil, "Comment ID is required")
		return
	}

	commentID, err := uuid.Parse(commentIDStr)
	if err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid comment ID format")
		return
	}

	replies, err := h.requirementService.GetCommentReplies(r.Context(), commentID)
	if err != nil {
		sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to retrieve replies")
		return
	}

	sendJSONResponse(w, http.StatusOK, map[string]interface{}{
		"replies": replies,
	})
}

// UpdateRequirementCommentReply updates a requirement comment reply
func (h *RequirementHandler) UpdateRequirementCommentReply(w http.ResponseWriter, r *http.Request) {
	userID, ok := r.Context().Value("user_id").(uuid.UUID)
	if !ok {
		sendErrorResponse(w, http.StatusUnauthorized, service.ErrUnauthorized, "Authentication required")
		return
	}

	vars := mux.Vars(r)
	replyIDStr, ok := vars["replyId"]
	if !ok {
		sendErrorResponse(w, http.StatusBadRequest, nil, "Reply ID is required")
		return
	}

	replyID, err := uuid.Parse(replyIDStr)
	if err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid reply ID format")
		return
	}

	// Get the existing reply to verify ownership
	reply, err := h.requirementService.GetCommentReplyByID(r.Context(), replyID)
	if err != nil {
		switch err {
		case service.ErrReplyNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "Reply not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to retrieve reply")
		}
		return
	}

	// Check if user is the owner of the reply or an admin
	isAdmin := r.Context().Value("user_role") == "admin"
	if reply.UserID != userID && !isAdmin {
		sendErrorResponse(w, http.StatusForbidden, service.ErrUnauthorized, "You don't have permission to update this reply")
		return
	}

	var req domain.UpdateRequirementCommentReplyRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid request body")
		return
	}

	if err := h.requirementService.UpdateCommentReply(r.Context(), replyID, req.ReplyText); err != nil {
		switch err {
		case service.ErrReplyNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "Reply not found")
		case service.ErrInvalidInput:
			sendErrorResponse(w, http.StatusBadRequest, err, "Reply text is required")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to update reply")
		}
		return
	}

	sendJSONResponse(w, http.StatusOK, map[string]string{
		"message": "Reply updated successfully",
	})
}

// DeleteRequirementCommentReply deletes a requirement comment reply
func (h *RequirementHandler) DeleteRequirementCommentReply(w http.ResponseWriter, r *http.Request) {
	userID, ok := r.Context().Value("user_id").(uuid.UUID)
	if !ok {
		sendErrorResponse(w, http.StatusUnauthorized, service.ErrUnauthorized, "Authentication required")
		return
	}

	vars := mux.Vars(r)
	replyIDStr, ok := vars["replyId"]
	if !ok {
		sendErrorResponse(w, http.StatusBadRequest, nil, "Reply ID is required")
		return
	}

	replyID, err := uuid.Parse(replyIDStr)
	if err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid reply ID format")
		return
	}

	// Get the existing reply to verify ownership
	reply, err := h.requirementService.GetCommentReplyByID(r.Context(), replyID)
	if err != nil {
		switch err {
		case service.ErrReplyNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "Reply not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to retrieve reply")
		}
		return
	}

	// Check if user is the owner of the reply or an admin
	isAdmin := r.Context().Value("user_role") == "admin"
	if reply.UserID != userID && !isAdmin {
		sendErrorResponse(w, http.StatusForbidden, service.ErrUnauthorized, "You don't have permission to delete this reply")
		return
	}

	if err := h.requirementService.DeleteCommentReply(r.Context(), replyID); err != nil {
		switch err {
		case service.ErrReplyNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "Reply not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to delete reply")
		}
		return
	}

	sendJSONResponse(w, http.StatusOK, map[string]string{
		"message": "Reply deleted successfully",
	})
}
