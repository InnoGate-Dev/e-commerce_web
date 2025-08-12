-- name: CreateOrder :one
INSERT INTO orders (
    quotation_id,
    product_id,
    customer_id,
    seller_id,
    quantity,
    total_price,
    status,
    created_at,
    updated_at
) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
RETURNING *;

-- name: GetOrderByID :one
SELECT
    o.*,
    p.name as product_name,
    c.name as customer_name,
    s.name as seller_name,
    s.business_name as seller_business
FROM orders o
LEFT JOIN products p ON o.product_id = p.id
LEFT JOIN users c ON o.customer_id = c.id
LEFT JOIN users s ON o.seller_id = s.id
WHERE o.id = $1;

-- name: GetOrdersByCustomer :many
SELECT
    o.*,
    p.name as product_name,
    s.name as seller_name,
    s.business_name as seller_business
FROM orders o
LEFT JOIN products p ON o.product_id = p.id
LEFT JOIN users s ON o.seller_id = s.id
WHERE o.customer_id = $1
ORDER BY o.created_at DESC
LIMIT $2 OFFSET $3;

-- name: CountOrdersByCustomer :one
SELECT COUNT(*) FROM orders WHERE customer_id = $1;

-- name: GetOrdersBySeller :many
SELECT
    o.*,
    p.name as product_name,
    c.name as customer_name
FROM orders o
LEFT JOIN products p ON o.product_id = p.id
LEFT JOIN users c ON o.customer_id = c.id
WHERE o.seller_id = $1
ORDER BY o.created_at DESC
LIMIT $2 OFFSET $3;

-- name: CountOrdersBySeller :one
SELECT COUNT(*) FROM orders WHERE seller_id = $1;

-- name: UpdateOrder :exec
UPDATE orders
SET status = COALESCE($2, status),
    total_price = COALESCE($3, total_price),
    updated_at = $4
WHERE id = $1;

-- name: GetOrderStats :one
SELECT
    COUNT(*) as total_orders,
    COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_orders,
    COUNT(CASE WHEN status = 'accepted' THEN 1 END) as accepted_orders,
    COUNT(CASE WHEN status = 'shipped' THEN 1 END) as shipped_orders,
    COUNT(CASE WHEN status = 'delivered' THEN 1 END) as delivered_orders,
    COUNT(CASE WHEN status = 'cancelled' THEN 1 END) as cancelled_orders,
    COALESCE(SUM(total_price), 0) as total_revenue,
    COALESCE(AVG(total_price), 0) as average_order_value,
    COUNT(CASE WHEN created_at >= NOW() - INTERVAL '30 days' THEN 1 END) as recent_orders
FROM orders;

-- name: GetRevenueByPeriod :many
SELECT
    DATE_TRUNC($1, created_at) as period,
    COUNT(*) as order_count,
    SUM(total_price) as revenue,
    AVG(total_price) as avg_order_value
FROM orders
WHERE status IN ('delivered', 'shipped')
    AND created_at >= $2
    AND created_at <= $3
GROUP BY DATE_TRUNC($1, created_at)
ORDER BY period;

-- name: GetTopSellersByRevenue :many
SELECT
    u.id,
    u.name as seller_name,
    u.business_name,
    COUNT(o.id) as total_orders,
    SUM(o.total_price) as total_revenue,
    AVG(o.total_price) as avg_order_value
FROM users u
INNER JOIN orders o ON u.id = o.seller_id
WHERE o.status IN ('delivered', 'shipped')
    AND ($1::timestamp IS NULL OR o.created_at >= $1)
    AND ($2::timestamp IS NULL OR o.created_at <= $2)
GROUP BY u.id, u.name, u.business_name
ORDER BY SUM(o.total_price) DESC
LIMIT $3;

-- name: GetTopCustomersByOrders :many
SELECT
    u.id,
    u.name as customer_name,
    COUNT(o.id) as total_orders,
    SUM(o.total_price) as total_spent,
    AVG(o.total_price) as avg_order_value,
    MAX(o.created_at) as last_order_date
FROM users u
INNER JOIN orders o ON u.id = o.customer_id
WHERE ($1::timestamp IS NULL OR o.created_at >= $1)
    AND ($2::timestamp IS NULL OR o.created_at <= $2)
GROUP BY u.id, u.name
ORDER BY COUNT(o.id) DESC, SUM(o.total_price) DESC
LIMIT $3;

-- name: GetOrdersByStatus :many
SELECT
    o.*,
    p.name as product_name,
    c.name as customer_name,
    s.name as seller_name,
    s.business_name as seller_business
FROM orders o
LEFT JOIN products p ON o.product_id = p.id
LEFT JOIN users c ON o.customer_id = c.id
LEFT JOIN users s ON o.seller_id = s.id
WHERE o.status = $1
ORDER BY o.created_at DESC
LIMIT $2 OFFSET $3;

-- name: CountOrdersByStatus :one
SELECT COUNT(*) FROM orders WHERE status = $1;

-- name: GetRecentOrders :many
SELECT
    o.*,
    p.name as product_name,
    c.name as customer_name,
    s.name as seller_name,
    s.business_name as seller_business
FROM orders o
LEFT JOIN products p ON o.product_id = p.id
LEFT JOIN users c ON o.customer_id = c.id
LEFT JOIN users s ON o.seller_id = s.id
ORDER BY o.created_at DESC
LIMIT $1;

-- name: GetOrdersByDateRange :many
SELECT
    o.*,
    p.name as product_name,
    c.name as customer_name,
    s.name as seller_name,
    s.business_name as seller_business
FROM orders o
LEFT JOIN products p ON o.product_id = p.id
LEFT JOIN users c ON o.customer_id = c.id
LEFT JOIN users s ON o.seller_id = s.id
WHERE o.created_at BETWEEN $1 AND $2
ORDER BY o.created_at DESC
LIMIT $3 OFFSET $4;

-- name: CountOrdersByDateRange :one
SELECT COUNT(*) FROM orders WHERE created_at BETWEEN $1 AND $2;

-- name: GetOrderConversionRate :one
SELECT
    COUNT(CASE WHEN o.id IS NOT NULL THEN 1 END) as orders_count,
    COUNT(CASE WHEN q.id IS NOT NULL THEN 1 END) as quotations_count,
    CASE
        WHEN COUNT(CASE WHEN q.id IS NOT NULL THEN 1 END) > 0
        THEN ROUND((COUNT(CASE WHEN o.id IS NOT NULL THEN 1 END)::numeric / COUNT(CASE WHEN q.id IS NOT NULL THEN 1 END)::numeric * 100), 2)
        ELSE 0
    END as conversion_rate
FROM quotations q
LEFT JOIN orders o ON q.id = o.quotation_id
WHERE q.created_at >= $1 AND q.created_at <= $2;
