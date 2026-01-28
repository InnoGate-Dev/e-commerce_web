package repository

import (
	"context"
	"database/sql"
	"fmt"

	"ecommce-backend/internal/domain"

	"github.com/google/uuid"
	"github.com/lib/pq"
)

type productRepository struct {
	db *sql.DB
}

// NewProductRepository creates a new PostgreSQL product repository
func NewProductRepository(db *sql.DB) ProductRepository {
	return &productRepository{
		db: db,
	}
}

// Create creates a new product in the database
func (r *productRepository) Create(ctx context.Context, product *domain.Product) error {
	query := `
		INSERT INTO products (id, shop_id, seller_id, name, category_id, retail_price, wholesale_price,
		                      min_order_qty, stock_quantity, description, images, created_at, updated_at)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, NOW(), NOW())
		RETURNING id, created_at, updated_at
	`

	product.ID = uuid.New()
	fmt.Printf("[ProductRepo.Create] Inserting product - ID: %s, Name: %s\n", product.ID, product.Name)
	fmt.Printf("[ProductRepo.Create] StockQuantity: %d, Images count: %d\n", product.StockQuantity, len(product.Images))
	
	err := r.db.QueryRowContext(ctx, query,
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
	).Scan(&product.ID, &product.CreatedAt, &product.UpdatedAt)

	if err != nil {
		fmt.Printf("[ProductRepo.Create] ERROR: Failed to insert: %v\n", err)
		return fmt.Errorf("failed to create product: %w", err)
	}

	fmt.Printf("[ProductRepo.Create] SUCCESS: Product created with ID: %s\n", product.ID)
	return nil
}

// GetByID gets a product by ID
func (r *productRepository) GetByID(ctx context.Context, id uuid.UUID) (*domain.Product, error) {
	query := `
		SELECT p.id, p.shop_id, p.seller_id, p.name, p.category_id, p.retail_price, p.wholesale_price,
		       p.min_order_qty, p.stock_quantity, p.description, p.images, p.created_at, p.updated_at,
		       c.name as category_name, s.name as shop_name, u.name as seller_name,
		       COALESCE(AVG(pr.rating), 0) as average_rating, COUNT(DISTINCT pr.id) as review_count,
		       COUNT(DISTINCT pm.model_id) as model_count
		FROM products p
		LEFT JOIN category c ON p.category_id = c.id
		LEFT JOIN shops s ON p.shop_id = s.id
		LEFT JOIN users u ON p.seller_id = u.id
		LEFT JOIN product_reviews pr ON p.id = pr.product_id
		LEFT JOIN product_models pm ON p.id = pm.product_id
		WHERE p.id = $1
		GROUP BY p.id, c.name, s.name, u.name
	`

	product := &domain.Product{}
	var categoryID sql.NullString
	var categoryName, shopName, sellerName sql.NullString
	var avgRating sql.NullFloat64
	var reviewCount, modelCount int

	err := r.db.QueryRowContext(ctx, query, id).Scan(
		&product.ID,
		&product.ShopID,
		&product.SellerID,
		&product.Name,
		&categoryID,
		&product.RetailPrice,
		&product.WholesalePrice,
		&product.MinOrderQty,
		&product.StockQuantity,
		&product.Description,
		&product.Images,
		&product.CreatedAt,
		&product.UpdatedAt,
		&categoryName,
		&shopName,
		&sellerName,
		&avgRating,
		&reviewCount,
		&modelCount,
	)

	if err != nil {
		if err == sql.ErrNoRows {
			return nil, fmt.Errorf("product not found")
		}
		return nil, fmt.Errorf("failed to get product: %w", err)
	}

	// Handle optional fields
	if categoryID.Valid {
		if parsedID, err := uuid.Parse(categoryID.String); err == nil {
			product.CategoryID = &parsedID
		}
	}
	if categoryName.Valid {
		product.CategoryName = &categoryName.String
	}
	if shopName.Valid {
		product.ShopName = &shopName.String
	}
	if sellerName.Valid {
		product.SellerName = &sellerName.String
	}
	if avgRating.Valid {
		product.AverageRating = &avgRating.Float64
	}
	product.ReviewCount = &reviewCount
	product.ModelCount = &modelCount

	return product, nil
}

// GetAll gets all products with filtering
func (r *productRepository) GetAll(ctx context.Context, filter domain.ProductFilter) ([]*domain.Product, int, error) {
	offset := (filter.Page - 1) * filter.Limit

	// Build query with filters
	query := `
		SELECT p.id, p.shop_id, p.seller_id, p.name, p.category_id, p.retail_price, p.wholesale_price,
		       p.min_order_qty, p.stock_quantity, p.description, p.images, p.created_at, p.updated_at,
		       c.name as category_name, s.name as shop_name, u.name as seller_name,
		       COALESCE(AVG(pr.rating), 0) as average_rating, COUNT(DISTINCT pr.id) as review_count,
		       COUNT(DISTINCT pm.model_id) as model_count
		FROM products p
		LEFT JOIN category c ON p.category_id = c.id
		LEFT JOIN shops s ON p.shop_id = s.id
		LEFT JOIN users u ON p.seller_id = u.id
		LEFT JOIN product_reviews pr ON p.id = pr.product_id
		LEFT JOIN product_models pm ON p.id = pm.product_id
		WHERE 1=1
	`

	countQuery := `SELECT COUNT(*) FROM products p WHERE 1=1`

	args := []interface{}{}
	argCount := 1

	// Apply filters
	if filter.CategoryID != nil {
		query += fmt.Sprintf(" AND p.category_id = $%d", argCount)
		countQuery += fmt.Sprintf(" AND p.category_id = $%d", argCount)
		args = append(args, *filter.CategoryID)
		argCount++
	}

	if filter.ShopID != nil {
		query += fmt.Sprintf(" AND p.shop_id = $%d", argCount)
		countQuery += fmt.Sprintf(" AND p.shop_id = $%d", argCount)
		args = append(args, *filter.ShopID)
		argCount++
	}

	if filter.SellerID != nil {
		query += fmt.Sprintf(" AND p.seller_id = $%d", argCount)
		countQuery += fmt.Sprintf(" AND p.seller_id = $%d", argCount)
		args = append(args, *filter.SellerID)
		argCount++
	}

	if filter.PriceType != nil {
		if *filter.PriceType == "retail" {
			query += " AND p.retail_price IS NOT NULL"
			countQuery += " AND p.retail_price IS NOT NULL"
		} else if *filter.PriceType == "wholesale" {
			query += " AND p.wholesale_price IS NOT NULL"
			countQuery += " AND p.wholesale_price IS NOT NULL"
		}
	}

	if filter.MinPrice != nil {
		query += fmt.Sprintf(" AND (p.retail_price >= $%d OR p.wholesale_price >= $%d)", argCount, argCount)
		countQuery += fmt.Sprintf(" AND (p.retail_price >= $%d OR p.wholesale_price >= $%d)", argCount, argCount)
		args = append(args, *filter.MinPrice)
		argCount++
	}

	if filter.MaxPrice != nil {
		query += fmt.Sprintf(" AND (p.retail_price <= $%d OR p.wholesale_price <= $%d)", argCount, argCount)
		countQuery += fmt.Sprintf(" AND (p.retail_price <= $%d OR p.wholesale_price <= $%d)", argCount, argCount)
		args = append(args, *filter.MaxPrice)
		argCount++
	}

	if filter.Search != nil && *filter.Search != "" {
		query += fmt.Sprintf(" AND p.name ILIKE $%d", argCount)
		countQuery += fmt.Sprintf(" AND p.name ILIKE $%d", argCount)
		args = append(args, "%"+*filter.Search+"%")
		argCount++
	}

	// Get total count
	var totalCount int
	err := r.db.QueryRowContext(ctx, countQuery, args...).Scan(&totalCount)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to count products: %w", err)
	}

	// Add GROUP BY and pagination
	query += ` GROUP BY p.id, c.name, s.name, u.name
	           ORDER BY p.created_at DESC LIMIT $` + fmt.Sprintf("%d", argCount) + ` OFFSET $` + fmt.Sprintf("%d", argCount+1)
	args = append(args, filter.Limit, offset)

	rows, err := r.db.QueryContext(ctx, query, args...)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to get products: %w", err)
	}
	defer rows.Close()

	products := []*domain.Product{}
	for rows.Next() {
		product := &domain.Product{}
		var categoryID sql.NullString
		var categoryName, shopName, sellerName sql.NullString
		var avgRating sql.NullFloat64
		var reviewCount, modelCount int

		err := rows.Scan(
			&product.ID,
			&product.ShopID,
			&product.SellerID,
			&product.Name,
			&categoryID,
			&product.RetailPrice,
			&product.WholesalePrice,
			&product.MinOrderQty,
			&product.StockQuantity,
			&product.Description,
			&product.Images,
			&product.CreatedAt,
			&product.UpdatedAt,
			&categoryName,
			&shopName,
			&sellerName,
			&avgRating,
			&reviewCount,
			&modelCount,
		)
		if err != nil {
			return nil, 0, fmt.Errorf("failed to scan product: %w", err)
		}

		// Handle optional fields
		if categoryID.Valid {
			if parsedID, err := uuid.Parse(categoryID.String); err == nil {
				product.CategoryID = &parsedID
			}
		}
		if categoryName.Valid {
			product.CategoryName = &categoryName.String
		}
		if shopName.Valid {
			product.ShopName = &shopName.String
		}
		if sellerName.Valid {
			product.SellerName = &sellerName.String
		}
		if avgRating.Valid {
			product.AverageRating = &avgRating.Float64
		}
		product.ReviewCount = &reviewCount
		product.ModelCount = &modelCount

		products = append(products, product)
	}

	return products, totalCount, nil
}

// GetBySeller gets products by seller with pagination
func (r *productRepository) GetBySeller(ctx context.Context, sellerID uuid.UUID, page, limit int) ([]*domain.Product, int, error) {
	filter := domain.ProductFilter{
		SellerID: &sellerID,
		Page:     page,
		Limit:    limit,
	}
	return r.GetAll(ctx, filter)
}

// Update updates a product with partial updates
func (r *productRepository) Update(ctx context.Context, id uuid.UUID, updates map[string]any) error {
	// Build dynamic update query
	setClause := ""
	args := []interface{}{}
	argCount := 1

	fmt.Printf("[ProductRepo.Update] Updating product %s with %d fields\n", id, len(updates))
	for key, value := range updates {
		fmt.Printf("[ProductRepo.Update] Field: %s, Value type: %T\n", key, value)
		if argCount > 1 {
			setClause += ", "
		}
		setClause += fmt.Sprintf("%s = $%d", key, argCount)
		
		// Handle []string type for PostgreSQL arrays
		if strSlice, ok := value.([]string); ok {
			args = append(args, pq.Array(strSlice))
		} else {
			args = append(args, value)
		}
		argCount++
	}

	if len(args) == 0 {
		return fmt.Errorf("no fields to update")
	}

	query := fmt.Sprintf("UPDATE products SET %s WHERE id = $%d", setClause, argCount)
	args = append(args, id)

	fmt.Printf("[ProductRepo.Update] SQL Query: %s\n", query)
	fmt.Printf("[ProductRepo.Update] Args count: %d\n", len(args))

	result, err := r.db.ExecContext(ctx, query, args...)
	if err != nil {
		fmt.Printf("[ProductRepo.Update] ERROR: Failed to execute query: %v\n", err)
		return fmt.Errorf("failed to update product: %w", err)
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return fmt.Errorf("failed to get rows affected: %w", err)
	}

	if rowsAffected == 0 {
		return fmt.Errorf("product not found")
	}

	fmt.Printf("[ProductRepo.Update] Successfully updated %d rows\n", rowsAffected)
	return nil
}

// Delete deletes a product by ID
func (r *productRepository) Delete(ctx context.Context, id uuid.UUID) error {
	query := `DELETE FROM products WHERE id = $1`

	result, err := r.db.ExecContext(ctx, query, id)
	if err != nil {
		return fmt.Errorf("failed to delete product: %w", err)
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return fmt.Errorf("failed to get rows affected: %w", err)
	}

	if rowsAffected == 0 {
		return fmt.Errorf("product not found")
	}

	return nil
}

// GetByShop gets products by shop with pagination
func (r *productRepository) GetByShop(ctx context.Context, shopID uuid.UUID, page, limit int) ([]*domain.Product, int, error) {
	offset := (page - 1) * limit

	// Query to get products by shop
	query := `
		SELECT p.id, p.shop_id, p.seller_id, p.name, p.category_id, p.retail_price, p.wholesale_price,
		       p.min_order_qty, p.stock_quantity, p.description, p.images, p.created_at, p.updated_at,
		       c.name as category_name, s.name as shop_name,
		       COALESCE(AVG(pr.rating), 0) as average_rating, COUNT(DISTINCT pr.id) as review_count,
		       COUNT(DISTINCT pm.model_id) as model_count
		FROM products p
		LEFT JOIN category c ON p.category_id = c.id
		LEFT JOIN shops s ON p.shop_id = s.id
		LEFT JOIN product_reviews pr ON p.id = pr.product_id
		LEFT JOIN product_models pm ON p.id = pm.product_id
		WHERE p.shop_id = $1
		GROUP BY p.id, c.name, s.name
		ORDER BY p.created_at DESC
		LIMIT $2 OFFSET $3
	`

	// Count query
	countQuery := `SELECT COUNT(*) FROM products WHERE shop_id = $1`

	// Get total count
	var totalCount int
	err := r.db.QueryRowContext(ctx, countQuery, shopID).Scan(&totalCount)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to count products: %w", err)
	}

	rows, err := r.db.QueryContext(ctx, query, shopID, limit, offset)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to get products by shop: %w", err)
	}
	defer rows.Close()

	products := []*domain.Product{}
	for rows.Next() {
		product := &domain.Product{}
		var categoryID sql.NullString
		var categoryName, shopName sql.NullString
		var avgRating sql.NullFloat64
		var reviewCount, modelCount int

		err := rows.Scan(
			&product.ID,
			&product.ShopID,
			&product.SellerID,
			&product.Name,
			&categoryID,
			&product.RetailPrice,
			&product.WholesalePrice,
			&product.MinOrderQty,
			&product.StockQuantity,
			&product.Description,
			&product.Images,
			&product.CreatedAt,
			&product.UpdatedAt,
			&categoryName,
			&shopName,
			&avgRating,
			&reviewCount,
			&modelCount,
		)
		if err != nil {
			return nil, 0, fmt.Errorf("failed to scan product: %w", err)
		}

		// Handle optional fields
		if categoryID.Valid {
			if parsedID, err := uuid.Parse(categoryID.String); err == nil {
				product.CategoryID = &parsedID
			}
		}
		if categoryName.Valid {
			product.CategoryName = &categoryName.String
		}
		if shopName.Valid {
			product.ShopName = &shopName.String
		}
		if avgRating.Valid {
			product.AverageRating = &avgRating.Float64
		}
		product.ReviewCount = &reviewCount
		product.ModelCount = &modelCount

		products = append(products, product)
	}

	return products, totalCount, nil
}

