package repository

import (
	"context"
	"database/sql"
	"fmt"

	"ecommce-backend/internal/domain"

	"github.com/google/uuid"
)

type cartRepository struct {
	db *sql.DB
}

// NewCartRepository creates a new cart repository
func NewCartRepository(db *sql.DB) CartRepository {
	return &cartRepository{db: db}
}

// AddToCart adds a product to the user's cart or updates quantity if it already exists
func (r *cartRepository) AddToCart(ctx context.Context, userID, productID uuid.UUID, quantity int) error {
	query := `
		INSERT INTO user_cart (user_id, product_id, quantity, created_at, updated_at)
		VALUES ($1, $2, $3, NOW(), NOW())
		ON CONFLICT (user_id, product_id)
		DO UPDATE SET
			quantity = user_cart.quantity + EXCLUDED.quantity,
			updated_at = NOW()
	`

	_, err := r.db.ExecContext(ctx, query, userID, productID, quantity)
	if err != nil {
		return fmt.Errorf("failed to add to cart: %w", err)
	}

	return nil
}

// GetUserCart retrieves all items in a user's cart with product details
func (r *cartRepository) GetUserCart(ctx context.Context, userID uuid.UUID) ([]*domain.CartItem, error) {
	query := `
		SELECT
			c.id,
			c.user_id,
			c.product_id,
			p.name as product_name,
			CASE WHEN array_length(p.images, 1) > 0 THEN p.images[1] ELSE NULL END as product_image,
			p.retail_price,
			p.wholesale_price,
			c.quantity,
			COALESCE(p.retail_price, 0) * c.quantity as subtotal,
			c.created_at,
			c.updated_at
		FROM user_cart c
		INNER JOIN products p ON c.product_id = p.id
		WHERE c.user_id = $1
		ORDER BY c.created_at DESC
	`

	rows, err := r.db.QueryContext(ctx, query, userID)
	if err != nil {
		return nil, fmt.Errorf("failed to get user cart: %w", err)
	}
	defer rows.Close()

	var items []*domain.CartItem
	for rows.Next() {
		item := &domain.CartItem{}
		err := rows.Scan(
			&item.ID,
			&item.UserID,
			&item.ProductID,
			&item.ProductName,
			&item.ProductImage,
			&item.RetailPrice,
			&item.WholesalePrice,
			&item.Quantity,
			&item.Subtotal,
			&item.CreatedAt,
			&item.UpdatedAt,
		)
		if err != nil {
			return nil, fmt.Errorf("failed to scan cart item: %w", err)
		}
		items = append(items, item)
	}

	if err = rows.Err(); err != nil {
		return nil, fmt.Errorf("error iterating cart items: %w", err)
	}

	return items, nil
}

// UpdateCartItem updates the quantity of a cart item
func (r *cartRepository) UpdateCartItem(ctx context.Context, cartItemID, userID uuid.UUID, quantity int) error {
	query := `
		UPDATE user_cart
		SET quantity = $1, updated_at = NOW()
		WHERE id = $2 AND user_id = $3
	`

	result, err := r.db.ExecContext(ctx, query, quantity, cartItemID, userID)
	if err != nil {
		return fmt.Errorf("failed to update cart item: %w", err)
	}

	rows, err := result.RowsAffected()
	if err != nil {
		return fmt.Errorf("failed to get rows affected: %w", err)
	}

	if rows == 0 {
		return fmt.Errorf("cart item not found")
	}

	return nil
}

// RemoveFromCart removes an item from the user's cart
func (r *cartRepository) RemoveFromCart(ctx context.Context, cartItemID, userID uuid.UUID) error {
	query := `
		DELETE FROM user_cart
		WHERE id = $1 AND user_id = $2
	`

	result, err := r.db.ExecContext(ctx, query, cartItemID, userID)
	if err != nil {
		return fmt.Errorf("failed to remove from cart: %w", err)
	}

	rows, err := result.RowsAffected()
	if err != nil {
		return fmt.Errorf("failed to get rows affected: %w", err)
	}

	if rows == 0 {
		return fmt.Errorf("cart item not found")
	}

	return nil
}

// ClearCart removes all items from a user's cart
func (r *cartRepository) ClearCart(ctx context.Context, userID uuid.UUID) error {
	query := `
		DELETE FROM user_cart
		WHERE user_id = $1
	`

	_, err := r.db.ExecContext(ctx, query, userID)
	if err != nil {
		return fmt.Errorf("failed to clear cart: %w", err)
	}

	return nil
}

// GetCartItem retrieves a specific cart item
func (r *cartRepository) GetCartItem(ctx context.Context, cartItemID, userID uuid.UUID) (*domain.Cart, error) {
	query := `
		SELECT id, user_id, product_id, quantity, created_at, updated_at
		FROM user_cart
		WHERE id = $1 AND user_id = $2
	`

	var item domain.Cart
	err := r.db.QueryRowContext(ctx, query, cartItemID, userID).Scan(
		&item.ID,
		&item.UserID,
		&item.ProductID,
		&item.Quantity,
		&item.CreatedAt,
		&item.UpdatedAt,
	)

	if err == sql.ErrNoRows {
		return nil, fmt.Errorf("cart item not found")
	}
	if err != nil {
		return nil, fmt.Errorf("failed to get cart item: %w", err)
	}

	return &item, nil
}
