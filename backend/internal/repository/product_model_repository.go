package repository

import (
	"context"
	"database/sql"
	"ecommce-backend/internal/domain"
	"fmt"

	"github.com/google/uuid"
	"github.com/lib/pq"
)

type ProductModelRepository interface {
	Create(ctx context.Context, model *domain.ProductModel) error
	GetByProductID(ctx context.Context, productID uuid.UUID) ([]*domain.ProductModel, error)
	GetByID(ctx context.Context, id uuid.UUID) (*domain.ProductModel, error)
	Update(ctx context.Context, id uuid.UUID, updates map[string]any) error
	Delete(ctx context.Context, id uuid.UUID) error
}

type productModelRepository struct {
	db *sql.DB
}

func NewProductModelRepository(db *sql.DB) ProductModelRepository {
	return &productModelRepository{
		db: db,
	}
}

func (r *productModelRepository) Create(ctx context.Context, model *domain.ProductModel) error {
	query := `
		INSERT INTO product_models (model_id, product_id, model_name, model_description, model_retail_price, 
		                            model_whole_sale, stock_quantity, images, created_at, updated_at)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW())
		RETURNING model_id, created_at, updated_at
	`

	model.ModelID = uuid.New()
	fmt.Printf("[ProductModelRepo.Create] Inserting model - ModelID: %s, ProductID: %s\n", model.ModelID, model.ProductID)
	fmt.Printf("[ProductModelRepo.Create] ModelName: %v, StockQuantity: %d\n", model.ModelName, model.StockQuantity)
	fmt.Printf("[ProductModelRepo.Create] Images count: %d, Images: %v\n", len(model.Images), model.Images)
	
	err := r.db.QueryRowContext(ctx, query,
		model.ModelID,
		model.ProductID,
		model.ModelName,
		model.ModelDescription,
		model.ModelRetailPrice,
		model.ModelWholesalePrice,
		model.StockQuantity,
		pq.Array(model.Images),
	).Scan(&model.ModelID, &model.CreatedAt, &model.UpdatedAt)

	if err != nil {
		fmt.Printf("[ProductModelRepo.Create] ERROR: Failed to insert: %v\n", err)
		return fmt.Errorf("failed to create product model: %w", err)
	}

	fmt.Printf("[ProductModelRepo.Create] SUCCESS: Model created with ID: %s\n", model.ModelID)
	return nil
}

func (r *productModelRepository) GetByProductID(ctx context.Context, productID uuid.UUID) ([]*domain.ProductModel, error) {
	query := `
		SELECT model_id, product_id, model_name, model_description, model_retail_price, 
		       model_whole_sale, stock_quantity, images, created_at, updated_at
		FROM product_models
		WHERE product_id = $1
		ORDER BY created_at ASC
	`

	rows, err := r.db.QueryContext(ctx, query, productID)
	if err != nil {
		return nil, fmt.Errorf("failed to get product models: %w", err)
	}
	defer rows.Close()

	var models []*domain.ProductModel
	for rows.Next() {
		model := &domain.ProductModel{}
		var images pq.StringArray
		err := rows.Scan(
			&model.ModelID,
			&model.ProductID,
			&model.ModelName,
			&model.ModelDescription,
			&model.ModelRetailPrice,
			&model.ModelWholesalePrice,
			&model.StockQuantity,
			&images,
			&model.CreatedAt,
			&model.UpdatedAt,
		)
		if err != nil {
			return nil, fmt.Errorf("failed to scan product model: %w", err)
		}
		model.Images = images
		models = append(models, model)
	}

	return models, nil
}

func (r *productModelRepository) GetByID(ctx context.Context, id uuid.UUID) (*domain.ProductModel, error) {
	query := `
		SELECT model_id, product_id, model_name, model_description, model_retail_price, 
		       model_whole_sale, stock_quantity, images, created_at, updated_at
		FROM product_models
		WHERE model_id = $1
	`

	model := &domain.ProductModel{}
	var images pq.StringArray
	err := r.db.QueryRowContext(ctx, query, id).Scan(
		&model.ModelID,
		&model.ProductID,
		&model.ModelName,
		&model.ModelDescription,
		&model.ModelRetailPrice,
		&model.ModelWholesalePrice,
		&model.StockQuantity,
		&images,
		&model.CreatedAt,
		&model.UpdatedAt,
	)

	if err != nil {
		if err == sql.ErrNoRows {
			return nil, fmt.Errorf("product model not found")
		}
		return nil, fmt.Errorf("failed to get product model: %w", err)
	}
	
	model.Images = images
	return model, nil
}

func (r *productModelRepository) Update(ctx context.Context, id uuid.UUID, updates map[string]any) error {
	fmt.Printf("[ProductModelRepository.Update] Starting update for model_id: %s\n", id)
	fmt.Printf("[ProductModelRepository.Update] Updates map: %+v\n", updates)
	
	setClause := ""
	args := []interface{}{}
	argCount := 1

	for key, value := range updates {
		if argCount > 1 {
			setClause += ", "
		}
		setClause += fmt.Sprintf("%s = $%d", key, argCount)
		
	// Handle PostgreSQL array types properly
	if key == "images" {
		fmt.Printf("[ProductModelRepository.Update] Processing images field, type: %T, value: %+v\n", value, value)
		switch v := value.(type) {
		case []string:
			fmt.Printf("[ProductModelRepository.Update] Converting []string to pq.Array: %v\n", v)
			args = append(args, pq.Array(v))
		case []interface{}:
			// Convert []interface{} to []string
			stringSlice := make([]string, 0, len(v))
			for _, item := range v {
				if str, ok := item.(string); ok {
					stringSlice = append(stringSlice, str)
				}
			}
			fmt.Printf("[ProductModelRepository.Update] Converted []interface{} to []string: %v\n", stringSlice)
			args = append(args, pq.Array(stringSlice))
		default:
			fmt.Printf("[ProductModelRepository.Update] Using value as-is for images\n")
			args = append(args, value)
		}
	} else {
		args = append(args, value)
	}
	argCount++
}

if len(args) == 0 {
	return fmt.Errorf("no fields to update")
}

setClause += ", updated_at = NOW()"

query := fmt.Sprintf("UPDATE product_models SET %s WHERE model_id = $%d", setClause, argCount)
	args = append(args, id)
	
	fmt.Printf("[ProductModelRepository.Update] SQL Query: %s\n", query)
	fmt.Printf("[ProductModelRepository.Update] Args: %+v\n", args)

	result, err := r.db.ExecContext(ctx, query, args...)
	if err != nil {
		fmt.Printf("[ProductModelRepository.Update] ERROR executing query: %v\n", err)
		return fmt.Errorf("failed to update product model: %w", err)
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return fmt.Errorf("failed to get rows affected: %w", err)
	}

	if rowsAffected == 0 {
		return fmt.Errorf("product model not found")
	}

	return nil
}

func (r *productModelRepository) Delete(ctx context.Context, id uuid.UUID) error {
	query := `DELETE FROM product_models WHERE model_id = $1`

	result, err := r.db.ExecContext(ctx, query, id)
	if err != nil {
		return fmt.Errorf("failed to delete product model: %w", err)
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return fmt.Errorf("failed to get rows affected: %w", err)
	}

	if rowsAffected == 0 {
		return fmt.Errorf("product model not found")
	}

	return nil
}
