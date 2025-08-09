-- name: CreateProductReview :one
INSERT INTO product_reviews (
    product_id,
    customer_id,
    rating,
    comment,
    created_at,
    updated_at
) VALUES ($1, $2, $3, $4, $5, $6)
RETURNING *;

-- name: GetProductReviewByID :one
SELECT
    pr.*,
    u.name as customer_name,
    p.name as product_name
FROM product_reviews pr
LEFT JOIN users u ON pr.customer_id = u.id
LEFT JOIN products p ON pr.product_id = p.id
WHERE pr.id = $1;

-- name: GetProductReviewsByProduct :many
SELECT
    pr.*,
    u.name as customer_name
FROM product_reviews pr
LEFT JOIN users u ON pr.customer_id = u.id
WHERE pr.product_id = $1
ORDER BY pr.created_at DESC
LIMIT $2 OFFSET $3;

-- name: CountProductReviewsByProduct :one
SELECT COUNT(*) FROM product_reviews WHERE product_id = $1;

-- name: GetProductReviewsByCustomer :many
SELECT
    pr.*,
    p.name as product_name
FROM product_reviews pr
LEFT JOIN products p ON pr.product_id = p.id
WHERE pr.customer_id = $1
ORDER BY pr.created_at DESC
LIMIT $2 OFFSET $3;

-- name: CountProductReviewsByCustomer :one
SELECT COUNT(*) FROM product_reviews WHERE customer_id = $1;

-- name: UpdateProductReview :exec
UPDATE product_reviews
SET rating = COALESCE($2, rating),
    comment = COALESCE($3, comment),
    updated_at = $4
WHERE id = $1;

-- name: DeleteProductReview :exec
DELETE FROM product_reviews WHERE id = $1;

-- name: GetAverageRatingByProduct :one
SELECT COALESCE(AVG(rating), 0) as average_rating, COUNT(*) as review_count
FROM product_reviews
WHERE product_id = $1;
