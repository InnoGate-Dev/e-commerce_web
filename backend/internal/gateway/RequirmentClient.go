package gateway

import (
	"bytes"
	"ecommce-backend/internal/domain"
	"encoding/json"
	"fmt"
	"net/http"
	"time"
)

type RequirementsClient struct {
	baseURL    string
	httpClient *http.Client
}

func NewRequirementsClient(baseURL string) *RequirementsClient {
	return &RequirementsClient{
		baseURL: baseURL,
		httpClient: &http.Client{
			Timeout: 5 * time.Second,
		},
	}
}


type requirementEventPayload struct {
	Id          string  `json:"id"`
	Name        string  `json:"name,omitempty"`
	Description string  `json:"description,omitempty"`
	Quantity    int     `json:"quantity,omitempty"`
}



// update requriment create 
func (ReqCli *RequirementsClient) NotifyRequirementCreated( requirment *domain.Requirement) error{
	var Description string
	if requirment.Description != nil {
		Description = *requirment.Description
	}
	var Quantity int
	if requirment.Quantity != nil {
		Quantity = *requirment.Quantity
	}

	payload := requirementEventPayload{
		Id:          requirment.ID.String(),
		Name:        requirment.Name,
		Description: Description,
		Quantity:    Quantity,
	}

	return ReqCli.sendRequest(http.MethodPost, "/api/v1/requirements", payload)
}

func (ReqCli *RequirementsClient) NotifyRequirementUpdated(requirment *domain.Requirement) error {
	var Description string
	if requirment.Description != nil {
		Description = *requirment.Description
	}
	var Quantity int
	if requirment.Quantity != nil {
		Quantity = *requirment.Quantity
	}

	payload := requirementEventPayload{
		Id:          requirment.ID.String(),
		Name:        requirment.Name,
		Description: Description,
		Quantity:    Quantity,
	}

	return ReqCli.sendRequest(http.MethodPut, "/api/v1/requirements", payload)
}

func (ReqCli *RequirementsClient) NotifyRequirementDeleted(requirementID string) error {
	url := fmt.Sprintf("%s/api/v1/requirements/%s", ReqCli.baseURL, requirementID)
	req, err := http.NewRequest(http.MethodDelete, url, nil)
	if err != nil {
		return fmt.Errorf("failed to create request: %v", err)
	}

	resp, err := ReqCli.httpClient.Do(req)
	if err != nil {
		return fmt.Errorf("failed to send request: %v", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return fmt.Errorf("gateway returned error status: %d", resp.StatusCode)
	}

	return nil
}

func (c *RequirementsClient) sendRequest(method, endpoint string, payload interface{}) error {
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
