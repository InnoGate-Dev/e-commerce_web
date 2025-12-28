package repository

import (
	"database/sql"
)

// Repositories holds all repository instances
type Repositories struct {
	User          UserRepository
	Category      CategoryRepository
	Product       ProductRepository
	Shop          ShopRepository
	Quotation     QuotationRepository
	QuotationItem QuotationItemRepository
	Order         OrderRepository
	Review        ReviewRepository
	Requirement   RequirementRepository
	Cart          CartRepository
	ProductModel  ProductModelRepository
}

// NewRepositories creates all repository instances with the given database connection
func NewRepositories(db *sql.DB) *Repositories {
	return &Repositories{
		User:          NewUserRepository(db),
		Category:      NewCategoryRepository(db),
		Product:       NewProductRepository(db),
		Shop:          NewShopRepository(db),
		Quotation:     NewQuotationRepository(db),
		QuotationItem: NewQuotationItemRepository(db),
		Order:         NewOrderRepository(db),
		Review:        NewReviewRepository(db),
		Requirement:   NewRequirementRepository(db),
		Cart:          NewCartRepository(db),
		ProductModel:  NewProductModelRepository(db),
	}
}

