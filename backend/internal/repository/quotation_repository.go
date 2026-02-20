package repository

import (
	"context"
	"database/sql"
	"fmt"

	"ecommce-backend/internal/domain"

	"github.com/google/uuid"
)

type quotationRepository struct {
	db *sql.DB
}

// NewQuotationRepository creates a new PostgreSQL quotation repository
func NewQuotationRepository(db *sql.DB) QuotationRepository {
	return &quotationRepository{
		db: db,
	}
}

// Create creates a new quotation in the database
func (r *quotationRepository) Create(ctx context.Context, quotation *domain.Quotation) error {
	query := `
		INSERT INTO quotations (id, customer_id, seller_id, location, subject, quo_type, 
		                       total_price, status, created_at, updated_at)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW())
		RETURNING id, created_at, updated_at
	`

	quotation.ID = uuid.New()
	err := r.db.QueryRowContext(ctx, query,
		quotation.ID,
		quotation.CustomerID,
		quotation.SellerID,
		quotation.Location,
		quotation.Subject,
		quotation.QuoType,
		quotation.TotalPrice,
		quotation.Status,
	).Scan(&quotation.ID, &quotation.CreatedAt, &quotation.UpdatedAt)

	if err != nil {
		return fmt.Errorf("failed to create quotation: %w", err)
	}

	return nil
}

// GetByID gets a quotation by ID
func (r *quotationRepository) GetByID(ctx context.Context, id uuid.UUID) (*domain.Quotation, error) {
	query := `
		SELECT q.id, q.customer_id, q.seller_id, q.location, q.subject, q.quo_type, q.total_price,
		       q.status, q.created_at, q.updated_at,
		       uc.name as customer_name, us.name as seller_name,
		       (SELECT COUNT(*) FROM quotation_items WHERE quotation_id = q.id) as item_count
		FROM quotations q
		LEFT JOIN users uc ON q.customer_id = uc.id
		LEFT JOIN users us ON q.seller_id = us.id
		WHERE q.id = $1
	`

	quotation := &domain.Quotation{}
	var customerName, sellerName sql.NullString
	var subject, quoType sql.NullString
	var location sql.NullString
	var totalPrice sql.NullFloat64
	var itemCount sql.NullInt32

	err := r.db.QueryRowContext(ctx, query, id).Scan(
		&quotation.ID,
		&quotation.CustomerID,
		&quotation.SellerID,
		&location,
		&subject,
		&quoType,
		&totalPrice,
		&quotation.Status,
		&quotation.CreatedAt,
		&quotation.UpdatedAt,
		&customerName,
		&sellerName,
		&itemCount,
	)

	if err != nil {
		if err == sql.ErrNoRows {
			return nil, fmt.Errorf("quotation not found")
		}
		return nil, fmt.Errorf("failed to get quotation: %w", err)
	}

	if location.Valid {
		quotation.Location = &location.String
	}
	if totalPrice.Valid {
		quotation.TotalPrice = &totalPrice.Float64
	}
	if subject.Valid {
		quotation.Subject = subject.String
	}
	if quoType.Valid {
		quotation.QuoType = quoType.String
	}
	if customerName.Valid {
		quotation.CustomerName = &customerName.String
	}
	if sellerName.Valid {
		quotation.SellerName = &sellerName.String
	}
	if itemCount.Valid {
		count := int(itemCount.Int32)
		quotation.ItemCount = &count
	}

	return quotation, nil
}

// GetByCustomer gets quotations by customer with pagination
func (r *quotationRepository) GetByCustomer(ctx context.Context, customerID uuid.UUID, page, limit int) ([]*domain.Quotation, int, error) {
	offset := (page - 1) * limit

	query := `
		SELECT q.id, q.customer_id, q.seller_id, q.location, q.subject, q.quo_type, q.total_price,
		       q.status, q.created_at, q.updated_at,
		       uc.name as customer_name, us.name as seller_name,
		       (SELECT COUNT(*) FROM quotation_items WHERE quotation_id = q.id) as item_count
		FROM quotations q
		LEFT JOIN users uc ON q.customer_id = uc.id
		LEFT JOIN users us ON q.seller_id = us.id
		WHERE q.customer_id = $1
		ORDER BY q.created_at DESC
		LIMIT $2 OFFSET $3
	`

	// Get total count
	var totalCount int
	err := r.db.QueryRowContext(ctx, `SELECT COUNT(*) FROM quotations WHERE customer_id = $1`, customerID).Scan(&totalCount)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to count quotations: %w", err)
	}

	rows, err := r.db.QueryContext(ctx, query, customerID, limit, offset)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to get quotations: %w", err)
	}
	defer rows.Close()

	quotations := []*domain.Quotation{}
	for rows.Next() {
		quotation := &domain.Quotation{}
		var customerName, sellerName sql.NullString
		var subject, quoType sql.NullString
		var location sql.NullString
		var totalPrice sql.NullFloat64
		var itemCount sql.NullInt32

		err := rows.Scan(
			&quotation.ID,
			&quotation.CustomerID,
			&quotation.SellerID,
			&location,
			&subject,
			&quoType,
			&totalPrice,
			&quotation.Status,
			&quotation.CreatedAt,
			&quotation.UpdatedAt,
			&customerName,
			&sellerName,
			&itemCount,
		)
		if err != nil {
			return nil, 0, fmt.Errorf("failed to scan quotation: %w", err)
		}

		if location.Valid {
			quotation.Location = &location.String
		}
		if totalPrice.Valid {
			quotation.TotalPrice = &totalPrice.Float64
		}
		if subject.Valid {
			quotation.Subject = subject.String
		}
		if quoType.Valid {
			quotation.QuoType = quoType.String
		}
		if customerName.Valid {
			quotation.CustomerName = &customerName.String
		}
		if sellerName.Valid {
			quotation.SellerName = &sellerName.String
		}
		if itemCount.Valid {
			count := int(itemCount.Int32)
			quotation.ItemCount = &count
		}

		quotations = append(quotations, quotation)
	}

	return quotations, totalCount, nil
}

// GetBySeller gets quotations by seller with pagination
func (r *quotationRepository) GetBySeller(ctx context.Context, sellerID uuid.UUID, page, limit int) ([]*domain.Quotation, int, error) {
	offset := (page - 1) * limit

	query := `
		SELECT q.id, q.customer_id, q.seller_id, q.location, q.subject, q.quo_type, q.total_price,
		       q.status, q.created_at, q.updated_at,
		       uc.name as customer_name, us.name as seller_name,
		       (SELECT COUNT(*) FROM quotation_items WHERE quotation_id = q.id) as item_count
		FROM quotations q
		LEFT JOIN users uc ON q.customer_id = uc.id
		LEFT JOIN users us ON q.seller_id = us.id
		WHERE q.seller_id = $1
		ORDER BY q.created_at DESC
		LIMIT $2 OFFSET $3
	`

	// Get total count
	var totalCount int
	err := r.db.QueryRowContext(ctx, `SELECT COUNT(*) FROM quotations WHERE seller_id = $1`, sellerID).Scan(&totalCount)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to count quotations: %w", err)
	}

	rows, err := r.db.QueryContext(ctx, query, sellerID, limit, offset)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to get quotations: %w", err)
	}
	defer rows.Close()

	quotations := []*domain.Quotation{}
	for rows.Next() {
		quotation := &domain.Quotation{}
		var customerName, sellerName sql.NullString
		var subject, quoType sql.NullString
		var location sql.NullString
		var totalPrice sql.NullFloat64
		var itemCount sql.NullInt32

		err := rows.Scan(
			&quotation.ID,
			&quotation.CustomerID,
			&quotation.SellerID,
			&location,
			&subject,
			&quoType,
			&totalPrice,
			&quotation.Status,
			&quotation.CreatedAt,
			&quotation.UpdatedAt,
			&customerName,
			&sellerName,
			&itemCount,
		)
		if err != nil {
			return nil, 0, fmt.Errorf("failed to scan quotation: %w", err)
		}

		if location.Valid {
			quotation.Location = &location.String
		}
		if totalPrice.Valid {
			quotation.TotalPrice = &totalPrice.Float64
		}
		if subject.Valid {
			quotation.Subject = subject.String
		}
		if quoType.Valid {
			quotation.QuoType = quoType.String
		}
		if customerName.Valid {
			quotation.CustomerName = &customerName.String
		}
		if sellerName.Valid {
			quotation.SellerName = &sellerName.String
		}
		if itemCount.Valid {
			count := int(itemCount.Int32)
			quotation.ItemCount = &count
		}

		quotations = append(quotations, quotation)
	}

	return quotations, totalCount, nil
}

// Update updates a quotation with partial updates
func (r *quotationRepository) Update(ctx context.Context, id uuid.UUID, updates map[string]any) error {
	// Build dynamic update query
	setClause := ""
	args := []interface{}{}
	argCount := 1

	for key, value := range updates {
		if argCount > 1 {
			setClause += ", "
		}
		setClause += fmt.Sprintf("%s = $%d", key, argCount)
		args = append(args, value)
		argCount++
	}

	if len(args) == 0 {
		return fmt.Errorf("no fields to update")
	}

	setClause += fmt.Sprintf(", updated_at = NOW()")

	query := fmt.Sprintf("UPDATE quotations SET %s WHERE id = $%d", setClause, argCount)
	args = append(args, id)

	result, err := r.db.ExecContext(ctx, query, args...)
	if err != nil {
		return fmt.Errorf("failed to update quotation: %w", err)
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return fmt.Errorf("failed to get rows affected: %w", err)
	}

	if rowsAffected == 0 {
		return fmt.Errorf("quotation not found")
	}

	return nil
}

// Delete deletes a quotation by ID
func (r *quotationRepository) Delete(ctx context.Context, id uuid.UUID) error {
	query := `DELETE FROM quotations WHERE id = $1`

	result, err := r.db.ExecContext(ctx, query, id)
	if err != nil {
		return fmt.Errorf("failed to delete quotation: %w", err)
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return fmt.Errorf("failed to get rows affected: %w", err)
	}

	if rowsAffected == 0 {
		return fmt.Errorf("quotation not found")
	}

	return nil
}

// CreateComment creates a new quotation comment
func (r *quotationRepository) CreateComment(ctx context.Context, comment *domain.QuotationComment) error {
	query := `
		INSERT INTO quotation_comments (id, quotation_id, user_id, comment, created_at)
		VALUES ($1, $2, $3, $4, NOW())
		RETURNING id, created_at
	`

	comment.ID = uuid.New()
	err := r.db.QueryRowContext(ctx, query,
		comment.ID,
		comment.QuotationID,
		comment.UserID,
		comment.Comment,
	).Scan(&comment.ID, &comment.CreatedAt)

	if err != nil {
		return fmt.Errorf("failed to create quotation comment: %w", err)
	}

	return nil
}

// GetComments gets all comments for a quotation
func (r *quotationRepository) GetComments(ctx context.Context, quotationID uuid.UUID) ([]*domain.QuotationComment, error) {
	query := `
		SELECT qc.id, qc.quotation_id, qc.user_id, qc.comment, qc.created_at,
		       u.name as user_name
		FROM quotation_comments qc
		LEFT JOIN users u ON qc.user_id = u.id
		WHERE qc.quotation_id = $1
		ORDER BY qc.created_at ASC
	`

	rows, err := r.db.QueryContext(ctx, query, quotationID)
	if err != nil {
		return nil, fmt.Errorf("failed to get quotation comments: %w", err)
	}
	defer rows.Close()

	comments := []*domain.QuotationComment{}
	for rows.Next() {
		comment := &domain.QuotationComment{}
		var userName sql.NullString

		err := rows.Scan(
			&comment.ID,
			&comment.QuotationID,
			&comment.UserID,
			&comment.Comment,
			&comment.CreatedAt,
			&userName,
		)
		if err != nil {
			return nil, fmt.Errorf("failed to scan comment: %w", err)
		}

		if userName.Valid {
			comment.UserName = &userName.String
		}

		comments = append(comments, comment)
	}

	return comments, nil
}

// CreateCommentReply adds a reply to a quotation comment
func (r *quotationRepository) CreateCommentReply(ctx context.Context, reply *domain.QuotationCommentReply) error {
	query := `
		INSERT INTO quotation_comment_replies (id, comment_id, user_id, reply_text, created_at)
		VALUES ($1, $2, $3, $4, NOW())
		RETURNING id, created_at
	`

	reply.ID = uuid.New()
	err := r.db.QueryRowContext(ctx, query,
		reply.ID,
		reply.CommentID,
		reply.UserID,
		reply.ReplyText,
	).Scan(&reply.ID, &reply.CreatedAt)

	if err != nil {
		return fmt.Errorf("failed to create quotation comment reply: %w", err)
	}

	return nil
}

// GetCommentReplies gets all replies for a quotation comment
func (r *quotationRepository) GetCommentReplies(ctx context.Context, commentID uuid.UUID) ([]*domain.QuotationCommentReply, error) {
	query := `
		SELECT qcr.id, qcr.comment_id, qcr.user_id, qcr.reply_text, qcr.created_at,
		       u.name as user_name, u.profile_image as user_image
		FROM quotation_comment_replies qcr
		LEFT JOIN users u ON qcr.user_id = u.id
		WHERE qcr.comment_id = $1
		ORDER BY qcr.created_at ASC
	`

	rows, err := r.db.QueryContext(ctx, query, commentID)
	if err != nil {
		return nil, fmt.Errorf("failed to get quotation comment replies: %w", err)
	}
	defer rows.Close()

	replies := []*domain.QuotationCommentReply{}
	for rows.Next() {
		reply := &domain.QuotationCommentReply{}
		var userName, userImage sql.NullString

		err := rows.Scan(
			&reply.ID,
			&reply.CommentID,
			&reply.UserID,
			&reply.ReplyText,
			&reply.CreatedAt,
			&userName,
			&userImage,
		)
		if err != nil {
			return nil, fmt.Errorf("failed to scan reply: %w", err)
		}

		if userName.Valid {
			reply.UserName = &userName.String
		}
		if userImage.Valid {
			reply.UserImage = &userImage.String
		}

		replies = append(replies, reply)
	}

	return replies, nil
}
