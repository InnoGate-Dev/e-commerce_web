-- name: CreateProduct :one
INSERT INTO products (
    seller_id,
    name,
    category_id,
    retail_price,
    wholesale_price,
    min_order_qty,
    stock_quantity,
    description,
    images,
    created_at,
    updated_at
) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
RETURNING *;

-- name: GetProductByID :one
SELECT
    p.*,
    c.name as category_name,
    u.name as seller_name,
    COALESCE(AVG(pr.rating), 0) as average_rating,
    COUNT(pr.id)::int as review_count
FROM products p
LEFT JOIN category c ON p.category_id = c.id
LEFT JOIN users u ON p.seller_id = u.id
LEFT JOIN product_reviews pr ON p.id = pr.product_id
WHERE p.id = $1
GROUP BY p.id, c.name, u.name;

-- name: GetAllProducts :many
SELECT
    p.*,
    c.name as category_name,
    u.name as seller_name,
    COALESCE(AVG(pr.rating), 0) as average_rating,
    COUNT(pr.id)::int as review_count
FROM products p
LEFT JOIN category c ON p.category_id = c.id
LEFT JOIN users u ON p.seller_id = u.id
LEFT JOIN product_reviews pr ON p.id = pr.product_id
WHERE
    ($1::int IS NULL OR p.category_id = $1) AND
    ($2::numeric IS NULL OR p.retail_price >= $2) AND
    ($3::numeric IS NULL OR p.wholesale_price >= $3) AND
    ($4::uuid IS NULL OR p.seller_id = $4) AND
    ($5::text IS NULL OR p.name ILIKE '%' || $5 || '%' OR p.description ILIKE '%' || $5 || '%')
GROUP BY p.id, c.name, u.name
ORDER BY p.created_at DESC
LIMIT $6 OFFSET $7;

-- name: CountAllProducts :one
SELECT COUNT(*)
FROM products p
WHERE
    ($1::int IS NULL OR p.category_id = $1) AND
    ($2::numeric IS NULL OR p.retail_price >= $2) AND
    ($3::numeric IS NULL OR p.wholesale_price >= $3) AND
    ($4::uuid IS NULL OR p.seller_id = $4) AND
    ($5::text IS NULL OR p.name ILIKE '%' || $5 || '%' OR p.description ILIKE '%' || $5 || '%');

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

-- name: GetProducutsByShop :many
SELECT
    p.*,
    c.name as category_name,
    s.shop_name,
    COALESCE(AVG(pr.rating), 0) as average_rating,
    COUNT(pr.id)::int as review_count
FROM products p
LEFT JOIN category c ON p.category_id = c.id
LEFT JOIN shops s ON p.shop_id = s.id
LEFT JOIN product_reviews pr ON p.id = pr.product_id
WHERE p.shop_id = $1
GROUP BY p.id, c.name, s.shop_name
ORDER BY p.created_at DESC
LIMIT $2 OFFSET $3;

-- name: CountProductsBySeller :one
SELECT COUNT(*) FROM products WHERE seller_id = $1;

-- name: UpdateProduct :exec
UPDATE products
SET name = COALESCE($2, name),
    category_id = COALESCE($3, category_id),
    retail_price = COALESCE($4, retail_price),
    wholesale_price = COALESCE($5, wholesale_price),
    min_order_qty = COALESCE($6, min_order_qty),
    stock_quantity = COALESCE($7, stock_quantity),
    description = COALESCE($8, description),
    images = COALESCE($9, images),
    updated_at = $10
WHERE id = $1;

-- name: DeleteProduct :exec
DELETE FROM products WHERE id = $1;

-- name: GetTopRatedProducts :many
SELECT
    p.*,
    c.name as category_name,
    u.name as seller_name,
    COALESCE(AVG(pr.rating), 0) as average_rating,
    COUNT(pr.id)::int as review_count
FROM products p
LEFT JOIN category c ON p.category_id = c.id
LEFT JOIN users u ON p.seller_id = u.id
LEFT JOIN product_reviews pr ON p.id = pr.product_id
GROUP BY p.id, c.name, u.name
HAVING COUNT(pr.id) >= $1
ORDER BY AVG(pr.rating) DESC, COUNT(pr.id) DESC
LIMIT $2;

-- name: GetPopularProducts :many
SELECT
    p.*,
    c.name as category_name,
    u.name as seller_name,
    COUNT(pr.id)::int as review_count,
    COUNT(o.id)::int as order_count
FROM products p
LEFT JOIN category c ON p.category_id = c.id
LEFT JOIN users u ON p.seller_id = u.id
LEFT JOIN product_reviews pr ON p.id = pr.product_id
LEFT JOIN orders o ON p.id = o.product_id
WHERE p.created_at >= NOW() - INTERVAL '30 days'
GROUP BY p.id, c.name, u.name
ORDER BY COUNT(o.id) DESC, COUNT(pr.id) DESC
LIMIT $1;

-- name: GetRecentProducts :many
SELECT
    p.*,
    c.name as category_name,
    u.name as seller_name,
    COALESCE(AVG(pr.rating), 0) as average_rating,
    COUNT(pr.id)::int as review_count
FROM products p
LEFT JOIN category c ON p.category_id = c.id
LEFT JOIN users u ON p.seller_id = u.id
LEFT JOIN product_reviews pr ON p.id = pr.product_id
GROUP BY p.id, c.name, u.name
ORDER BY p.created_at DESC
LIMIT $1;

-- name: GetProductsByPriceRange :many
SELECT
    p.*,
    c.name as category_name,
    u.name as seller_name
FROM products p
LEFT JOIN category c ON p.category_id = c.id
LEFT JOIN users u ON p.seller_id = u.id
WHERE (p.retail_price BETWEEN $1 AND $2 OR p.wholesale_price BETWEEN $1 AND $2)
ORDER BY LEAST(p.retail_price, p.wholesale_price) ASC
LIMIT $3 OFFSET $4;

-- name: GetProductStats :one
SELECT
    COUNT(*) as total_products,
    COUNT(CASE WHEN retail_price IS NOT NULL THEN 1 END) as retail_products,
    COUNT(CASE WHEN wholesale_price IS NOT NULL THEN 1 END) as wholesale_products,
    COUNT(CASE WHEN retail_price IS NOT NULL AND wholesale_price IS NOT NULL THEN 1 END) as both_products,
    AVG(COALESCE(retail_price, wholesale_price)) as average_price,
    MIN(LEAST(COALESCE(retail_price, 9999999), COALESCE(wholesale_price, 9999999))) as min_price,
    MAX(GREATEST(COALESCE(retail_price, 0), COALESCE(wholesale_price, 0))) as max_price,
    COUNT(CASE WHEN created_at >= NOW() - INTERVAL '30 days' THEN 1 END) as recent_products
FROM products;

-- name: GetProductStatsByCategory :many
SELECT
    c.name as category_name,
    COUNT(p.id) as product_count,
    AVG(COALESCE(p.retail_price, p.wholesale_price)) as average_price,
    MIN(LEAST(COALESCE(p.retail_price, 9999999), COALESCE(p.wholesale_price, 9999999))) as min_price,
    MAX(GREATEST(COALESCE(p.retail_price, 0), COALESCE(p.wholesale_price, 0))) as max_price,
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
    COALESCE(AVG(pr.rating), 0) as average_rating,
    COUNT(pr.id)::int as review_count
FROM products p
LEFT JOIN category c ON p.category_id = c.id
LEFT JOIN users u ON p.seller_id = u.id
LEFT JOIN product_reviews pr ON p.id = pr.product_id
WHERE
    ($1::text IS NULL OR p.name ILIKE '%' || $1 || '%' OR p.description ILIKE '%' || $1 || '%') AND
    ($2::int IS NULL OR p.category_id = $2) AND
    ($3::numeric IS NULL OR p.retail_price >= $3 OR p.wholesale_price >= $3) AND
    ($4::numeric IS NULL OR p.retail_price <= $4 OR p.wholesale_price <= $4) AND
    ($5::uuid IS NULL OR p.seller_id = $5) AND
    ($6::numeric IS NULL OR p.min_order_qty <= $6)
GROUP BY p.id, c.name, u.name
HAVING
    ($7::numeric IS NULL OR COALESCE(AVG(pr.rating), 0) >= $7) AND
    ($8::int IS NULL OR COUNT(pr.id) >= $8)
ORDER BY
    CASE WHEN $9 = 'price_asc' THEN LEAST(COALESCE(p.retail_price, 9999999), COALESCE(p.wholesale_price, 9999999)) END ASC,
    CASE WHEN $9 = 'price_desc' THEN GREATEST(COALESCE(p.retail_price, 0), COALESCE(p.wholesale_price, 0)) END DESC,
    CASE WHEN $9 = 'rating_desc' THEN COALESCE(AVG(pr.rating), 0) END DESC,
    CASE WHEN $9 = 'reviews_desc' THEN COUNT(pr.id) END DESC,
    CASE WHEN $9 = 'newest' THEN p.created_at END DESC,
    p.created_at DESC
LIMIT $10 OFFSET $11;
