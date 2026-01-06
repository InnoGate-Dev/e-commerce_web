-- Product Models SQL Queries
-- These queries handle CRUD operations for product_models table

-- name: CreateProductModel :one
INSERT INTO product_models (
    model_id, 
    product_id, 
    model_name,
    model_description, 
    model_retail_price, 
    model_whole_sale,
    stock_quantity,
    images, 
    created_at, 
    updated_at
) VALUES (
    $1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW()
) RETURNING *;

-- name: GetProductModelsByProductID :many
SELECT 
    model_id,
    product_id,
    model_name,
    model_description,
    model_retail_price,
    model_whole_sale,
    stock_quantity,
    images,
    created_at,
    updated_at
FROM product_models
WHERE product_id = $1
ORDER BY created_at ASC;

-- name: GetProductModelByID :one
SELECT 
    model_id,
    product_id,
    model_name,
    model_description,
    model_retail_price,
    model_whole_sale,
    stock_quantity,
    images,
    created_at,
    updated_at
FROM product_models
WHERE model_id = $1;

-- name: UpdateProductModel :exec
UPDATE product_models
SET 
    model_name = COALESCE($2, model_name),
    model_description = COALESCE($3, model_description),
    model_retail_price = COALESCE($4, model_retail_price),
    model_whole_sale = COALESCE($5, model_whole_sale),
    stock_quantity = COALESCE($6, stock_quantity),
    images = COALESCE($7, images),
    updated_at = NOW()
WHERE model_id = $1;

-- name: DeleteProductModel :exec
DELETE FROM product_models 
WHERE model_id = $1;

-- name: DeleteProductModelsByProductID :exec
DELETE FROM product_models 
WHERE product_id = $1;

-- name: CountProductModelsByProductID :one
SELECT COUNT(*) 
FROM product_models
WHERE product_id = $1;
