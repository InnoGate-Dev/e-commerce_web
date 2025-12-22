-- name: CreateUser :one
INSERT INTO users (
    name,
    email,
    password_hash,
    phone,
    address,
    is_seller,
    is_admin,
    profile_image,
    created_at,
    updated_at
) VALUES (
    $1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW()
)
RETURNING *;

-- name: GetAllUsers :many
SELECT * FROM users;

-- name: GetUserByID :one
SELECT * FROM users WHERE id = $1;

-- name: GetUserByEmail :one
SELECT * FROM users WHERE email = $1;

-- name: UpdateUserByID :exec
UPDATE users
SET name = $2,
    email = $3,
    password_hash = $4,
    phone = $5,
    address = $6,
    is_seller = $7,
    is_admin = $8,
    profile_image = $9,
    updated_at = NOW()
WHERE id = $1;

-- name: UpdateUserPartial :exec
UPDATE users
SET name = COALESCE(NULLIF($2, ''), name),
    email = COALESCE(NULLIF($3, ''), email),
    password_hash = COALESCE(NULLIF($4, ''), password_hash),
    phone = COALESCE(NULLIF($5, ''), phone),
    address = COALESCE(NULLIF($6, ''), address),
    is_seller = CASE WHEN $7 = '' THEN is_seller ELSE $7::boolean END,
    profile_image = COALESCE(NULLIF($8, ''), profile_image),
    is_admin = CASE WHEN $9 = '' THEN is_admin ELSE $9::boolean END,
    updated_at = NOW()
WHERE id = $1;


--name: EnableSellerMode :exec
UPDATE users SET is_seller = true WHERE id = $1;

-- name: DisableSellerMode :exec
UPDATE users SET is_seller = false WHERE id = $1;

-- name: DeleteUserByID :exec
DELETE FROM users WHERE id = $1;

-- name: CheckEmailExists :one
SELECT EXISTS(SELECT 1 FROM users WHERE email = $1 AND id != $2);

-- name: CheckEmailExistsForNew :one
SELECT EXISTS(SELECT 1 FROM users WHERE email = $1);

-- Role-based queries removed (role column no longer exists)
-- name: GetUsersByRole :many
-- SELECT * FROM users WHERE role = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3;

-- name: CountUsersByRole :one
-- SELECT COUNT(*) FROM users WHERE role = $1;

-- name: GetRecentUsers :many
SELECT * FROM users ORDER BY created_at DESC LIMIT $1;

-- name: UpdateUserPassword :exec
UPDATE users SET password_hash = $2, updated_at = NOW() WHERE id = $1;

-- name: GetUserStats :one
SELECT
    COUNT(*) as total_users,
    COUNT(*) as customers, -- All users are customers now
    0 as admins,
    COUNT(CASE WHEN created_at >= NOW() - INTERVAL '30 days' THEN 1 END) as recent_users
FROM users;
