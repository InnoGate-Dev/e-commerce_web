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

// RequirementHandler handles HTTP requests for requirement operations
type RequirementHandler struct {
	requirementService *service.RequirementService
}

// NewRequirementHandler creates a new RequirementHandler instance
func NewRequirementHandler(requirementService *service.RequirementService) *RequirementHandler {
	return &RequirementHandler{
		requirementService: requirementService,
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

	// Check if user is a customer
	userRole, ok := r.Context().Value("user_role").(string)
	if !ok || userRole != "customer" {
		sendErrorResponse(w, http.StatusForbidden, service.ErrUnauthorized, "Only customers can create requirements")
		return
	}

	var req domain.CreateRequirementRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid request body")
		return
	}

	// Create requirement domain object
	requirement := &domain.Requirement{
		ID:          uuid.New(),
		CustomerID:  customerID,
		Name:        req.Name,
		Description: req.Description,
		Quantity:    req.Quantity,
		Location:    req.Location,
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

	requirements, total, err := h.requirementService.GetAll(r.Context(), page, limit)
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

	// Check if user is a customer
	userRole, ok := r.Context().Value("user_role").(string)
	if !ok || userRole != "customer" {
		sendErrorResponse(w, http.StatusForbidden, service.ErrUnauthorized, "Only customers can access their requirements")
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
		updates["description"] = *req.Description
	}
	if req.Quantity != nil {
		updates["quantity"] = *req.Quantity
	}
	if req.Location != nil {
		updates["location"] = *req.Location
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

	sendJSONResponse(w, http.StatusOK, map[string]string{
		"message": "Requirement deleted successfully",
	})
}

// RegisterRoutes registers requirement routes
func (h *RequirementHandler) RegisterRequirementRoutes(router *mux.Router) {
	router.HandleFunc("/requirements", h.GetAllRequirements).Methods("GET")
	router.HandleFunc("/requirements", h.CreateRequirement).Methods("POST")
	router.HandleFunc("/requirements/{id}", h.GetRequirementByID).Methods("GET")
	router.HandleFunc("/requirements/{id}", h.UpdateRequirement).Methods("PUT")
	router.HandleFunc("/requirements/{id}", h.DeleteRequirement).Methods("DELETE")
	router.HandleFunc("/customer/requirements", h.GetCustomerRequirements).Methods("GET")
}
