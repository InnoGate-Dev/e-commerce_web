package repository

import (
	"context"
	"database/sql"
	"fmt"

	"ecommce-backend/internal/domain"

	"github.com/google/uuid"
)

type shopRepository struct {
	db *sql.DB
}

// NewShopRepository creates a new PostgreSQL shop repository
func NewShopRepository(db *sql.DB) ShopRepository {
	return &shopRepository{
		db: db,
	}
}

// Create creates a new shop in the database
func (r *shopRepository) Create(ctx context.Context, shop *domain.Shop) error {
	query := `
		INSERT INTO shops (id, seller_id, shop_name, description, logo, banner, status, created_at, updated_at)
		VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
		RETURNING id, created_at, updated_at
	`

	shop.ID = uuid.New()
	err := r.db.QueryRowContext(ctx, query,
		shop.ID,
		shop.SellerID,
		shop.ShopName,
		shop.Description,
		shop.Logo,
		shop.Banner,
		shop.Status,
	).Scan(&shop.ID, &shop.CreatedAt, &shop.UpdatedAt)

	if err != nil {
		return fmt.Errorf("failed to create shop: %w", err)
	}

	return nil
}

// GetByID gets a shop by ID
func (r *shopRepository) GetByID(ctx context.Context, id uuid.UUID) (*domain.Shop, error) {
	query := `
		SELECT s.id, s.seller_id, s.shop_name, s.description, s.logo, s.banner, 
		       s.status, s.created_at, s.updated_at,
		       u.name as seller_name, u.email as seller_email
		FROM shops s
		LEFT JOIN users u ON s.seller_id = u.id
		WHERE s.id = $1
	`

	shop := &domain.Shop{}
	var sellerName, sellerEmail sql.NullString

	err := r.db.QueryRowContext(ctx, query, id).Scan(
		&shop.ID,
		&shop.SellerID,
		&shop.ShopName,
		&shop.Description,
		&shop.Logo,
		&shop.Banner,
		&shop.Status,
		&shop.CreatedAt,
		&shop.UpdatedAt,
		&sellerName,
		&sellerEmail,
	)

	if err != nil {
		if err == sql.ErrNoRows {
			return nil, fmt.Errorf("shop not found")
		}
		return nil, fmt.Errorf("failed to get shop: %w", err)
	}

	if sellerName.Valid {
		shop.SellerName = &sellerName.String
	}
	if sellerEmail.Valid {
		shop.SellerEmail = &sellerEmail.String
	}

	return shop, nil
}

// GetAll gets all shops with filtering
func (r *shopRepository) GetAll(ctx context.Context, filter domain.ShopFilter) ([]*domain.Shop, int, error) {
	offset := (filter.Page - 1) * filter.Limit

	// Build query with filters
	query := `
		SELECT s.id, s.seller_id, s.shop_name, s.description, s.logo, s.banner, 
		       s.status, s.created_at, s.updated_at,
		       u.name as seller_name, u.email as seller_email
		FROM shops s
		LEFT JOIN users u ON s.seller_id = u.id
		WHERE 1=1
	`

	countQuery := `SELECT COUNT(*) FROM shops s WHERE 1=1`

	args := []interface{}{}
	argCount := 1

	// Apply filters
	if filter.SellerID != nil {
		query += fmt.Sprintf(" AND s.seller_id = $%d", argCount)
		countQuery += fmt.Sprintf(" AND s.seller_id = $%d", argCount)
		args = append(args, *filter.SellerID)
		argCount++
	}

	if filter.Status != nil {
		query += fmt.Sprintf(" AND s.status = $%d", argCount)
		countQuery += fmt.Sprintf(" AND s.status = $%d", argCount)
		args = append(args, *filter.Status)
		argCount++
	}

	if filter.Search != nil && *filter.Search != "" {
		query += fmt.Sprintf(" AND s.shop_name ILIKE $%d", argCount)
		countQuery += fmt.Sprintf(" AND s.shop_name ILIKE $%d", argCount)
		args = append(args, "%"+*filter.Search+"%")
		argCount++
	}

	// Get total count
	var totalCount int
	err := r.db.QueryRowContext(ctx, countQuery, args...).Scan(&totalCount)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to count shops: %w", err)
	}

	// Add pagination
	query += fmt.Sprintf(" ORDER BY s.created_at DESC LIMIT $%d OFFSET $%d", argCount, argCount+1)
	args = append(args, filter.Limit, offset)

	rows, err := r.db.QueryContext(ctx, query, args...)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to get shops: %w", err)
	}
	defer rows.Close()

	shops := []*domain.Shop{}
	for rows.Next() {
		shop := &domain.Shop{}
		var sellerName, sellerEmail sql.NullString

		err := rows.Scan(
			&shop.ID,
			&shop.SellerID,
			&shop.ShopName,
			&shop.Description,
			&shop.Logo,
			&shop.Banner,
			&shop.Status,
			&shop.CreatedAt,
			&shop.UpdatedAt,
			&sellerName,
			&sellerEmail,
		)
		if err != nil {
			return nil, 0, fmt.Errorf("failed to scan shop: %w", err)
		}

		if sellerName.Valid {
			shop.SellerName = &sellerName.String
		}
		if sellerEmail.Valid {
			shop.SellerEmail = &sellerEmail.String
		}

		shops = append(shops, shop)
	}

	return shops, totalCount, nil
}

// GetBySeller gets shops by seller with pagination
func (r *shopRepository) GetBySeller(ctx context.Context, sellerID uuid.UUID, page, limit int) ([]*domain.Shop, int, error) {
	filter := domain.ShopFilter{
		SellerID: &sellerID,
		Page:     page,
		Limit:    limit,
	}
	return r.GetAll(ctx, filter)
}

// Update updates a shop with partial updates
func (r *shopRepository) Update(ctx context.Context, id uuid.UUID, updates map[string]any) error {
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

	setClause += fmt.Sprintf(", updated_at = NOW()")

	query := fmt.Sprintf("UPDATE shops SET %s WHERE id = $%d", setClause, argCount)
	args = append(args, id)

	result, err := r.db.ExecContext(ctx, query, args...)
	if err != nil {
		return fmt.Errorf("failed to update shop: %w", err)
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return fmt.Errorf("failed to get rows affected: %w", err)
	}

	if rowsAffected == 0 {
		return fmt.Errorf("shop not found")
	}

	return nil
}

// Delete deletes a shop by ID
func (r *shopRepository) Delete(ctx context.Context, id uuid.UUID) error {
	query := `DELETE FROM shops WHERE id = $1`

	result, err := r.db.ExecContext(ctx, query, id)
	if err != nil {
		return fmt.Errorf("failed to delete shop: %w", err)
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return fmt.Errorf("failed to get rows affected: %w", err)
	}

	if rowsAffected == 0 {
		return fmt.Errorf("shop not found")
	}

	return nil
}
