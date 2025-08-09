-- name: CreateCategory :one
INSERT INTO category (
    name,
    image,
    created_at,
    updated_at
) VALUES ($1, $2, NOW(), NOW())
RETURNING *;

-- name: GetAllCategories :many
SELECT * FROM category ORDER BY name;

-- name: GetCategoryByID :one
SELECT * FROM category WHERE id = $1;

-- name: UpdateCategory :exec
UPDATE category
SET name = $2,
    image = $3,
    updated_at = NOW()
WHERE id = $1;

-- name: DeleteCategory :exec
DELETE FROM category WHERE id = $1;
