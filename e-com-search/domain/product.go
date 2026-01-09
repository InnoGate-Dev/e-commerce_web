package domain

import (
	"time"
)

// ProductDocument represents a product document in Elasticsearch
type ProductDocument struct {
	ID              string           `json:"id"`
	ShopID          string           `json:"shop_id"`
	SellerID        string           `json:"seller_id"`
	Name            string           `json:"name"`
	Description     *string          `json:"description,omitempty"`
	CategoryID      *string          `json:"category_id,omitempty"`
	CategoryName    *string          `json:"category_name,omitempty"`
	RetailPrice     *float64         `json:"retail_price,omitempty"`
	WholesalePrice  *float64         `json:"wholesale_price,omitempty"`
	MinOrderQty     int              `json:"min_order_qty"`
	StockQuantity   int              `json:"stock_quantity"`
	Images          []string         `json:"images,omitempty"`
	ShopName        *string          `json:"shop_name,omitempty"`
	SellerName      *string          `json:"seller_name,omitempty"`
	SellerBusiness  *string          `json:"seller_business,omitempty"`
	AverageRating   *float64         `json:"average_rating,omitempty"`
	ReviewCount     *int             `json:"review_count,omitempty"`
	ModelCount      *int             `json:"model_count,omitempty"`
	Models          []ProductModel   `json:"models,omitempty"`
	InStock         bool             `json:"in_stock"`
	CreatedAt       time.Time        `json:"created_at"`
	UpdatedAt       time.Time        `json:"updated_at"`
	PopularityScore float64          `json:"popularity_score,omitempty"`
}

// ProductModel represents a product variant/model
type ProductModel struct {
	ID            string   `json:"id"`
	ModelName     string   `json:"model_name"`
	Price         *float64 `json:"price,omitempty"`
	StockQuantity int      `json:"stock_quantity"`
	Image         *string  `json:"image,omitempty"`
}

// CalculatePopularityScore calculates a score for ranking
func (p *ProductDocument) CalculatePopularityScore() float64 {
	score := 0.0

	// Reviews contribute to popularity
	if p.ReviewCount != nil && p.AverageRating != nil {
		score += float64(*p.ReviewCount) * (*p.AverageRating / 5.0) * 10
	}

	// Stock availability
	if p.InStock {
		score += 5
	}

	return score
}
