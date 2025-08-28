package handlers

import (
	"ecommce-backend/internal/domain"
	"ecommce-backend/internal/service"
	"encoding/json"
	"net/http"
	"strconv"
	"strings"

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

// CreateCategory creates a new category
func (h *CategoryHandler) CreateCategory(w http.ResponseWriter, r *http.Request) {
	var req domain.CreateCategoryRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid request body")
		return
	}

	// Create category domain object
	category := &domain.Category{
		Name:   req.Name,
		Images: req.Images,
	}

	if err := h.categoryService.Create(r.Context(), category); err != nil {
		switch err {
		case service.ErrInvalidInput:
			sendErrorResponse(w, http.StatusBadRequest, err, "Category name is required")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to create category")
		}
		return
	}

	response := domain.CategoryResponse{
		ID:        category.ID,
		Name:      category.Name,
		Images:    category.Images,
		CreatedAt: category.CreatedAt,
		UpdatedAt: category.UpdatedAt,
	}

	sendJSONResponse(w, http.StatusCreated, response)
}

// GetCategories retrieves a list of categories with optional filtering
func (h *CategoryHandler) GetCategories(w http.ResponseWriter, r *http.Request) {
	var req domain.GetCategoryRequest

	// Parse query parameters
	if idStr := r.URL.Query().Get("id"); idStr != "" {
		id, err := strconv.Atoi(idStr)
		if err != nil {
			sendErrorResponse(w, http.StatusBadRequest, err, "Invalid category ID format")
			return
		}
		req.ID = &id
	}

	if pageStr := r.URL.Query().Get("page"); pageStr != "" {
		page, err := strconv.Atoi(pageStr)
		if err == nil && page > 0 {
			req.Page = page
		} else {
			req.Page = 1
		}
	} else {
		req.Page = 1
	}

	if pageSizeStr := r.URL.Query().Get("page_size"); pageSizeStr != "" {
		pageSize, err := strconv.Atoi(pageSizeStr)
		if err == nil && pageSize > 0 && pageSize <= 100 {
			req.PageSize = pageSize
		} else {
			req.PageSize = 10
		}
	} else {
		req.PageSize = 10
	}

	req.Search = r.URL.Query().Get("search")

	// If specific category ID is requested
	if req.ID != nil {
		category, err := h.categoryService.GetByID(r.Context(), *req.ID)
		if err != nil {
			switch err {
			case service.ErrCategoryNotFound:
				sendErrorResponse(w, http.StatusNotFound, err, "Category not found")
			default:
				sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to retrieve category")
			}
			return
		}

		response := domain.CategoryResponse{
			ID:        category.ID,
			Name:      category.Name,
			Images:    category.Images,
			CreatedAt: category.CreatedAt,
			UpdatedAt: category.UpdatedAt,
		}

		sendJSONResponse(w, http.StatusOK, response)
		return
	}

	// Otherwise, get all categories
	categories, err := h.categoryService.GetAll(r.Context())
	if err != nil {
		sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to retrieve categories")
		return
	}

	// Apply filtering by search query if provided
	var filteredCategories []*domain.Category
	if req.Search != "" {
		// Simple search implementation - can be enhanced with more sophisticated search logic
		for _, cat := range categories {
			if containsIgnoreCase(cat.Name, req.Search) {
				filteredCategories = append(filteredCategories, cat)
			}
		}
	} else {
		filteredCategories = categories
	}

	// Apply pagination
	total := len(filteredCategories)
	start := (req.Page - 1) * req.PageSize
	end := start + req.PageSize
	if start >= total {
		// Return empty result if start index is beyond total
		sendJSONResponse(w, http.StatusOK, domain.ListCategoriesResponse{
			Categories: []domain.CategoryResponse{},
			Total:      total,
			Page:       req.Page,
			PageSize:   req.PageSize,
		})
		return
	}
	if end > total {
		end = total
	}

	// Create response items
	responseItems := make([]domain.CategoryResponse, 0, end-start)
	for i := start; i < end; i++ {
		responseItems = append(responseItems, domain.CategoryResponse{
			ID:        filteredCategories[i].ID,
			Name:      filteredCategories[i].Name,
			Images:    filteredCategories[i].Images,
			CreatedAt: filteredCategories[i].CreatedAt,
			UpdatedAt: filteredCategories[i].UpdatedAt,
		})
	}

	response := domain.ListCategoriesResponse{
		Categories: responseItems,
		Total:      total,
		Page:       req.Page,
		PageSize:   req.PageSize,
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

	id, err := strconv.Atoi(idStr)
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

	response := domain.CategoryResponse{
		ID:        category.ID,
		Name:      category.Name,
		Images:    category.Images,
		CreatedAt: category.CreatedAt,
		UpdatedAt: category.UpdatedAt,
	}

	sendJSONResponse(w, http.StatusOK, response)
}

// UpdateCategory updates a category
func (h *CategoryHandler) UpdateCategory(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	idStr, ok := vars["id"]
	if !ok {
		sendErrorResponse(w, http.StatusBadRequest, nil, "Category ID is required")
		return
	}

	id, err := strconv.Atoi(idStr)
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
	if req.Images != nil {
		updates["images"] = req.Images
	}

	if len(updates) == 0 {
		sendErrorResponse(w, http.StatusBadRequest, nil, "No fields to update")
		return
	}

	if err := h.categoryService.Update(r.Context(), id, updates); err != nil {
		switch err {
		case service.ErrCategoryNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "Category not found")
		case service.ErrInvalidInput:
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

// DeleteCategory deletes a category
func (h *CategoryHandler) DeleteCategory(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	idStr, ok := vars["id"]
	if !ok {
		sendErrorResponse(w, http.StatusBadRequest, nil, "Category ID is required")
		return
	}

	id, err := strconv.Atoi(idStr)
	if err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid category ID format")
		return
	}

	if err := h.categoryService.Delete(r.Context(), id); err != nil {
		switch err {
		case service.ErrCategoryNotFound:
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
func (h *CategoryHandler) RegisterRoutes(router *mux.Router) {
	router.HandleFunc("/categories", h.GetCategories).Methods("GET")
	router.HandleFunc("/categories", h.CreateCategory).Methods("POST")
	router.HandleFunc("/categories/{id}", h.GetCategoryByID).Methods("GET")
	router.HandleFunc("/categories/{id}", h.UpdateCategory).Methods("PUT")
	router.HandleFunc("/categories/{id}", h.DeleteCategory).Methods("DELETE")
}

// Helper function to check if a string contains another string, ignoring case
func containsIgnoreCase(s, substr string) bool {
	s, substr = strings.ToLower(s), strings.ToLower(substr)
	return strings.Contains(s, substr)
}
