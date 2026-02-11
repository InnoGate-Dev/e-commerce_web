package gateway

import (
	"bytes"
	"encoding/json"
	"fmt"
	"net/http"
	"time"

	"ecommce-backend/internal/domain"
)

type Client struct {
	baseURL    string
	httpClient *http.Client
}

func NewClient(baseURL string) *Client {
	return &Client{
		baseURL: baseURL,
		httpClient: &http.Client{
			Timeout: 5 * time.Second,
		},
	}
}

type productEventPayload struct {
	Id          string  `json:"id"`
	Name        string  `json:"name,omitempty"`
	Description string  `json:"description,omitempty"`
	Price       float64 `json:"price,omitempty"`
	CategoryId  string  `json:"category_id,omitempty"`
	ShopId      string  `json:"shop_id,omitempty"`
	ImageUrl    string  `json:"image_url,omitempty"`
}

func (c *Client) NotifyProductCreated(product *domain.Product) error {
	var price float64
	if product.RetailPrice != nil {
		price = *product.RetailPrice
	} else if product.WholesalePrice != nil {
		price = *product.WholesalePrice
	}

	var description string
	if product.Description != nil {
		description = *product.Description
	}

	var categoryId string
	if product.CategoryID != nil {
		categoryId = product.CategoryID.String()
	}

	var imageUrl string
	if len(product.Images) > 0 {
		imageUrl = product.Images[0]
	}

	payload := productEventPayload{
		Id:          product.ID.String(),
		Name:        product.Name,
		Description: description,
		Price:       price,
		CategoryId:  categoryId,
		ShopId:      product.ShopID.String(),
		ImageUrl:    imageUrl,
	}
	fmt.Println("Product Create Payload ===> ")
	fmt.Println(payload)
	return c.sendRequest(http.MethodPost, "/api/v1/products", payload)
}

func (c *Client) NotifyProductUpdated(product *domain.Product) error {
	var price float64
	if product.RetailPrice != nil {
		price = *product.RetailPrice
	} else if product.WholesalePrice != nil {
		price = *product.WholesalePrice
	}

	var description string
	if product.Description != nil {
		description = *product.Description
	}

	var categoryId string
	if product.CategoryID != nil {
		categoryId = product.CategoryID.String()
	}

	var imageUrl string
	if len(product.Images) > 0 {
		imageUrl = product.Images[0]
	}

	payload := productEventPayload{
		Id:          product.ID.String(),
		Name:        product.Name,
		Description: description,
		Price:       price,
		CategoryId:  categoryId,
		ShopId:      product.ShopID.String(),
		ImageUrl:    imageUrl,
	}

	return c.sendRequest(http.MethodPut, "/api/v1/products", payload)
}

func (c *Client) NotifyProductDeleted(productID string) error {
	url := fmt.Sprintf("%s/api/v1/products/%s", c.baseURL, productID)
	print(url);
	req, err := http.NewRequest(http.MethodDelete, url, nil)
	if err != nil {
		return fmt.Errorf("failed to create request: %v", err)
	}

	resp, err := c.httpClient.Do(req)
	if err != nil {
		return fmt.Errorf("failed to send request: %v", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return fmt.Errorf("gateway returned error status: %d", resp.StatusCode)
	}

	return nil
}

func (c *Client) sendRequest(method, endpoint string, payload interface{}) error {
	body, err := json.Marshal(payload)
	if err != nil {
		return fmt.Errorf("failed to marshal payload: %v", err)
	}

	url := fmt.Sprintf("%s%s", c.baseURL, endpoint)
	req, err := http.NewRequest(method, url, bytes.NewBuffer(body))
	if err != nil {
		return fmt.Errorf("failed to create request: %v", err)
	}
	req.Header.Set("Content-Type", "application/json")

	resp, err := c.httpClient.Do(req)
	if err != nil {
		return fmt.Errorf("failed to send request: %v", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return fmt.Errorf("gateway returned error status: %d", resp.StatusCode)
	}

	return nil
}
