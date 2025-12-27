package handlers

import (
	"ecommce-backend/internal/domain"
	"ecommce-backend/internal/middleware"
	"ecommce-backend/internal/service"
	"encoding/json"
	"fmt"
	"net/http"
	"strconv"

	"github.com/google/uuid"
	"github.com/gorilla/mux"
)

type CategoryHandler struct {
	categoryService *service.CategoryService
}

func NewCategoryHandler(categoryService *service.CategoryService) *CategoryHandler {
	return &CategoryHandler{
		categoryService: categoryService,
	}
}

// CreateCategory creates a new category with permission checks
func (h *CategoryHandler) CreateCategory(w http.ResponseWriter, r *http.Request) {
	// Get user info from context (set by auth middleware)
	userID, isAdmin := getUserInfoFromContext(r)
	
	var req domain.CreateCategoryRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid request body")
		return
	}

	// Parse parent_id if provided
	var parentID *uuid.UUID
	if req.ParentID != nil && *req.ParentID != "" {
		parsed, err := uuid.Parse(*req.ParentID)
		if err != nil {
			sendErrorResponse(w, http.StatusBadRequest, err, "Invalid parent_id format")
			return
		}
		parentID = &parsed
	}

	// Create category domain object
	category := &domain.Category{
		Name:          req.Name,
		ParentID:      parentID,
		CategoryLevel: req.CategoryLevel,
		IsDefault:     req.IsDefault,
	}

	if err := h.categoryService.Create(r.Context(), category, userID, isAdmin); err != nil {
		switch err.Error() {
		case "only admins can create default categories":
			sendErrorResponse(w, http.StatusForbidden, err, err.Error())
		case service.ErrInvalidInput.Error():
			sendErrorResponse(w, http.StatusBadRequest, err, "Category name is required")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to create category")
		}
		return
	}

	response := domain.CategoryResponse{
		ID:            category.ID,
		Name:          category.Name,
		ParentID:      category.ParentID,
		IsDefault:     category.IsDefault,
		CreatedBy:     category.CreatedBy,
		CategoryLevel: category.CategoryLevel,
		CreatedAt:     category.CreatedAt,
		UpdatedAt:     category.UpdatedAt,
	}

	sendJSONResponse(w, http.StatusCreated, response)
}

// GetCategories retrieves categories with optional filtering
func (h *CategoryHandler) GetCategories(w http.ResponseWriter, r *http.Request) {
	userID, isAdmin := getUserInfoFromContext(r)

	// Parse query parameters
	categoryLevel := r.URL.Query().Get("category_level")
	isDefaultStr := r.URL.Query().Get("is_default")
	parentIDStr := r.URL.Query().Get("parent_id")

	page := 1
	pageSize := 100

	if pageStr := r.URL.Query().Get("page"); pageStr != "" {
		if p, err := strconv.Atoi(pageStr); err == nil && p > 0 {
			page = p
		}
	}

	if pageSizeStr := r.URL.Query().Get("page_size"); pageSizeStr != "" {
		if ps, err := strconv.Atoi(pageSizeStr); err == nil && ps > 0 && ps <= 100 {
			pageSize = ps
		}
	}

	var categories []*domain.Category
	var err error

	// Handle different query types
	if parentIDStr != "" {
		// Get sub-categories for a parent (filtered by user)
		fmt.Printf("📁 Handler: Fetching sub-categories for parent_id=%s\n", parentIDStr)
		parentID, parseErr := uuid.Parse(parentIDStr)
		if parseErr != nil {
			sendErrorResponse(w, http.StatusBadRequest, parseErr, "Invalid parent_id format")
			return
		}
		categories, err = h.categoryService.GetSubCategories(r.Context(), parentID, userID)
	} else if categoryLevel == "main" {
		// Get main categories
		fmt.Printf("📂 Handler: Fetching main categories with is_default=%s\n", isDefaultStr)
		var isDefault *bool
		if isDefaultStr != "" {
			val := isDefaultStr == "true"
			isDefault = &val
		}
		
		var createdBy *uuid.UUID
		if isDefault != nil && !*isDefault {
			// When explicitly fetching custom categories (is_default=false),
			// everyone (including admins) should only see their own
			createdBy = &userID
		} else if !isAdmin && (isDefault == nil) {
			// Non-admins fetching all categories should see defaults + their custom
			// This case is handled by GetCategoriesForUser instead
			createdBy = &userID
		}
		
		categories, err = h.categoryService.GetMainCategories(r.Context(), isDefault, createdBy)
	} else if isDefaultStr != "" {
		// Filter by is_default when no category_level specified
		fmt.Printf("🔍 Handler: Filtering by is_default=%s (no category_level)\n", isDefaultStr)
		isDefaultBool := isDefaultStr == "true"
		if isDefaultBool {
			// Get only default categories
			fmt.Println("✅ Calling GetDefaultCategories")
			categories, err = h.categoryService.GetDefaultCategories(r.Context())
		} else {
			// Get only user's custom categories
			fmt.Printf("👤 Calling GetUserCustomCategories for user=%s\n", userID)
			categories, err = h.categoryService.GetUserCustomCategories(r.Context(), userID)
		}
	} else {
		// Get all categories accessible to user
		fmt.Printf("📋 Handler: Getting all categories for user=%s (isAdmin=%v)\n", userID, isAdmin)
		categories, err = h.categoryService.GetCategoriesForUser(r.Context(), userID, isAdmin)
	}

	if err != nil {
		sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to retrieve categories")
		return
	}

	// Convert to responses (no need to fetch sub-categories here, done on frontend as needed)
	responseItems := make([]domain.CategoryResponse, len(categories))
	for i, category := range categories {
		responseItems[i] = convertToResponse(category)
	}


	// Apply pagination
	total := len(responseItems)
	start := (page - 1) * pageSize
	end := start + pageSize
	if start >= total {
		responseItems = []domain.CategoryResponse{}
	} else {
		if end > total {
			end = total
		}
		responseItems = responseItems[start:end]
	}

	response := domain.ListCategoriesResponse{
		Categories: responseItems,
		Total:      total,
		Page:       page,
		PageSize:   pageSize,
	}

	sendJSONResponse(w, http.StatusOK, response)
}

// GetCategoryByID retrieves a category by ID
func (h *CategoryHandler) GetCategoryByID(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	idStr, ok := vars["id"]
	if !ok {
		sendErrorResponse(w, http.StatusBadRequest, nil, "Category ID is required")
		return
	}

	id, err := uuid.Parse(idStr)
	if err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid category ID format")
		return
	}

	category, err := h.categoryService.GetByID(r.Context(), id)
	if err != nil {
		switch err {
		case service.ErrCategoryNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "Category not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to retrieve category")
		}
		return
	}

	response := convertToResponse(category)
	sendJSONResponse(w, http.StatusOK, response)
}

// UpdateCategory updates a category with permission checks
func (h *CategoryHandler) UpdateCategory(w http.ResponseWriter, r *http.Request) {
	userID, isAdmin := getUserInfoFromContext(r)
	
	vars := mux.Vars(r)
	idStr, ok := vars["id"]
	if !ok {
		sendErrorResponse(w, http.StatusBadRequest, nil, "Category ID is required")
		return
	}

	id, err := uuid.Parse(idStr)
	if err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid category ID format")
		return
	}

	var req domain.UpdateCategoryRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid request body")
		return
	}

	// Create updates map
	updates := make(map[string]any)
	if req.Name != nil {
		updates["name"] = *req.Name
	}

	if len(updates) == 0 {
		sendErrorResponse(w, http.StatusBadRequest, nil, "No fields to update")
		return
	}

	if err := h.categoryService.Update(r.Context(), id, updates, userID, isAdmin); err != nil {
		switch err.Error() {
		case "only admins can modify default categories", "you can only modify your own custom categories":
			sendErrorResponse(w, http.StatusForbidden, err, err.Error())
		case service.ErrCategoryNotFound.Error():
			sendErrorResponse(w, http.StatusNotFound, err, "Category not found")
		case service.ErrInvalidInput.Error():
			sendErrorResponse(w, http.StatusBadRequest, err, "Invalid input")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to update category")
		}
		return
	}

	sendJSONResponse(w, http.StatusOK, map[string]string{
		"message": "Category updated successfully",
	})
}

// DeleteCategory deletes a category with permission checks
func (h *CategoryHandler) DeleteCategory(w http.ResponseWriter, r *http.Request) {
	userID, isAdmin := getUserInfoFromContext(r)
	
	vars := mux.Vars(r)
	idStr, ok := vars["id"]
	if !ok {
		sendErrorResponse(w, http.StatusBadRequest, nil, "Category ID is required")
		return
	}

	id, err := uuid.Parse(idStr)
	if err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid category ID format")
		return
	}

	if err := h.categoryService.Delete(r.Context(), id, userID, isAdmin); err != nil {
		switch err.Error() {
		case "only admins can delete default categories", "you can only delete your own custom categories":
			sendErrorResponse(w, http.StatusForbidden, err, err.Error())
		case service.ErrCategoryNotFound.Error():
			sendErrorResponse(w, http.StatusNotFound, err, "Category not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to delete category")
		}
		return
	}

	sendJSONResponse(w, http.StatusOK, map[string]string{
		"message": "Category deleted successfully",
	})
}

// RegisterRoutes registers category routes
func (h *CategoryHandler) RegisterCategoryRoutes(router *mux.Router) {
	router.HandleFunc("/categories", h.GetCategories).Methods("GET", "OPTIONS")
	router.HandleFunc("/categories", h.CreateCategory).Methods("POST", "OPTIONS")
	router.HandleFunc("/categories/{id}", h.GetCategoryByID).Methods("GET", "OPTIONS")
	router.HandleFunc("/categories/{id}", h.UpdateCategory).Methods("PUT", "OPTIONS")
	router.HandleFunc("/categories/{id}", h.DeleteCategory).Methods("DELETE", "OPTIONS")
}

// Helper functions

func getUserInfoFromContext(r *http.Request) (uuid.UUID, bool) {
	// Extract user info from context (set by auth middleware)
	userID, _ := middleware.GetUserIDFromContext(r.Context())
	isAdmin, _ := middleware.GetIsAdminFromContext(r.Context())
	fmt.Println("123232321321")
	fmt.Println(userID)
	fmt.Println(isAdmin)
	return userID, isAdmin
}

func convertToResponse(category *domain.Category) domain.CategoryResponse {
	return domain.CategoryResponse{
		ID:            category.ID,
		Name:          category.Name,
		ParentID:      category.ParentID,
		IsDefault:     category.IsDefault,
		CreatedBy:     category.CreatedBy,
		CategoryLevel: category.CategoryLevel,
		CreatedAt:     category.CreatedAt,
		UpdatedAt:     category.UpdatedAt,
	}
}
