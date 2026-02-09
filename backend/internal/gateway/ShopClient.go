package gateway

import (
	"bytes"
	"ecommce-backend/internal/domain"
	"encoding/json"
	"fmt"
	"net/http"
	"time"
)

type ShopClient struct {
	baseURL    string
	httpClient *http.Client
}

func NewShopClient(baseURL string) *ShopClient {
	return &ShopClient{
		baseURL: baseURL,
		httpClient: &http.Client{
			Timeout: 5 * time.Second,
		},
	}
}

type shopEventPayload struct {
	Id          string  `json:"id"`
	SellerId    string  `json:"seller_id"`
	Name        string  `json:"name"`
	Description string  `json:"description,omitempty"`
	Logo        string  `json:"logo,omitempty"`
	Banner      string  `json:"banner,omitempty"`
	Status      string  `json:"status"`
}

func (c *ShopClient) NotifyShopCreated(shop *domain.Shop) error {
	var description string
	if shop.Description != nil {
		description = *shop.Description
	}

	var logo string
	if shop.Logo != nil {
		logo = *shop.Logo
	}

	var banner string
	if shop.Banner != nil {
		banner = *shop.Banner
	}

	payload := shopEventPayload{
		Id:          shop.ID.String(),
		SellerId:    shop.SellerID.String(),
		Name:        shop.ShopName,
		Description: description,
		Logo:        logo,
		Banner:      banner,
		Status:      shop.Status,
	}

	return c.sendRequest(http.MethodPost, "/api/v1/shops", payload)
}

func (c *ShopClient) NotifyShopUpdated(shop *domain.Shop) error {
	var description string
	if shop.Description != nil {
		description = *shop.Description
	}

	var logo string
	if shop.Logo != nil {
		logo = *shop.Logo
	}

	var banner string
	if shop.Banner != nil {
		banner = *shop.Banner
	}

	payload := shopEventPayload{
		Id:          shop.ID.String(),
		SellerId:    shop.SellerID.String(),
		Name:        shop.ShopName,
		Description: description,
		Logo:        logo,
		Banner:      banner,
		Status:      shop.Status,
	}

	return c.sendRequest(http.MethodPut, "/api/v1/shops", payload)
}

func (c *ShopClient) NotifyShopDeleted(shopID string) error {
	url := fmt.Sprintf("%s/api/v1/shops/%s", c.baseURL, shopID)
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

func (c *ShopClient) sendRequest(method, endpoint string, payload interface{}) error {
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