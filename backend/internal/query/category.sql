-- name: CreateCategory :one
INSERT INTO category (
    name,
    image,
    parent_id,
    is_default,
    created_by,
    category_level,
    created_at,
    updated_at
) VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())
RETURNING *;

-- name: GetAllCategories :many
SELECT * FROM category WHERE created_by = $1 OR is_default = TRUE;

-- name: GetMainCategories :many
SELECT * FROM category
WHERE category_level = 'main'
AND ($1::boolean IS NULL OR is_default = $1)
AND ($2::uuid IS NULL OR created_by = $2)
ORDER BY is_default DESC, name;

-- name: GetSubCategories :many
SELECT * FROM category
WHERE category_level = 'sub'
AND parent_id = $1
AND (created_by = $2 OR is_default = TRUE)
ORDER BY name;

-- name: GetCategoryByID :one
SELECT * FROM category WHERE id = $1;

-- name: GetCategoryWithCreator :one
SELECT * FROM category WHERE id = $1 AND created_by = $2;

-- name: UpdateCategory :exec
UPDATE category
SET name = $2,
    image = $3,
    updated_at = NOW()
WHERE id = $1;

-- name: DeleteCategory :exec
DELETE FROM category WHERE id = $1;

-- name: GetCategoriesByParent :many
SELECT * FROM category WHERE parent_id = $1 ORDER BY name;

-- name: GetDefaultCategories :many
SELECT * FROM category WHERE is_default = TRUE ORDER BY name;

-- name: GetUserCustomCategories :many
SELECT * FROM category WHERE is_default = FALSE AND created_by = $1 ORDER BY name;
