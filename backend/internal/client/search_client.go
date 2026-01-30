package client

import (
	"bytes"
	"encoding/json"
	"fmt"
	"net/http"
	"time"

	"ecommce-backend/internal/domain"
)

type SearchClient struct {
	baseURL    string
	httpClient *http.Client
}

func NewSearchClient(baseURL string) *SearchClient {
	return &SearchClient{
		baseURL: baseURL,
		httpClient: &http.Client{
			Timeout: 5 * time.Second,
		},
	}
}

func (c *SearchClient) IndexShop(shop *domain.Shop) error {
	url := fmt.Sprintf("%s/index/shop", c.baseURL)
	
	// Create a document for indexing - can customize if we don't want to index everything
	doc := map[string]interface{}{
		"id":          shop.ID,
		"seller_id":   shop.SellerID,
		"shop_name":   shop.ShopName,
		"description": shop.Description,
		"logo":        shop.Logo,
		"banner":      shop.Banner,
		"status":      shop.Status,
		"created_at":  shop.CreatedAt.Unix(),
	}

	return c.sendRequest(url, doc)
}

func (c *SearchClient) IndexProduct(product *domain.Product) error {
	url := fmt.Sprintf("%s/index/product", c.baseURL)

	doc := map[string]interface{}{
		"id":              product.ID,
		"shop_id":         product.ShopID,
		"seller_id":       product.SellerID,
		"name":            product.Name,
		"category_id":     product.CategoryID,
		"retail_price":    product.RetailPrice,
		"wholesale_price": product.WholesalePrice,
		"description":     product.Description,
		// Using the first image for display if available
		"image":           "",
		"created_at":      product.CreatedAt.Unix(),
	}

	if len(product.Images) > 0 {
		doc["image"] = product.Images[0]
	}

	return c.sendRequest(url, doc)
}

func (c *SearchClient) IndexRequirement(req *domain.Requirement) error {
	url := fmt.Sprintf("%s/index/requirement", c.baseURL)

	doc := map[string]interface{}{
		"id":          req.ID,
		"customer_id": req.CustomerID,
		"name":        req.Name,
		"description": req.Description,
		"created_at":  req.CreatedAt.Unix(),
	}

	return c.sendRequest(url, doc)
}

func (c *SearchClient) sendRequest(url string, data interface{}) error {
	jsonData, err := json.Marshal(data)
	if err != nil {
		return err
	}

	req, err := http.NewRequest("POST", url, bytes.NewBuffer(jsonData))
	if err != nil {
		return err
	}
	req.Header.Set("Content-Type", "application/json")

	resp, err := c.httpClient.Do(req)
	if err != nil {
		return fmt.Errorf("failed to send search index request: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode >= 400 {
		return fmt.Errorf("search service returned status: %d", resp.StatusCode)
	}

	return nil
}
