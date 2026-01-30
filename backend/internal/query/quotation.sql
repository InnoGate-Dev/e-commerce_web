-- name: CreateQuotation :one
INSERT INTO quotations (
    customer_id,
    seller_id,
    location,
    quo_type,
    total_price,
    status,
    created_at,
    updated_at
) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
RETURNING *;

-- name: GetQuotationByID :one
SELECT
    q.*,
    c.name as customer_name,
    s.name as seller_name
FROM quotations q
LEFT JOIN users c ON q.customer_id = c.id
LEFT JOIN users s ON q.seller_id = s.id
WHERE q.id = $1;

-- name: GetQuotationsByCustomer :many
SELECT
    q.*,
    s.name as seller_name
FROM quotations q
LEFT JOIN users s ON q.seller_id = s.id
WHERE q.customer_id = $1
ORDER BY q.created_at DESC
LIMIT $2 OFFSET $3;

-- name: CountQuotationsByCustomer :one
SELECT COUNT(*) FROM quotations WHERE customer_id = $1;

-- name: GetQuotationsBySeller :many
SELECT
    q.*,
    c.name as customer_name
FROM quotations q
LEFT JOIN users c ON q.customer_id = c.id
WHERE q.seller_id = $1
ORDER BY q.created_at DESC
LIMIT $2 OFFSET $3;

-- name: CountQuotationsBySeller :one
SELECT COUNT(*) FROM quotations WHERE seller_id = $1;

-- name: UpdateQuotation :exec
UPDATE quotations
SET total_price = COALESCE($2, total_price),
    status = COALESCE($3, status),
    updated_at = $4
WHERE id = $1;

-- name: DeleteQuotation :exec
DELETE FROM quotations WHERE id = $1;

-- name: CreateQuotationComment :one
INSERT INTO quotation_comments (
    quotation_id,
    user_id,
    comment,
    created_at
) VALUES ($1, $2, $3, $4)
RETURNING *;

-- name: GetQuotationComments :many
SELECT
    qc.*,
    u.name as user_name
FROM quotation_comments qc
LEFT JOIN users u ON qc.user_id = u.id
WHERE qc.quotation_id = $1
ORDER BY qc.created_at ASC;

-- name: CreateQuotationCommentReply :one
INSERT INTO quotation_comment_replies (
    comment_id,
    user_id,
    reply_text,
    created_at,
    updated_at
) VALUES ($1, $2, $3, $4, $5)
RETURNING *;

-- name: GetQuotationCommentReplies :many
SELECT
    qcr.*,
    u.name as user_name,
    u.profile_image as user_image
FROM quotation_comment_replies qcr
LEFT JOIN users u ON qcr.user_id = u.id
WHERE qcr.comment_id = $1
ORDER BY qcr.created_at ASC;

-- name: GetQuotationCommentReplyByID :one
SELECT
    qcr.*,
    u.name as user_name,
    u.profile_image as user_image
FROM quotation_comment_replies qcr
LEFT JOIN users u ON qcr.user_id = u.id
WHERE qcr.id = $1;

-- name: UpdateQuotationCommentReply :exec
UPDATE quotation_comment_replies
SET reply_text = $2,
    updated_at = $3
WHERE id = $1;

-- name: DeleteQuotationCommentReply :exec
DELETE FROM quotation_comment_replies WHERE id = $1;

-- name: GetQuotationStats :one
SELECT
    COUNT(*) as total_quotations,
    COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_quotations,
    COUNT(CASE WHEN status = 'offered' THEN 1 END) as offered_quotations,
    COUNT(CASE WHEN status = 'accepted' THEN 1 END) as accepted_quotations,
    COUNT(CASE WHEN status = 'rejected' THEN 1 END) as rejected_quotations,
    COALESCE(AVG(total_price), 0) as average_quote_price,
    COUNT(CASE WHEN created_at >= NOW() - INTERVAL '30 days' THEN 1 END) as recent_quotations,
    CASE
        WHEN COUNT(*) > 0
        THEN ROUND((COUNT(CASE WHEN status = 'accepted' THEN 1 END)::numeric / COUNT(*)::numeric * 100), 2)
        ELSE 0
    END as acceptance_rate
FROM quotations;

-- name: GetQuotationsByStatus :many
SELECT
    q.*,
    c.name as customer_name,
    s.name as seller_name
FROM quotations q
LEFT JOIN users c ON q.customer_id = c.id
LEFT JOIN users s ON q.seller_id = s.id
WHERE q.status = $1
ORDER BY q.created_at DESC
LIMIT $2 OFFSET $3;

-- name: CountQuotationsByStatus :one
SELECT COUNT(*) FROM quotations WHERE status = $1;

-- name: GetQuotationsByDateRange :many
SELECT
    q.*,
    c.name as customer_name,
    s.name as seller_name
FROM quotations q
LEFT JOIN users c ON q.customer_id = c.id
LEFT JOIN users s ON q.seller_id = s.id
WHERE q.created_at BETWEEN $1 AND $2
ORDER BY q.created_at DESC
LIMIT $3 OFFSET $4;

-- name: GetTopSellersByQuotations :many
SELECT
    u.id,
    u.name as seller_name,
    COUNT(q.id) as total_quotations,
    COUNT(CASE WHEN q.status = 'accepted' THEN 1 END) as accepted_quotations,
    COUNT(CASE WHEN q.status = 'rejected' THEN 1 END) as rejected_quotations,
    CASE
        WHEN COUNT(q.id) > 0
        THEN ROUND((COUNT(CASE WHEN q.status = 'accepted' THEN 1 END)::numeric / COUNT(q.id)::numeric * 100), 2)
        ELSE 0
    END as acceptance_rate,
    COALESCE(AVG(q.total_price), 0) as avg_quote_price
FROM users u
INNER JOIN quotations q ON u.id = q.seller_id
WHERE ($1::timestamp IS NULL OR q.created_at >= $1)
    AND ($2::timestamp IS NULL OR q.created_at <= $2)
GROUP BY u.id, u.name
ORDER BY COUNT(q.id) DESC
LIMIT $3;

-- name: GetRecentQuotations :many
SELECT
    q.*,
    c.name as customer_name,
    s.name as seller_name
FROM quotations q
LEFT JOIN users c ON q.customer_id = c.id
LEFT JOIN users s ON q.seller_id = s.id
ORDER BY q.created_at DESC
LIMIT $1;

-- name: GetQuotationResponseTime :many
SELECT
    q.id,
    q.created_at as quotation_created,
    MIN(qc.created_at) as first_response,
    EXTRACT(EPOCH FROM (MIN(qc.created_at) - q.created_at))/3600 as response_time_hours
FROM quotations q
INNER JOIN quotation_comments qc ON q.id = qc.quotation_id
WHERE q.seller_id = qc.user_id
    AND q.created_at BETWEEN $1 AND $2
GROUP BY q.id, q.created_at
HAVING MIN(qc.created_at) IS NOT NULL
ORDER BY response_time_hours ASC
LIMIT $3;

-- name: GetQuotationTrendsByPeriod :many
SELECT
    DATE_TRUNC($1, created_at) as period,
    COUNT(*) as total_quotations,
    COUNT(CASE WHEN status = 'accepted' THEN 1 END) as accepted_quotations,
    COUNT(CASE WHEN status = 'rejected' THEN 1 END) as rejected_quotations,
    AVG(total_price) as avg_price
FROM quotations
WHERE created_at >= $2
    AND created_at <= $3
GROUP BY DATE_TRUNC($1, created_at)
ORDER BY period;
