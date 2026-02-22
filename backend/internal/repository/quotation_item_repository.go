package repository

import (
	"context"
	"database/sql"
	"fmt"

	"ecommce-backend/internal/domain"

	"github.com/google/uuid"
)

type quotationItemRepository struct {
	db *sql.DB
}

// NewQuotationItemRepository creates a new PostgreSQL quotation item repository
func NewQuotationItemRepository(db *sql.DB) QuotationItemRepository {
	return &quotationItemRepository{
		db: db,
	}
}

// Create creates a new quotation item in the database
func (r *quotationItemRepository) Create(ctx context.Context, item *domain.QuotationItem) error {
	query := `
		INSERT INTO quotation_items (id, quotation_id, product_id, quantity, requested_price, 
		                             offered_price, price_type, created_at, updated_at)
		VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
		RETURNING id, created_at, updated_at
	`

	item.ID = uuid.New()
	err := r.db.QueryRowContext(ctx, query,
		item.ID,
		item.QuotationID,
		item.ProductID,
		item.Quantity,
		item.RequestedPrice,
		item.OfferedPrice,
		item.PriceType,
	).Scan(&item.ID, &item.CreatedAt, &item.UpdatedAt)

	if err != nil {
		return fmt.Errorf("failed to create quotation item: %w", err)
	}

	return nil
}

// CreateBatch creates multiple quotation items in a single transaction
func (r *quotationItemRepository) CreateBatch(ctx context.Context, items []*domain.QuotationItem) error {
	if len(items) == 0 {
		return nil
	}

	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return fmt.Errorf("failed to begin transaction: %w", err)
	}
	defer tx.Rollback()

	query := `
		INSERT INTO quotation_items (id, quotation_id, product_id, quantity, requested_price, 
		                             offered_price, price_type, created_at, updated_at)
		VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
		RETURNING id, created_at, updated_at
	`

	stmt, err := tx.PrepareContext(ctx, query)
	if err != nil {
		return fmt.Errorf("failed to prepare statement: %w", err)
	}
	defer stmt.Close()

	for _, item := range items {
		item.ID = uuid.New()
		err := stmt.QueryRowContext(ctx,
			item.ID,
			item.QuotationID,
			item.ProductID,
			item.Quantity,
			item.RequestedPrice,
			item.OfferedPrice,
			item.PriceType,
		).Scan(&item.ID, &item.CreatedAt, &item.UpdatedAt)

		if err != nil {
			return fmt.Errorf("failed to create quotation item: %w", err)
		}
	}

	if err := tx.Commit(); err != nil {
		return fmt.Errorf("failed to commit transaction: %w", err)
	}

	return nil
}

// GetByID gets a quotation item by ID
func (r *quotationItemRepository) GetByID(ctx context.Context, id uuid.UUID) (*domain.QuotationItem, error) {
	query := `
		SELECT qi.id, qi.quotation_id, qi.product_id, qi.quantity, qi.requested_price,
		       qi.offered_price, qi.final_price, qi.price_type, qi.created_at, qi.updated_at,
		       p.name as product_name, s.shop_name
		FROM quotation_items qi
		LEFT JOIN products p ON qi.product_id = p.id
		LEFT JOIN shops s ON p.shop_id = s.id
		WHERE qi.id = $1
	`

	item := &domain.QuotationItem{}
	var productName, shopName sql.NullString
	var requestedPrice, offeredPrice, finalPrice sql.NullFloat64

	err := r.db.QueryRowContext(ctx, query, id).Scan(
		&item.ID,
		&item.QuotationID,
		&item.ProductID,
		&item.Quantity,
		&requestedPrice,
		&offeredPrice,
		&finalPrice,
		&item.PriceType,
		&item.CreatedAt,
		&item.UpdatedAt,
		&productName,
		&shopName,
	)

	if err != nil {
		if err == sql.ErrNoRows {
			return nil, fmt.Errorf("quotation item not found")
		}
		return nil, fmt.Errorf("failed to get quotation item: %w", err)
	}

	if requestedPrice.Valid {
		item.RequestedPrice = &requestedPrice.Float64
	}
	if offeredPrice.Valid {
		item.OfferedPrice = &offeredPrice.Float64
	}
	if finalPrice.Valid {
		item.FinalPrice = &finalPrice.Float64
	}
	if productName.Valid {
		item.ProductName = &productName.String
	}
	if shopName.Valid {
		item.ShopName = &shopName.String
	}

	return item, nil
}

// GetByQuotation gets all items for a quotation
func (r *quotationItemRepository) GetByQuotation(ctx context.Context, quotationID uuid.UUID) ([]*domain.QuotationItem, error) {
	query := `
		SELECT qi.id, qi.quotation_id, qi.product_id, qi.quantity, qi.requested_price,
		       qi.offered_price, qi.final_price, qi.price_type, qi.created_at, qi.updated_at,
		       p.name as product_name, s.shop_name,
		       CASE 
		           WHEN qi.price_type = 'retail' THEN p.retail_price
		           WHEN qi.price_type = 'wholesale' THEN p.wholesale_price
		       END as unit_price
		FROM quotation_items qi
		LEFT JOIN products p ON qi.product_id = p.id
		LEFT JOIN shops s ON p.shop_id = s.id
		WHERE qi.quotation_id = $1
		ORDER BY qi.created_at ASC
	`

	rows, err := r.db.QueryContext(ctx, query, quotationID)
	if err != nil {
		return nil, fmt.Errorf("failed to get quotation items: %w", err)
	}
	defer rows.Close()

	items := []*domain.QuotationItem{}
	for rows.Next() {
		item := &domain.QuotationItem{}
		var productName, shopName sql.NullString
		var requestedPrice, offeredPrice, finalPrice, unitPrice sql.NullFloat64

		err := rows.Scan(
			&item.ID,
			&item.QuotationID,
			&item.ProductID,
			&item.Quantity,
			&requestedPrice,
			&offeredPrice,
			&finalPrice,
			&item.PriceType,
			&item.CreatedAt,
			&item.UpdatedAt,
			&productName,
			&shopName,
			&unitPrice,
		)
		if err != nil {
			return nil, fmt.Errorf("failed to scan quotation item: %w", err)
		}

		if requestedPrice.Valid {
			item.RequestedPrice = &requestedPrice.Float64
		}
		if offeredPrice.Valid {
			item.OfferedPrice = &offeredPrice.Float64
		}
		if finalPrice.Valid {
			item.FinalPrice = &finalPrice.Float64
		}
		if productName.Valid {
			item.ProductName = &productName.String
		}
		if shopName.Valid {
			item.ShopName = &shopName.String
		}
		if unitPrice.Valid {
			item.UnitPrice = &unitPrice.Float64
		}

		items = append(items, item)
	}

	return items, nil
}

// Update updates a quotation item with partial updates
func (r *quotationItemRepository) Update(ctx context.Context, id uuid.UUID, updates map[string]any) error {
	// Build dynamic update query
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

	setClause += ", updated_at = NOW()"

	query := fmt.Sprintf("UPDATE quotation_items SET %s WHERE id = $%d", setClause, argCount)
	args = append(args, id)

	result, err := r.db.ExecContext(ctx, query, args...)
	if err != nil {
		return fmt.Errorf("failed to update quotation item: %w", err)
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return fmt.Errorf("failed to get rows affected: %w", err)
	}

	if rowsAffected == 0 {
		return fmt.Errorf("quotation item not found")
	}

	return nil
}

// Delete deletes a quotation item by ID
func (r *quotationItemRepository) Delete(ctx context.Context, id uuid.UUID) error {
	query := `DELETE FROM quotation_items WHERE id = $1`

	result, err := r.db.ExecContext(ctx, query, id)
	if err != nil {
		return fmt.Errorf("failed to delete quotation item: %w", err)
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return fmt.Errorf("failed to get rows affected: %w", err)
	}

	if rowsAffected == 0 {
		return fmt.Errorf("quotation item not found")
	}

	return nil
}

// DeleteByQuotation deletes all items for a quotation
func (r *quotationItemRepository) DeleteByQuotation(ctx context.Context, quotationID uuid.UUID) error {
	query := `DELETE FROM quotation_items WHERE quotation_id = $1`

	_, err := r.db.ExecContext(ctx, query, quotationID)
	if err != nil {
		return fmt.Errorf("failed to delete quotation items: %w", err)
	}

	return nil
}
