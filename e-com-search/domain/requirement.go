package domain

import "time"

// RequirementDocument represents a requirement document in Elasticsearch
type RequirementDocument struct {
	ID          string    `json:"id"`
	Title       string    `json:"title"`
	Description string    `json:"description"`
	UserID      string    `json:"user_id"`
	Budget      *float64  `json:"budget,omitempty"`
	Status      string    `json:"status"` // e.g., open, closed
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
}
