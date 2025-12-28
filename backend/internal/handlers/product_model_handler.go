package handlers

import (
	"encoding/json"
	"net/http"

	"ecommce-backend/internal/domain"
	"ecommce-backend/internal/service"

	"github.com/google/uuid"
	"github.com/gorilla/mux"
)

type ProductModelHandler struct {
	modelService *service.ProductModelService
}

func NewProductModelHandler(modelService *service.ProductModelService) *ProductModelHandler {
	return &ProductModelHandler{
		modelService: modelService,
	}
}

func (h *ProductModelHandler) CreateModel(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	productIDStr, ok := vars["product_id"]
	if !ok {
		sendErrorResponse(w, http.StatusBadRequest, nil, "Product ID is required")
		return
	}

	productID, err := uuid.Parse(productIDStr)
	if err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid product ID")
		return
	}

	var req domain.CreateProductModelRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid request body")
		return
	}

	model := &domain.ProductModel{
		ProductID:           productID,
		ModelDescription:    req.ModelDescription,
		ModelRetailPrice:    req.ModelRetailPrice,
		ModelWholesalePrice: req.ModelWholesalePrice,
		Images:              req.Images,
	}

	if err := h.modelService.Create(r.Context(), model); err != nil {
		switch err {
		case service.ErrProductNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "Product not found")
		case service.ErrInvalidInput:
			sendErrorResponse(w, http.StatusBadRequest, err, "Invalid input")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to create model")
		}
		return
	}

	sendJSONResponse(w, http.StatusCreated, model)
}

func (h *ProductModelHandler) GetProductModels(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	productIDStr, ok := vars["product_id"]
	if !ok {
		sendErrorResponse(w, http.StatusBadRequest, nil, "Product ID is required")
		return
	}

	productID, err := uuid.Parse(productIDStr)
	if err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid product ID")
		return
	}

	models, err := h.modelService.GetByProductID(r.Context(), productID)
	if err != nil {
		switch err {
		case service.ErrProductNotFound:
			sendErrorResponse(w, http.StatusNotFound, err, "Product not found")
		default:
			sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to get models")
		}
		return
	}

	sendJSONResponse(w, http.StatusOK, models)
}

func (h *ProductModelHandler) UpdateModel(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	idStr, ok := vars["model_id"]
	if !ok {
		sendErrorResponse(w, http.StatusBadRequest, nil, "Model ID is required")
		return
	}

	id, err := uuid.Parse(idStr)
	if err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid model ID")
		return
	}

	var req domain.UpdateProductModelRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid request body")
		return
	}

	updates := make(map[string]any)
	if req.ModelDescription != nil {
		updates["model_description"] = *req.ModelDescription
	}
	if req.ModelRetailPrice != nil {
		updates["model_retail_price"] = *req.ModelRetailPrice
	}
	if req.ModelWholesalePrice != nil {
		updates["model_whole_sale"] = *req.ModelWholesalePrice
	}
	if req.Images != nil {
		updates["images"] = req.Images
	}

	if err := h.modelService.Update(r.Context(), id, updates); err != nil {
		sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to update model")
		return
	}

	sendJSONResponse(w, http.StatusOK, map[string]string{"message": "Model updated successfully"})
}

func (h *ProductModelHandler) DeleteModel(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	idStr, ok := vars["model_id"]
	if !ok {
		sendErrorResponse(w, http.StatusBadRequest, nil, "Model ID is required")
		return
	}

	id, err := uuid.Parse(idStr)
	if err != nil {
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid model ID")
		return
	}

	if err := h.modelService.Delete(r.Context(), id); err != nil {
		sendErrorResponse(w, http.StatusInternalServerError, err, "Failed to delete model")
		return
	}

	sendJSONResponse(w, http.StatusOK, map[string]string{"message": "Model deleted successfully"})
}

func (h *ProductModelHandler) RegisterRoutes(router *mux.Router) {
	router.HandleFunc("/products/{product_id}/models", h.CreateModel).Methods("POST")
	router.HandleFunc("/products/{product_id}/models", h.GetProductModels).Methods("GET")
	router.HandleFunc("/models/{model_id}", h.UpdateModel).Methods("PUT")
	router.HandleFunc("/models/{model_id}", h.DeleteModel).Methods("DELETE")
}
