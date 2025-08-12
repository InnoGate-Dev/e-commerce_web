package repository

import (
	"database/sql"

	"ecommce-backend/internal/repository"
)

// Repositories holds all repository instances
type Repositories struct {
	User        repository.UserRepository
	Category    repository.CategoryRepository
	Product     repository.ProductRepository
	Quotation   repository.QuotationRepository
	Order       repository.OrderRepository
	Review      repository.ReviewRepository
	Requirement repository.RequirementRepository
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
