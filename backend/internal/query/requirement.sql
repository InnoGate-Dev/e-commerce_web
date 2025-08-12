-- name: CreateRequirement :one
INSERT INTO requirements (
    customer_id,
    name,
    description,
    quantity,
    location,
    created_at,
    updated_at
) VALUES ($1, $2, $3, $4, $5, $6, $7)
RETURNING *;

-- name: GetRequirementByID :one
SELECT
    r.*,
    u.name as customer_name
FROM requirements r
LEFT JOIN users u ON r.customer_id = u.id
WHERE r.id = $1;

-- name: GetAllRequirements :many
SELECT
    r.*,
    u.name as customer_name
FROM requirements r
LEFT JOIN users u ON r.customer_id = u.id
ORDER BY r.created_at DESC
LIMIT $1 OFFSET $2;

-- name: CountAllRequirements :one
SELECT COUNT(*) FROM requirements;

-- name: GetRequirementsByCustomer :many
SELECT
    r.*,
    u.name as customer_name
FROM requirements r
LEFT JOIN users u ON r.customer_id = u.id
WHERE r.customer_id = $1
ORDER BY r.created_at DESC
LIMIT $2 OFFSET $3;

-- name: CountRequirementsByCustomer :one
SELECT COUNT(*) FROM requirements WHERE customer_id = $1;

-- name: UpdateRequirement :exec
UPDATE requirements
SET name = COALESCE($2, name),
    description = COALESCE($3, description),
    quantity = COALESCE($4, quantity),
    location = COALESCE($5, location),
    updated_at = $6
WHERE id = $1;

-- name: DeleteRequirement :exec
DELETE FROM requirements WHERE id = $1;

-- name: SearchRequirements :many
SELECT
    r.*,
    u.name as customer_name
FROM requirements r
LEFT JOIN users u ON r.customer_id = u.id
WHERE
    ($1::text IS NULL OR r.name ILIKE '%' || $1 || '%' OR r.description ILIKE '%' || $1 || '%') AND
    ($2::text IS NULL OR r.location ILIKE '%' || $2 || '%')
ORDER BY r.created_at DESC
LIMIT $3 OFFSET $4;

-- name: CountSearchRequirements :one
SELECT COUNT(*)
FROM requirements r
WHERE
    ($1::text IS NULL OR r.name ILIKE '%' || $1 || '%' OR r.description ILIKE '%' || $1 || '%') AND
    ($2::text IS NULL OR r.location ILIKE '%' || $2 || '%');
