package domain

// SyncRequest represents a request to sync product data
type SyncRequest struct {
	Products []ProductDocument `json:"products"`
}

// SyncResponse represents the response from a sync operation
type SyncResponse struct {
	Success       bool     `json:"success"`
	IndexedCount  int      `json:"indexed_count"`
	FailedCount   int      `json:"failed_count"`
	Errors        []string `json:"errors,omitempty"`
	TookMs        int64    `json:"took_ms"`
}

// ProductSyncRequest represents a single product sync
type ProductSyncRequest struct {
	Product ProductDocument `json:"product"`
}

// DeleteRequest represents a delete request
type DeleteRequest struct {
	ProductID string `json:"product_id"`
}

// DeleteResponse represents delete confirmation
type DeleteResponse struct {
	Success   bool   `json:"success"`
	ProductID string `json:"product_id"`
	Message   string `json:"message,omitempty"`
}

// RequirementSyncRequest represents a bulk requirement sync
type RequirementSyncRequest struct {
	Requirements []RequirementDocument `json:"requirements"`
}

// SingleRequirementSyncRequest represents a single requirement sync
type SingleRequirementSyncRequest struct {
	Requirement RequirementDocument `json:"requirement"`
}

// ShopSyncRequest represents a bulk shop sync
type ShopSyncRequest struct {
	Shops []ShopDocument `json:"shops"`
}

// SingleShopSyncRequest represents a single shop sync
type SingleShopSyncRequest struct {
	Shop ShopDocument `json:"shop"`
}
