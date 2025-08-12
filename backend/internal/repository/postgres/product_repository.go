package repository

import (
	"context"
	"database/sql"
	"fmt"
	"strconv"

	"ecommce-backend/internal/domain"
	query "ecommce-backend/internal/query/postgres"
	"ecommce-backend/internal/repository"

	"github.com/google/uuid"
	"github.com/lib/pq"
)

type productRepository struct {
	db      *sql.DB
	queries *query.Queries
}

// NewProductRepository creates a new PostgreSQL product repository
func NewProductRepository(db *sql.DB) repository.ProductRepository {
	return &productRepository{
		db:      db,
		queries: query.New(db),
	}
}

// Create creates a new product in the database
func (r *productRepository) Create(ctx context.Context, product *domain.Product) error {
	var categoryID uuid.NullUUID
	if product.CategoryID != nil {
		categoryID = uuid.NullUUID{UUID: uuid.New(), Valid: true} // This would need proper category UUID conversion
	}

	params := query.CreateProductParams{
		SellerID:    uuid.NullUUID{UUID: product.SellerID, Valid: true},
		Name:        product.Name,
		CategoryID:  categoryID,
		Price:       fmt.Sprintf("%.2f", product.Price),
		MinOrderQty: sql.NullInt32{Int32: int32(product.MinOrderQty), Valid: true},
		Type:        product.Type,
		Description: stringPtrToNullString(product.Description),
		Images:      product.Images,
	}

	createdProduct, err := r.queries.CreateProduct(ctx, params)
	if err != nil {
		return fmt.Errorf("failed to create product: %w", err)
	}

	// Update the product with generated data
	product.ID = createdProduct.ID
	product.CreatedAt = createdProduct.CreatedAt
	product.UpdatedAt = createdProduct.UpdatedAt

	return nil
}

// GetByID gets a product by ID
func (r *productRepository) GetByID(ctx context.Context, id uuid.UUID) (*domain.Product, error) {
	productRow, err := r.queries.GetProductByID(ctx, id)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, fmt.Errorf("product not found")
		}
		return nil, fmt.Errorf("failed to get product: %w", err)
	}

	return sqlcProductRowToDomain(productRow), nil
}

// GetAll gets all products with filtering
func (r *productRepository) GetAll(ctx context.Context, filter domain.ProductFilter) ([]*domain.Product, int, error) {
	offset := (filter.Page - 1) * filter.Limit

	// Build search parameters using the generated column names
	params := query.GetAllProductsParams{
		Limit:  int32(filter.Limit),
		Offset: int32(offset),
	}

	// Set optional filters using column names
	if filter.CategoryID != nil {
		params.Column1 = int32(*filter.CategoryID)
	} else {
		params.Column1 = 0 // NULL equivalent for category filter
	}
	if filter.Type != nil {
		params.Column2 = *filter.Type
	} else {
		params.Column2 = ""
	}
	if filter.MinPrice != nil {
		params.Column3 = fmt.Sprintf("%.2f", *filter.MinPrice)
	} else {
		params.Column3 = "0"
	}
	if filter.MaxPrice != nil {
		params.Column4 = fmt.Sprintf("%.2f", *filter.MaxPrice)
	} else {
		params.Column4 = "999999999"
	}
	if filter.SellerID != nil {
		params.Column5 = *filter.SellerID
	} else {
		params.Column5 = uuid.Nil
	}
	if filter.Search != nil {
		params.Column6 = *filter.Search
	} else {
		params.Column6 = ""
	}

	products, err := r.queries.GetAllProducts(ctx, params)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to get products: %w", err)
	}

	// Get total count with the same filters
	countParams := query.CountAllProductsParams{
		Column1: params.Column1,
		Column2: params.Column2,
		Column3: params.Column3,
		Column4: params.Column4,
		Column5: params.Column5,
		Column6: params.Column6,
	}

	totalCount, err := r.queries.CountAllProducts(ctx, countParams)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to count products: %w", err)
	}

	domainProducts := make([]*domain.Product, len(products))
	for i, product := range products {
		domainProducts[i] = sqlcProductAllRowToDomain(product)
	}

	return domainProducts, int(totalCount), nil
}

// GetBySeller gets products by seller with pagination
func (r *productRepository) GetBySeller(ctx context.Context, sellerID uuid.UUID, page, limit int) ([]*domain.Product, int, error) {
	offset := (page - 1) * limit

	params := query.GetProductsBySellerParams{
		SellerID: uuid.NullUUID{UUID: sellerID, Valid: true},
		Limit:    int32(limit),
		Offset:   int32(offset),
	}

	products, err := r.queries.GetProductsBySeller(ctx, params)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to get products by seller: %w", err)
	}

	// Get total count
	totalCount, err := r.queries.CountProductsBySeller(ctx, uuid.NullUUID{UUID: sellerID, Valid: true})
	if err != nil {
		return nil, 0, fmt.Errorf("failed to count products by seller: %w", err)
	}

	domainProducts := make([]*domain.Product, len(products))
	for i, product := range products {
		domainProducts[i] = sqlcProductSellerRowToDomain(product)
	}

	return domainProducts, int(totalCount), nil
}

// Update updates a product with partial updates
func (r *productRepository) Update(ctx context.Context, id uuid.UUID, updates map[string]any) error {
	// Get existing product first
	existing, err := r.queries.GetProductByID(ctx, id)
	if err != nil {
		return fmt.Errorf("failed to get existing product: %w", err)
	}

	// Prepare update parameters with existing values as defaults
	params := query.UpdateProductParams{
		ID:          id,
		Name:        existing.Name,
		CategoryID:  existing.CategoryID,
		Price:       existing.Price,
		MinOrderQty: existing.MinOrderQty,
		Type:        existing.Type,
		Description: existing.Description,
		Images:      existing.Images,
	}

	// Apply updates from map
	for key, value := range updates {
		switch key {
		case "name":
			if name, ok := value.(string); ok {
				params.Name = name
			}
		case "category_id":
			if categoryID, ok := value.(*int); ok {
				if categoryID != nil {
					params.CategoryID = uuid.NullUUID{UUID: uuid.New(), Valid: true} // This would need proper category UUID conversion
				} else {
					params.CategoryID = uuid.NullUUID{Valid: false}
				}
			}
		case "price":
			if price, ok := value.(float64); ok {
				params.Price = fmt.Sprintf("%.2f", price)
			}
		case "min_order_qty":
			if qty, ok := value.(int); ok {
				params.MinOrderQty = sql.NullInt32{Int32: int32(qty), Valid: true}
			}
		case "type":
			if productType, ok := value.(string); ok {
				params.Type = productType
			}
		case "description":
			if desc, ok := value.(*string); ok {
				params.Description = stringPtrToNullString(desc)
			}
		case "images":
			if images, ok := value.([]string); ok {
				params.Images = images
			}
		}
	}

	err = r.queries.UpdateProduct(ctx, params)
	if err != nil {
		return fmt.Errorf("failed to update product: %w", err)
	}

	return nil
}

// Delete deletes a product by ID
func (r *productRepository) Delete(ctx context.Context, id uuid.UUID) error {
	err := r.queries.DeleteProduct(ctx, id)
	if err != nil {
		return fmt.Errorf("failed to delete product: %w", err)
	}

	return nil
}

// Helper functions

// sqlcProductRowToDomain converts sqlc GetProductByIDRow to domain Product
func sqlcProductRowToDomain(row query.GetProductByIDRow) *domain.Product {
	price, _ := strconv.ParseFloat(row.Price, 64)

	product := &domain.Product{
		ID:          row.ID,
		Name:        row.Name,
		Price:       price,
		Type:        row.Type,
		Description: nullStringToStringPtr(row.Description),
		Images:      pq.StringArray(row.Images),
		CreatedAt:   row.CreatedAt,
		UpdatedAt:   row.UpdatedAt,
	}

	if row.SellerID.Valid {
		product.SellerID = row.SellerID.UUID
	}
	if row.CategoryID.Valid {
		// This would need proper UUID to int conversion based on your category mapping
		categoryID := 1 // placeholder
		product.CategoryID = &categoryID
	}
	if row.MinOrderQty.Valid {
		product.MinOrderQty = int(row.MinOrderQty.Int32)
	}
	if row.CategoryName.Valid {
		product.CategoryName = &row.CategoryName.String
	}
	if row.SellerName.Valid {
		product.SellerName = &row.SellerName.String
	}
	if row.SellerBusiness.Valid {
		product.SellerBusiness = &row.SellerBusiness.String
	}
	if row.AverageRating != nil {
		if avgRatingFloat, ok := row.AverageRating.(float64); ok {
			product.AverageRating = &avgRatingFloat
		} else if avgRatingStr, ok := row.AverageRating.(string); ok {
			if avgRating, err := strconv.ParseFloat(avgRatingStr, 64); err == nil {
				product.AverageRating = &avgRating
			}
		}
	}
	reviewCount := int(row.ReviewCount)
	product.ReviewCount = &reviewCount

	return product
}

// sqlcProductAllRowToDomain converts sqlc GetAllProductsRow to domain Product
func sqlcProductAllRowToDomain(row query.GetAllProductsRow) *domain.Product {
	price, _ := strconv.ParseFloat(row.Price, 64)

	product := &domain.Product{
		ID:          row.ID,
		Name:        row.Name,
		Price:       price,
		Type:        row.Type,
		Description: nullStringToStringPtr(row.Description),
		Images:      pq.StringArray(row.Images),
		CreatedAt:   row.CreatedAt,
		UpdatedAt:   row.UpdatedAt,
	}

	if row.SellerID.Valid {
		product.SellerID = row.SellerID.UUID
	}
	if row.CategoryID.Valid {
		// This would need proper UUID to int conversion based on your category mapping
		categoryID := 1 // placeholder
		product.CategoryID = &categoryID
	}
	if row.MinOrderQty.Valid {
		product.MinOrderQty = int(row.MinOrderQty.Int32)
	}
	if row.CategoryName.Valid {
		product.CategoryName = &row.CategoryName.String
	}
	if row.SellerName.Valid {
		product.SellerName = &row.SellerName.String
	}
	if row.SellerBusiness.Valid {
		product.SellerBusiness = &row.SellerBusiness.String
	}
	if row.AverageRating != nil {
		if avgRatingFloat, ok := row.AverageRating.(float64); ok {
			product.AverageRating = &avgRatingFloat
		} else if avgRatingStr, ok := row.AverageRating.(string); ok {
			if avgRating, err := strconv.ParseFloat(avgRatingStr, 64); err == nil {
				product.AverageRating = &avgRating
			}
		}
	}
	reviewCount := int(row.ReviewCount)
	product.ReviewCount = &reviewCount

	return product
}

// sqlcProductSellerRowToDomain converts sqlc GetProductsBySellerRow to domain Product
func sqlcProductSellerRowToDomain(row query.GetProductsBySellerRow) *domain.Product {
	price, _ := strconv.ParseFloat(row.Price, 64)

	product := &domain.Product{
		ID:          row.ID,
		Name:        row.Name,
		Price:       price,
		Type:        row.Type,
		Description: nullStringToStringPtr(row.Description),
		Images:      pq.StringArray(row.Images),
		CreatedAt:   row.CreatedAt,
		UpdatedAt:   row.UpdatedAt,
	}

	if row.SellerID.Valid {
		product.SellerID = row.SellerID.UUID
	}
	if row.CategoryID.Valid {
		// This would need proper UUID to int conversion based on your category mapping
		categoryID := 1 // placeholder
		product.CategoryID = &categoryID
	}
	if row.MinOrderQty.Valid {
		product.MinOrderQty = int(row.MinOrderQty.Int32)
	}
	if row.CategoryName.Valid {
		product.CategoryName = &row.CategoryName.String
	}
	// Note: GetProductsBySellerRow doesn't have SellerName or SellerBusiness fields
	if row.AverageRating != nil {
		if avgRatingFloat, ok := row.AverageRating.(float64); ok {
			product.AverageRating = &avgRatingFloat
		} else if avgRatingStr, ok := row.AverageRating.(string); ok {
			if avgRating, err := strconv.ParseFloat(avgRatingStr, 64); err == nil {
				product.AverageRating = &avgRating
			}
		}
	}
	reviewCount := int(row.ReviewCount)
	product.ReviewCount = &reviewCount

	return product
}
