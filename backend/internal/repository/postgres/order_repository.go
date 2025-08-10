package repository

import (
	"context"
	"database/sql"
	"fmt"
	"strconv"
	"time"

	"ecommce-backend/internal/domain"
	query "ecommce-backend/internal/query/postgres"
	"ecommce-backend/internal/repository"

	"github.com/google/uuid"
)

type orderRepository struct {
	db      *sql.DB
	queries *query.Queries
}

// NewOrderRepository creates a new PostgreSQL order repository
func NewOrderRepository(db *sql.DB) repository.OrderRepository {
	return &orderRepository{
		db:      db,
		queries: query.New(db),
	}
}

// Create creates a new order in the database
func (r *orderRepository) Create(ctx context.Context, order *domain.Order) error {
	var quotationID uuid.NullUUID
	if order.QuotationID != nil {
		quotationID = uuid.NullUUID{UUID: *order.QuotationID, Valid: true}
	}

	params := query.CreateOrderParams{
		QuotationID: quotationID,
		ProductID:   uuid.NullUUID{UUID: order.ProductID, Valid: true},
		CustomerID:  uuid.NullUUID{UUID: order.CustomerID, Valid: true},
		SellerID:    uuid.NullUUID{UUID: order.SellerID, Valid: true},
		Quantity:    int32(order.Quantity),
		TotalPrice:  sql.NullString{String: fmt.Sprintf("%.2f", order.TotalPrice), Valid: true},
		Status:      sql.NullString{String: order.Status, Valid: true},
	}

	createdOrder, err := r.queries.CreateOrder(ctx, params)
	if err != nil {
		return fmt.Errorf("failed to create order: %w", err)
	}

	// Update the order with generated data
	order.ID = createdOrder.ID
	order.CreatedAt = createdOrder.CreatedAt
	order.UpdatedAt = createdOrder.UpdatedAt

	return nil
}

// GetByID gets an order by ID
func (r *orderRepository) GetByID(ctx context.Context, id uuid.UUID) (*domain.Order, error) {
	orderRow, err := r.queries.GetOrderByID(ctx, id)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, fmt.Errorf("order not found")
		}
		return nil, fmt.Errorf("failed to get order: %w", err)
	}

	return sqlcOrderRowToDomain(orderRow), nil
}

// GetByCustomer gets orders by customer with pagination
func (r *orderRepository) GetByCustomer(ctx context.Context, customerID uuid.UUID, page, limit int) ([]*domain.Order, int, error) {
	offset := (page - 1) * limit

	params := query.GetOrdersByCustomerParams{
		CustomerID: uuid.NullUUID{UUID: customerID, Valid: true},
		Limit:      int32(limit),
		Offset:     int32(offset),
	}

	orders, err := r.queries.GetOrdersByCustomer(ctx, params)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to get orders by customer: %w", err)
	}

	// Get total count
	totalCount, err := r.queries.CountOrdersByCustomer(ctx, uuid.NullUUID{UUID: customerID, Valid: true})
	if err != nil {
		return nil, 0, fmt.Errorf("failed to count orders by customer: %w", err)
	}

	domainOrders := make([]*domain.Order, len(orders))
	for i, order := range orders {
		domainOrders[i] = sqlcOrderCustomerRowToDomain(order)
	}

	return domainOrders, int(totalCount), nil
}

// GetBySeller gets orders by seller with pagination
func (r *orderRepository) GetBySeller(ctx context.Context, sellerID uuid.UUID, page, limit int) ([]*domain.Order, int, error) {
	offset := (page - 1) * limit

	params := query.GetOrdersBySellerParams{
		SellerID: uuid.NullUUID{UUID: sellerID, Valid: true},
		Limit:    int32(limit),
		Offset:   int32(offset),
	}

	orders, err := r.queries.GetOrdersBySeller(ctx, params)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to get orders by seller: %w", err)
	}

	// Get total count
	totalCount, err := r.queries.CountOrdersBySeller(ctx, uuid.NullUUID{UUID: sellerID, Valid: true})
	if err != nil {
		return nil, 0, fmt.Errorf("failed to count orders by seller: %w", err)
	}

	domainOrders := make([]*domain.Order, len(orders))
	for i, order := range orders {
		domainOrders[i] = sqlcOrderSellerRowToDomain(order)
	}

	return domainOrders, int(totalCount), nil
}

// Update updates an order with partial updates
func (r *orderRepository) Update(ctx context.Context, id uuid.UUID, updates map[string]any) error {
	// Get existing order first
	existing, err := r.queries.GetOrderByID(ctx, id)
	if err != nil {
		return fmt.Errorf("failed to get existing order: %w", err)
	}

	// Prepare update parameters with existing values as defaults
	params := query.UpdateOrderParams{
		ID:         id,
		TotalPrice: existing.TotalPrice,
		Status:     existing.Status,
		UpdatedAt:  time.Now(),
	}

	// Apply updates from map
	for key, value := range updates {
		switch key {
		case "total_price":
			if totalPrice, ok := value.(float64); ok {
				params.TotalPrice = sql.NullString{String: fmt.Sprintf("%.2f", totalPrice), Valid: true}
			}
		case "status":
			if status, ok := value.(string); ok {
				params.Status = sql.NullString{String: status, Valid: true}
			}
		}
	}

	err = r.queries.UpdateOrder(ctx, params)
	if err != nil {
		return fmt.Errorf("failed to update order: %w", err)
	}

	return nil
}

// Delete deletes an order by ID
func (r *orderRepository) Delete(ctx context.Context, id uuid.UUID) error {
	// Note: DeleteOrder query method doesn't exist in generated code
	// This would need to be implemented in the SQL queries first
	return fmt.Errorf("delete order not implemented - DeleteOrder query method not found")
}

// Helper functions

// sqlcOrderRowToDomain converts sqlc GetOrderByIDRow to domain Order
func sqlcOrderRowToDomain(row query.GetOrderByIDRow) *domain.Order {
	order := &domain.Order{
		ID:        row.ID,
		Quantity:  int(row.Quantity),
		CreatedAt: row.CreatedAt,
		UpdatedAt: row.UpdatedAt,
	}

	if row.QuotationID.Valid {
		order.QuotationID = &row.QuotationID.UUID
	}
	if row.ProductID.Valid {
		order.ProductID = row.ProductID.UUID
	}
	if row.CustomerID.Valid {
		order.CustomerID = row.CustomerID.UUID
	}
	if row.SellerID.Valid {
		order.SellerID = row.SellerID.UUID
	}
	if row.TotalPrice.Valid {
		totalPrice, _ := strconv.ParseFloat(row.TotalPrice.String, 64)
		order.TotalPrice = totalPrice
	}
	if row.Status.Valid {
		order.Status = row.Status.String
	}
	if row.ProductName.Valid {
		order.ProductName = &row.ProductName.String
	}
	if row.CustomerName.Valid {
		order.CustomerName = &row.CustomerName.String
	}
	if row.SellerName.Valid {
		order.SellerName = &row.SellerName.String
	}
	if row.SellerBusiness.Valid {
		order.SellerBusiness = &row.SellerBusiness.String
	}

	return order
}

// sqlcOrderCustomerRowToDomain converts sqlc GetOrdersByCustomerRow to domain Order
func sqlcOrderCustomerRowToDomain(row query.GetOrdersByCustomerRow) *domain.Order {
	order := &domain.Order{
		ID:        row.ID,
		Quantity:  int(row.Quantity),
		CreatedAt: row.CreatedAt,
		UpdatedAt: row.UpdatedAt,
	}

	if row.QuotationID.Valid {
		order.QuotationID = &row.QuotationID.UUID
	}
	if row.ProductID.Valid {
		order.ProductID = row.ProductID.UUID
	}
	if row.CustomerID.Valid {
		order.CustomerID = row.CustomerID.UUID
	}
	if row.SellerID.Valid {
		order.SellerID = row.SellerID.UUID
	}
	if row.TotalPrice.Valid {
		totalPrice, _ := strconv.ParseFloat(row.TotalPrice.String, 64)
		order.TotalPrice = totalPrice
	}
	if row.Status.Valid {
		order.Status = row.Status.String
	}
	if row.ProductName.Valid {
		order.ProductName = &row.ProductName.String
	}
	if row.SellerName.Valid {
		order.SellerName = &row.SellerName.String
	}
	if row.SellerBusiness.Valid {
		order.SellerBusiness = &row.SellerBusiness.String
	}

	return order
}

// sqlcOrderSellerRowToDomain converts sqlc GetOrdersBySellerRow to domain Order
func sqlcOrderSellerRowToDomain(row query.GetOrdersBySellerRow) *domain.Order {
	order := &domain.Order{
		ID:        row.ID,
		Quantity:  int(row.Quantity),
		CreatedAt: row.CreatedAt,
		UpdatedAt: row.UpdatedAt,
	}

	if row.QuotationID.Valid {
		order.QuotationID = &row.QuotationID.UUID
	}
	if row.ProductID.Valid {
		order.ProductID = row.ProductID.UUID
	}
	if row.CustomerID.Valid {
		order.CustomerID = row.CustomerID.UUID
	}
	if row.SellerID.Valid {
		order.SellerID = row.SellerID.UUID
	}
	if row.TotalPrice.Valid {
		totalPrice, _ := strconv.ParseFloat(row.TotalPrice.String, 64)
		order.TotalPrice = totalPrice
	}
	if row.Status.Valid {
		order.Status = row.Status.String
	}
	if row.ProductName.Valid {
		order.ProductName = &row.ProductName.String
	}
	if row.CustomerName.Valid {
		order.CustomerName = &row.CustomerName.String
	}

	return order
}
