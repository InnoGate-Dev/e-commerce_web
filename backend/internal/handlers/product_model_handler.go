package handlers

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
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

	// Read body for debugging
	bodyBytes, err := io.ReadAll(r.Body)
	if err != nil {
		fmt.Printf("[CreateModel] ERROR: Failed to read request body: %v\n", err)
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid request body")
		return
	}
	r.Body = io.NopCloser(bytes.NewBuffer(bodyBytes))
	fmt.Printf("[CreateModel] RAW BODY: %s\n", string(bodyBytes))

	var req domain.CreateProductModelRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		fmt.Printf("[CreateModel] ERROR: Failed to decode: %v\n", err)
		sendErrorResponse(w, http.StatusBadRequest, err, "Invalid request body")
		return
	}

	fmt.Printf("[CreateModel] Received request for product_id: %s\n", productID)
	fmt.Printf("[CreateModel] ModelName: %v\n", req.ModelName)
	fmt.Printf("[CreateModel] ModelDescription: %v\n", req.ModelDescription)
	fmt.Printf("[CreateModel] StockQuantity: %d\n", req.StockQuantity)
	fmt.Printf("[CreateModel] Images count: %d\n", len(req.Images))
	if len(req.Images) > 0 {
		fmt.Printf("[CreateModel] Images: %v\n", req.Images)
	}

	model := &domain.ProductModel{
		ProductID:           productID,
		ModelName:           req.ModelName,
		ModelDescription:    req.ModelDescription,
		ModelRetailPrice:    req.ModelRetailPrice,
		ModelWholesalePrice: req.ModelWholesalePrice,
		StockQuantity:       req.StockQuantity,
		Images:              req.Images,
	}

	fmt.Printf("[CreateModel] Created model struct - ModelName: %v, StockQuantity: %d, Images: %v\n", 
		model.ModelName, model.StockQuantity, model.Images)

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

	// Return empty array instead of null when no models
	if models == nil {
		models = []*domain.ProductModel{}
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
	
	fmt.Printf("[ProductModelHandler.UpdateModel] Received request for model_id: %s\n", idStr)
	fmt.Printf("[ProductModelHandler.UpdateModel] Request body: %+v\n", req)

	updates := make(map[string]any)
	if req.ModelName != nil {
		fmt.Printf("[ProductModelHandler.UpdateModel] Setting model_name: %s\n", *req.ModelName)
		updates["model_name"] = *req.ModelName
	}
	if req.ModelDescription != nil {
		fmt.Printf("[ProductModelHandler.UpdateModel] Setting model_description: %s\n", *req.ModelDescription)
		updates["model_description"] = *req.ModelDescription
	}
	if req.ModelRetailPrice != nil {
		fmt.Printf("[ProductModelHandler.UpdateModel] Setting model_retail_price: %f\n", *req.ModelRetailPrice)
		updates["model_retail_price"] = *req.ModelRetailPrice
	}
	if req.ModelWholesalePrice != nil {
		fmt.Printf("[ProductModelHandler.UpdateModel] Setting model_wholesale_price: %f\n", *req.ModelWholesalePrice)
		updates["model_whole_sale"] = *req.ModelWholesalePrice
	}
	if req.StockQuantity != nil {
		fmt.Printf("[ProductModelHandler.UpdateModel] Setting stock_quantity: %d\n", *req.StockQuantity)
		updates["stock_quantity"] = *req.StockQuantity
	}
	if req.Images != nil {
		fmt.Printf("[ProductModelHandler.UpdateModel] Setting images: %+v (type: %T)\n", req.Images, req.Images)
		updates["images"] = req.Images
	}
	
	fmt.Printf("[ProductModelHandler.UpdateModel] Final updates map: %+v\n", updates)

	if err := h.modelService.Update(r.Context(), id, updates); err != nil {
		fmt.Printf("[ProductModelHandler.UpdateModel] ERROR from service: %v\n", err)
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

// RegisterProductModelRoutes registers product model routes
func (h *ProductModelHandler) RegisterProductModelRoutes(router *mux.Router) {
	router.HandleFunc("/products/{product_id}/models", h.CreateModel).Methods("POST", "OPTIONS")
	router.HandleFunc("/products/{product_id}/models", h.GetProductModels).Methods("GET", "OPTIONS")
	router.HandleFunc("/models/{model_id}", h.UpdateModel).Methods("PUT", "OPTIONS")
	router.HandleFunc("/models/{model_id}", h.DeleteModel).Methods("DELETE", "OPTIONS")
}
