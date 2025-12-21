-- name: CreateSession :one
INSERT INTO sessions (user_id, status)
VALUES ($1, $2)
RETURNING *;

-- name: UpdateSessionStatus :exec
UPDATE sessions
SET status = $2,
    updated_at = NOW()
WHERE id = $1::uuid;

-- name: GetSessionsByUser :many
SELECT * FROM sessions WHERE user_id = $1;

-- name: DeleteSession :exec
DELETE FROM sessions WHERE id = $1::uuid;
