package repository

import (
	"database/sql"
)

// Repositories holds all repository instances
type Repositories struct {
	User        UserRepository
	Category    CategoryRepository
	Product     ProductRepository
	Quotation   QuotationRepository
	Order       OrderRepository
	Review      ReviewRepository
	Requirement RequirementRepository
}

// NewRepositories creates all repository instances with the given database connection
func NewRepositories(db *sql.DB) *Repositories {
	return &Repositories{
		User:        NewUserRepository(db),
		Category:    NewCategoryRepository(db),
		Product:     NewProductRepository(db),
		Quotation:   NewQuotationRepository(db),
		Order:       NewOrderRepository(db),
		Review:      NewReviewRepository(db),
		Requirement: NewRequirementRepository(db),
	}
}
