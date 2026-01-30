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

-- name: CreateProductReviewReply :one
INSERT INTO product_review_replies (
    review_id,
    user_id,
    reply_text,
    created_at,
    updated_at
) VALUES ($1, $2, $3, $4, $5)
RETURNING *;

-- name: GetProductReviewReplies :many
SELECT
    prr.*,
    u.name as user_name,
    u.profile_image as user_image
FROM product_review_replies prr
LEFT JOIN users u ON prr.user_id = u.id
WHERE prr.review_id = $1
ORDER BY prr.created_at ASC;

-- name: GetProductReviewReplyByID :one
SELECT
    prr.*,
    u.name as user_name,
    u.profile_image as user_image
FROM product_review_replies prr
LEFT JOIN users u ON prr.user_id = u.id
WHERE prr.id = $1;

-- name: UpdateProductReviewReply :exec
UPDATE product_review_replies
SET reply_text = $2,
    updated_at = $3
WHERE id = $1;

-- name: DeleteProductReviewReply :exec
DELETE FROM product_review_replies WHERE id = $1;
