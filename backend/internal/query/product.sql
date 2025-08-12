-- name: CreateProduct :one
INSERT INTO products (
    seller_id,
    name,
    category_id,
    price,
    min_order_qty,
    type,
    description,
    images,
    created_at,
    updated_at
) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
RETURNING *;

-- name: GetProductByID :one
SELECT
    p.*,
    c.name as category_name,
    u.name as seller_name,
    u.business_name as seller_business,
    COALESCE(AVG(pr.rating), 0) as average_rating,
    COUNT(pr.id)::int as review_count
FROM products p
LEFT JOIN category c ON p.category_id = c.id
LEFT JOIN users u ON p.seller_id = u.id
LEFT JOIN product_reviews pr ON p.id = pr.product_id
WHERE p.id = $1
GROUP BY p.id, c.name, u.name, u.business_name;

-- name: GetAllProducts :many
SELECT
    p.*,
    c.name as category_name,
    u.name as seller_name,
    u.business_name as seller_business,
    COALESCE(AVG(pr.rating), 0) as average_rating,
    COUNT(pr.id)::int as review_count
FROM products p
LEFT JOIN category c ON p.category_id = c.id
LEFT JOIN users u ON p.seller_id = u.id
LEFT JOIN product_reviews pr ON p.id = pr.product_id
WHERE
    ($1::int IS NULL OR p.category_id = $1) AND
    ($2::text IS NULL OR p.type = $2) AND
    ($3::numeric IS NULL OR p.price >= $3) AND
    ($4::numeric IS NULL OR p.price <= $4) AND
    ($5::uuid IS NULL OR p.seller_id = $5) AND
    ($6::text IS NULL OR p.name ILIKE '%' || $6 || '%' OR p.description ILIKE '%' || $6 || '%')
GROUP BY p.id, c.name, u.name, u.business_name
ORDER BY p.created_at DESC
LIMIT $7 OFFSET $8;

-- name: CountAllProducts :one
SELECT COUNT(*)
FROM products p
WHERE
    ($1::int IS NULL OR p.category_id = $1) AND
    ($2::text IS NULL OR p.type = $2) AND
    ($3::numeric IS NULL OR p.price >= $3) AND
    ($4::numeric IS NULL OR p.price <= $4) AND
    ($5::uuid IS NULL OR p.seller_id = $5) AND
    ($6::text IS NULL OR p.name ILIKE '%' || $6 || '%' OR p.description ILIKE '%' || $6 || '%');

-- name: GetProductsBySeller :many
SELECT
    p.*,
    c.name as category_name,
    COALESCE(AVG(pr.rating), 0) as average_rating,
    COUNT(pr.id)::int as review_count
FROM products p
LEFT JOIN category c ON p.category_id = c.id
LEFT JOIN product_reviews pr ON p.id = pr.product_id
WHERE p.seller_id = $1
GROUP BY p.id, c.name
ORDER BY p.created_at DESC
LIMIT $2 OFFSET $3;

-- name: CountProductsBySeller :one
SELECT COUNT(*) FROM products WHERE seller_id = $1;

-- name: UpdateProduct :exec
UPDATE products
SET name = COALESCE($2, name),
    category_id = COALESCE($3, category_id),
    price = COALESCE($4, price),
    min_order_qty = COALESCE($5, min_order_qty),
    type = COALESCE($6, type),
    description = COALESCE($7, description),
    images = COALESCE($8, images),
    updated_at = $9
WHERE id = $1;

-- name: DeleteProduct :exec
DELETE FROM products WHERE id = $1;

-- name: GetTopRatedProducts :many
SELECT
    p.*,
    c.name as category_name,
    u.name as seller_name,
    u.business_name as seller_business,
    COALESCE(AVG(pr.rating), 0) as average_rating,
    COUNT(pr.id)::int as review_count
FROM products p
LEFT JOIN category c ON p.category_id = c.id
LEFT JOIN users u ON p.seller_id = u.id
LEFT JOIN product_reviews pr ON p.id = pr.product_id
GROUP BY p.id, c.name, u.name, u.business_name
HAVING COUNT(pr.id) >= $1
ORDER BY AVG(pr.rating) DESC, COUNT(pr.id) DESC
LIMIT $2;

-- name: GetPopularProducts :many
SELECT
    p.*,
    c.name as category_name,
    u.name as seller_name,
    u.business_name as seller_business,
    COUNT(pr.id)::int as review_count,
    COUNT(o.id)::int as order_count
FROM products p
LEFT JOIN category c ON p.category_id = c.id
LEFT JOIN users u ON p.seller_id = u.id
LEFT JOIN product_reviews pr ON p.id = pr.product_id
LEFT JOIN orders o ON p.id = o.product_id
WHERE p.created_at >= NOW() - INTERVAL '30 days'
GROUP BY p.id, c.name, u.name, u.business_name
ORDER BY COUNT(o.id) DESC, COUNT(pr.id) DESC
LIMIT $1;

-- name: GetRecentProducts :many
SELECT
    p.*,
    c.name as category_name,
    u.name as seller_name,
    u.business_name as seller_business,
    COALESCE(AVG(pr.rating), 0) as average_rating,
    COUNT(pr.id)::int as review_count
FROM products p
LEFT JOIN category c ON p.category_id = c.id
LEFT JOIN users u ON p.seller_id = u.id
LEFT JOIN product_reviews pr ON p.id = pr.product_id
GROUP BY p.id, c.name, u.name, u.business_name
ORDER BY p.created_at DESC
LIMIT $1;

-- name: GetProductsByPriceRange :many
SELECT
    p.*,
    c.name as category_name,
    u.name as seller_name,
    u.business_name as seller_business
FROM products p
LEFT JOIN category c ON p.category_id = c.id
LEFT JOIN users u ON p.seller_id = u.id
WHERE p.price BETWEEN $1 AND $2
ORDER BY p.price ASC
LIMIT $3 OFFSET $4;

-- name: GetProductStats :one
SELECT
    COUNT(*) as total_products,
    COUNT(CASE WHEN type = 'wholesale' THEN 1 END) as wholesale_products,
    COUNT(CASE WHEN type = 'retail' THEN 1 END) as retail_products,
    COUNT(CASE WHEN type = 'both' THEN 1 END) as both_products,
    AVG(price) as average_price,
    MIN(price) as min_price,
    MAX(price) as max_price,
    COUNT(CASE WHEN created_at >= NOW() - INTERVAL '30 days' THEN 1 END) as recent_products
FROM products;

-- name: GetProductStatsByCategory :many
SELECT
    c.name as category_name,
    COUNT(p.id) as product_count,
    AVG(p.price) as average_price,
    MIN(p.price) as min_price,
    MAX(p.price) as max_price,
    COALESCE(AVG(pr.rating), 0) as average_rating,
    COUNT(pr.id) as total_reviews
FROM category c
LEFT JOIN products p ON c.id = p.category_id
LEFT JOIN product_reviews pr ON p.id = pr.product_id
GROUP BY c.id, c.name
HAVING COUNT(p.id) > 0
ORDER BY COUNT(p.id) DESC;

-- name: SearchProductsAdvanced :many
SELECT
    p.*,
    c.name as category_name,
    u.name as seller_name,
    u.business_name as seller_business,
    COALESCE(AVG(pr.rating), 0) as average_rating,
    COUNT(pr.id)::int as review_count
FROM products p
LEFT JOIN category c ON p.category_id = c.id
LEFT JOIN users u ON p.seller_id = u.id
LEFT JOIN product_reviews pr ON p.id = pr.product_id
WHERE
    ($1::text IS NULL OR p.name ILIKE '%' || $1 || '%' OR p.description ILIKE '%' || $1 || '%') AND
    ($2::int IS NULL OR p.category_id = $2) AND
    ($3::text IS NULL OR p.type = $3) AND
    ($4::numeric IS NULL OR p.price >= $4) AND
    ($5::numeric IS NULL OR p.price <= $5) AND
    ($6::uuid IS NULL OR p.seller_id = $6) AND
    ($7::numeric IS NULL OR p.min_order_qty <= $7)
GROUP BY p.id, c.name, u.name, u.business_name
HAVING
    ($8::numeric IS NULL OR COALESCE(AVG(pr.rating), 0) >= $8) AND
    ($9::int IS NULL OR COUNT(pr.id) >= $9)
ORDER BY
    CASE WHEN $10 = 'price_asc' THEN p.price END ASC,
    CASE WHEN $10 = 'price_desc' THEN p.price END DESC,
    CASE WHEN $10 = 'rating_desc' THEN COALESCE(AVG(pr.rating), 0) END DESC,
    CASE WHEN $10 = 'reviews_desc' THEN COUNT(pr.id) END DESC,
    CASE WHEN $10 = 'newest' THEN p.created_at END DESC,
    p.created_at DESC
LIMIT $11 OFFSET $12;
