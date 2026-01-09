package service

import (
	"context"
	"database/sql"
	"ecommce-backend/internal/domain"
	"fmt"
	"time"

	"github.com/lib/pq"
)

// CreateWithModels creates a product with its models in a single transaction
func (s *ProductService) CreateWithModels(ctx context.Context, product *domain.Product, models []*domain.ProductModel) error {
	// Validate product
	if product.Name == "" {
		return ErrInvalidInput
	}
	if (product.RetailPrice == nil || *product.RetailPrice <= 0) && (product.WholesalePrice == nil || *product.WholesalePrice <= 0) {
		return ErrInvalidInput
	}

	// Validate seller exists
	_, err := s.userRepo.GetUser(ctx, product.SellerID)
	if err != nil {
		return ErrUserNotFound
	}

	// Set timestamps
	now := time.Now()
	product.CreatedAt = now
	product.UpdatedAt = now

	// Get database connection for transaction
	// We need to access the underlying *sql.DB from the repository
	// This is a simplified approach - you may need to adjust based on your repository implementation
	db, err := s.getDB()
	if err != nil {
		return fmt.Errorf("failed to get database connection: %w", err)
	}

	// Begin transaction
	tx, err := db.BeginTx(ctx, nil)
	if err != nil {
		return fmt.Errorf("failed to begin transaction: %w", err)
	}
	defer tx.Rollback() // Rollback if not committed

	fmt.Printf("[ProductService.CreateWithModels] Starting transaction\\n")
	fmt.Printf("[ProductService.CreateWithModels] Product ID: %s\\n", product.ID)
	fmt.Printf("[ProductService.CreateWithModels] Models count: %d\\n", len(models))

	// Create product
	if err := s.createProductInTransaction(ctx, tx, product); err != nil {
		fmt.Printf("[ProductService.CreateWithModels] ERROR: Failed to create product: %v\\n", err)
		return err
	}

	// Create models if provided
	for i, model := range models {
		if err := s.createProductModelInTransaction(ctx, tx, model); err != nil {
			fmt.Printf("[ProductService.CreateWithModels] ERROR: Failed to create model %d: %v\\n", i, err)
			return fmt.Errorf("failed to create product model: %w", err)
		}
		fmt.Printf("[ProductService.CreateWithModels] Created model %d: %s\\n", i, model.ModelID)
	}

	// Commit transaction
	if err := tx.Commit(); err != nil {
		fmt.Printf("[ProductService.CreateWithModels] ERROR: Failed to commit transaction: %v\\n", err)
		return fmt.Errorf("failed to commit transaction: %w", err)
	}

	fmt.Printf("[ProductService.CreateWithModels] SUCCESS: Transaction committed\\n")
	return nil
}

// Helper method to get database connection
func (s *ProductService) getDB() (*sql.DB, error) {
	if s.db == nil {
		return nil, fmt.Errorf("database connection not available")
	}
	return s.db, nil
}

// createProductInTransaction creates a product within an existing transaction
func (s *ProductService) createProductInTransaction(ctx context.Context, tx *sql.Tx, product *domain.Product) error {
	query := `
		INSERT INTO products (
			id, shop_id, seller_id, name, category_id, retail_price, 
			wholesale_price, min_order_qty, stock_quantity, description, images, 
			created_at, updated_at
		) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
	`

	_, err := tx.ExecContext(ctx, query,
		product.ID,
		product.ShopID,
		product.SellerID,
		product.Name,
		product.CategoryID,
		product.RetailPrice,
		product.WholesalePrice,
		product.MinOrderQty,
		product.StockQuantity,
		product.Description,
		pq.Array(product.Images),
		product.CreatedAt,
		product.UpdatedAt,
	)

	return err
}

// createProductModelInTransaction creates a product model within an existing transaction
func (s *ProductService) createProductModelInTransaction(ctx context.Context, tx *sql.Tx, model *domain.ProductModel) error {
	query := `
		INSERT INTO product_models (
			model_id, product_id, model_name, model_description, model_retail_price, 
			model_whole_sale, stock_quantity, images, created_at, updated_at
		) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW())
	`

	_, err := tx.ExecContext(ctx, query,
		model.ModelID,
		model.ProductID,
		model.ModelName,
		model.ModelDescription,
		model.ModelRetailPrice,
		model.ModelWholesalePrice,
		model.StockQuantity,
		pq.Array(model.Images),
	)

	return err
}
