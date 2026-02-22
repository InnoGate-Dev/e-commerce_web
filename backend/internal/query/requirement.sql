-- name: CreateRequirement :one
INSERT INTO requirements (
    customer_id,
    name,
    description,
    quantity,
    priority,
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

-- name: GetRequirementsByIDs :many
SELECT
    r.*,
    u.name as customer_name
FROM requirements r
LEFT JOIN users u ON r.customer_id = u.id
WHERE r.id = ANY($1::uuid[]);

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
    priority = COALESCE($5, priority),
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
    ($1::text IS NULL OR r.name ILIKE '%' || $1 || '%' OR r.description ILIKE '%' || $1 || '%')
ORDER BY r.created_at DESC
LIMIT $2 OFFSET $3;

-- name: CountSearchRequirements :one
SELECT COUNT(*)
FROM requirements r
WHERE
    ($1::text IS NULL OR r.name ILIKE '%' || $1 || '%' OR r.description ILIKE '%' || $1 || '%');

-- name: CreateRequirementComment :one
INSERT INTO requirement_comments (
    requirement_id,
    user_id,
    comment,
    created_at
) VALUES ($1, $2, $3, $4)
RETURNING *;

-- name: GetRequirementComments :many
SELECT
    rc.*,
    u.name as user_name,
    u.profile_image as user_image
FROM requirement_comments rc
LEFT JOIN users u ON rc.user_id = u.id
WHERE rc.requirement_id = $1
ORDER BY rc.created_at ASC;

-- name: CreateRequirementCommentReply :one
INSERT INTO requirement_comment_replies (
    comment_id,
    user_id,
    reply_text,
    created_at,
    updated_at
) VALUES ($1, $2, $3, $4, $5)
RETURNING *;

-- name: GetRequirementCommentReplies :many
SELECT
    rcr.*,
    u.name as user_name,
    u.profile_image as user_image
FROM requirement_comment_replies rcr
LEFT JOIN users u ON rcr.user_id = u.id
WHERE rcr.comment_id = $1
ORDER BY rcr.created_at ASC;

-- name: GetRequirementCommentReplyByID :one
SELECT
    rcr.*,
    u.name as user_name,
    u.profile_image as user_image
FROM requirement_comment_replies rcr
LEFT JOIN users u ON rcr.user_id = u.id
WHERE rcr.id = $1;

-- name: UpdateRequirementCommentReply :exec
UPDATE requirement_comment_replies
SET reply_text = $2,
    updated_at = $3
WHERE id = $1;

-- name: DeleteRequirementCommentReply :exec
DELETE FROM requirement_comment_replies WHERE id = $1;
