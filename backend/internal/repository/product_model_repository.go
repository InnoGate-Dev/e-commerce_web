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
		INSERT INTO product_models (model_id, product_id, model_description, model_retail_price, 
		                            model_whole_sale, images, created_at, updated_at)
		VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())
		RETURNING model_id, created_at, updated_at
	`

	model.ModelID = uuid.New()
	err := r.db.QueryRowContext(ctx, query,
		model.ModelID,
		model.ProductID,
		model.ModelDescription,
		model.ModelRetailPrice,
		model.ModelWholesalePrice,
		pq.Array(model.Images),
	).Scan(&model.ModelID, &model.CreatedAt, &model.UpdatedAt)

	if err != nil {
		return fmt.Errorf("failed to create product model: %w", err)
	}

	return nil
}

func (r *productModelRepository) GetByProductID(ctx context.Context, productID uuid.UUID) ([]*domain.ProductModel, error) {
	query := `
		SELECT model_id, product_id, model_description, model_retail_price, 
		       model_whole_sale, images, created_at, updated_at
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
		err := rows.Scan(
			&model.ModelID,
			&model.ProductID,
			&model.ModelDescription,
			&model.ModelRetailPrice,
			&model.ModelWholesalePrice,
			pq.Array(&model.Images),
			&model.CreatedAt,
			&model.UpdatedAt,
		)
		if err != nil {
			return nil, fmt.Errorf("failed to scan product model: %w", err)
		}
		models = append(models, model)
	}

	return models, nil
}

func (r *productModelRepository) GetByID(ctx context.Context, id uuid.UUID) (*domain.ProductModel, error) {
	query := `
		SELECT model_id, product_id, model_description, model_retail_price, 
		       model_whole_sale, images, created_at, updated_at
		FROM product_models
		WHERE model_id = $1
	`

	model := &domain.ProductModel{}
	err := r.db.QueryRowContext(ctx, query, id).Scan(
		&model.ModelID,
		&model.ProductID,
		&model.ModelDescription,
		&model.ModelRetailPrice,
		&model.ModelWholesalePrice,
		pq.Array(&model.Images),
		&model.CreatedAt,
		&model.UpdatedAt,
	)

	if err != nil {
		if err == sql.ErrNoRows {
			return nil, fmt.Errorf("product model not found")
		}
		return nil, fmt.Errorf("failed to get product model: %w", err)
	}

	return model, nil
}

func (r *productModelRepository) Update(ctx context.Context, id uuid.UUID, updates map[string]any) error {
	setClause := ""
	args := []interface{}{}
	argCount := 1

	for key, value := range updates {
		if argCount > 1 {
			setClause += ", "
		}
		setClause += fmt.Sprintf("%s = $%d", key, argCount)
		args = append(args, value)
		argCount++
	}

	if len(args) == 0 {
		return fmt.Errorf("no fields to update")
	}

	setClause += fmt.Sprintf(", updated_at = NOW()")
	
	query := fmt.Sprintf("UPDATE product_models SET %s WHERE model_id = $%d", setClause, argCount)
	args = append(args, id)

	result, err := r.db.ExecContext(ctx, query, args...)
	if err != nil {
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
