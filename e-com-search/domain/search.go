package domain

// SearchRequest represents a search query request
type SearchRequest struct {
	Query         string        `json:"query"`
	Type          string        `json:"type,omitempty"` // product, requirement, shop, or empty for product
	Filters       SearchFilters `json:"filters,omitempty"`
	Sort          string        `json:"sort,omitempty"` // price_asc, price_desc, rating, relevance, date
	Page          int           `json:"page"`
	Limit         int           `json:"limit"`
	IncludeFacets bool          `json:"include_facets,omitempty"`
}

// SearchFilters represents all available filters
type SearchFilters struct {
	CategoryID  *string  `json:"category_id,omitempty"`
	Category    *string  `json:"category,omitempty"`
	ShopID      *string  `json:"shop_id,omitempty"`
	SellerID    *string  `json:"seller_id,omitempty"`
	PriceMin    *float64 `json:"price_min,omitempty"`
	PriceMax    *float64 `json:"price_max,omitempty"`
	MinRating   *float64 `json:"min_rating,omitempty"`
	InStockOnly bool     `json:"in_stock_only,omitempty"`
}

// SearchResponse represents search results
type SearchResponse struct {
	Query        string                `json:"query"`
	Total        int64                 `json:"total"`
	Page         int                   `json:"page"`
	Limit        int                   `json:"limit"`
	Products     []ProductDocument     `json:"products,omitempty"`
	Requirements []RequirementDocument `json:"requirements,omitempty"`
	Shops        []ShopDocument        `json:"shops,omitempty"`
	Facets       *SearchFacets         `json:"facets,omitempty"`
	Took         int64                 `json:"took_ms"` // Time taken in milliseconds
}

// SearchFacets represents aggregation results for faceted search
type SearchFacets struct {
	Categories   []FacetBucket `json:"categories,omitempty"`
	PriceRanges  []FacetBucket `json:"price_ranges,omitempty"`
	Ratings      []FacetBucket `json:"ratings,omitempty"`
	Availability []FacetBucket `json:"availability,omitempty"`
}

// FacetBucket represents a single facet option
type FacetBucket struct {
	Key   string `json:"key"`
	Count int64  `json:"count"`
}

// SuggestionRequest represents an autocomplete request
type SuggestionRequest struct {
	Query string `json:"query"`
	Limit int    `json:"limit"`
}

// SuggestionResponse represents autocomplete suggestions
type SuggestionResponse struct {
	Query       string       `json:"query"`
	Suggestions []Suggestion `json:"suggestions"`
}

// Suggestion represents a single suggestion item
type Suggestion struct {
	Text  string  `json:"text"`
	Score float64 `json:"score,omitempty"`
}

// Validate validates the search request
func (sr *SearchRequest) Validate() error {
	if sr.Page < 1 {
		sr.Page = 1
	}
	if sr.Limit < 1 {
		sr.Limit = 10
	}
	if sr.Limit > 100 {
		sr.Limit = 100
	}
	return nil
}
