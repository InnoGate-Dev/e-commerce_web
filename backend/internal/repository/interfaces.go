package repository

import (
	"context"
	"ecommce-backend/internal/domain"

	"github.com/google/uuid"
)

type UserRepository interface {
	UserLogin(ctx context.Context, email, password string) (*domain.User, error)
	UserLogout(ctx context.Context, id uuid.UUID) error
	CreateUser(ctx context.Context, user *domain.User) error
	UpdateUser(ctx context.Context, id uuid.UUID, updates map[string]any) error
	GetUser(ctx context.Context, id uuid.UUID) (*domain.User, error)
	GetAllUsers(ctx context.Context) ([]*domain.User, error)
	GetUserByEmail(ctx context.Context, email string) (*domain.User, error)
	CheckEmailExists(ctx context.Context, email string, excludeID *uuid.UUID) (bool, error)
	DeleteUser(ctx context.Context, id uuid.UUID) error
	GetUsersByRole(ctx context.Context, role string, page, limit int) ([]*domain.User, int, error)
	//use to get dashboard status
	GetUserStats(ctx context.Context) (*domain.UserStats, error)
	UpdateUserPassword(ctx context.Context, id uuid.UUID, passwordHash string) error
	GetRecentUsers(ctx context.Context, limit int) ([]*domain.User, error)
}

type CategoryRepository interface {
	Create(ctx context.Context, category *domain.Category) error
	GetAll(ctx context.Context, userID uuid.UUID) ([]*domain.Category, error)
	GetMainCategories(ctx context.Context, isDefault *bool, createdBy *uuid.UUID) ([]*domain.Category, error)
	GetSubCategories(ctx context.Context, parentID uuid.UUID, userID uuid.UUID) ([]*domain.Category, error)
	Update(ctx context.Context, id uuid.UUID, updates map[string]any) error
	Delete(ctx context.Context, id uuid.UUID) error
	GetByID(ctx context.Context, id uuid.UUID) (*domain.Category, error)
	GetByIDAndCreator(ctx context.Context, id uuid.UUID, createdBy uuid.UUID) (*domain.Category, error)
	GetDefaultCategories(ctx context.Context) ([]*domain.Category, error)
	GetUserCustomCategories(ctx context.Context, userID uuid.UUID) ([]*domain.Category, error)
}

type ProductRepository interface {
	Create(ctx context.Context, product *domain.Product) error
	GetByID(ctx context.Context, id uuid.UUID) (*domain.Product, error)
	GetAll(ctx context.Context, filter domain.ProductFilter) ([]*domain.Product, int, error)
	GetBySeller(ctx context.Context, sellerID uuid.UUID, page, limit int) ([]*domain.Product, int, error)
	GetByShop(ctx context.Context, shopID uuid.UUID, page, limit int) ([]*domain.Product, int, error)
	Update(ctx context.Context, id uuid.UUID, updates map[string]any) error
	Delete(ctx context.Context, id uuid.UUID) error
}

type QuotationRepository interface {
	Create(ctx context.Context, quotation *domain.Quotation) error
	GetByID(ctx context.Context, id uuid.UUID) (*domain.Quotation, error)
	GetByCustomer(ctx context.Context, customerID uuid.UUID, page, limit int) ([]*domain.Quotation, int, error)
	GetBySeller(ctx context.Context, sellerID uuid.UUID, page, limit int) ([]*domain.Quotation, int, error)
	Update(ctx context.Context, id uuid.UUID, updates map[string]any) error
	Delete(ctx context.Context, id uuid.UUID) error
	CreateComment(ctx context.Context, comment *domain.QuotationComment) error
	GetComments(ctx context.Context, quotationID uuid.UUID) ([]*domain.QuotationComment, error)
	CreateCommentReply(ctx context.Context, reply *domain.QuotationCommentReply) error
	GetCommentReplies(ctx context.Context, commentID uuid.UUID) ([]*domain.QuotationCommentReply, error)
}

type OrderRepository interface {
	Create(ctx context.Context, order *domain.Order) error
	GetByID(ctx context.Context, id uuid.UUID) (*domain.Order, error)
	GetByCustomer(ctx context.Context, customerID uuid.UUID, page, limit int) ([]*domain.Order, int, error)
	GetBySeller(ctx context.Context, sellerID uuid.UUID, page, limit int) ([]*domain.Order, int, error)
	Update(ctx context.Context, id uuid.UUID, updates map[string]any) error
	Delete(ctx context.Context, id uuid.UUID) error
}

type ReviewRepository interface {
	Create(ctx context.Context, review *domain.ProductReview) error
	GetByID(ctx context.Context, id uuid.UUID) (*domain.ProductReview, error)
	GetByProduct(ctx context.Context, productID uuid.UUID, page, limit int) ([]*domain.ProductReview, int, error)
	GetByCustomer(ctx context.Context, customerID uuid.UUID, page, limit int) ([]*domain.ProductReview, int, error)
	Update(ctx context.Context, id uuid.UUID, updates map[string]any) error
	Delete(ctx context.Context, id uuid.UUID) error
}

type RequirementRepository interface {
	Create(ctx context.Context, requirement *domain.Requirement) error
	GetByID(ctx context.Context, id uuid.UUID) (*domain.Requirement, error)
	GetAll(ctx context.Context, page, limit int) ([]*domain.Requirement, int, error)
	Search(ctx context.Context, query string, limit, offset int) ([]*domain.Requirement, int, error)
	GetByCustomer(ctx context.Context, customerID uuid.UUID, page, limit int) ([]*domain.Requirement, int, error)
	GetByIDs(ctx context.Context, ids []uuid.UUID) ([]*domain.Requirement, error)
	Update(ctx context.Context, id uuid.UUID, updates map[string]any) error
	Delete(ctx context.Context, id uuid.UUID) error

	GetComments(ctx context.Context, requirementID uuid.UUID) ([]*domain.RequirementComment, error)
	CreateComment(ctx context.Context, comment *domain.RequirementComment) error

	CreateCommentReply(ctx context.Context, reply *domain.RequirementCommentReply) error
	GetCommentReplies(ctx context.Context, commentID uuid.UUID) ([]*domain.RequirementCommentReply, error)
	GetCommentReplyByID(ctx context.Context, replyID uuid.UUID) (*domain.RequirementCommentReply, error)
	UpdateCommentReply(ctx context.Context, replyID uuid.UUID, replyText string) error
	DeleteCommentReply(ctx context.Context, replyID uuid.UUID) error
}

type ShopRepository interface {
	Create(ctx context.Context, shop *domain.Shop) error
	GetByID(ctx context.Context, id uuid.UUID) (*domain.Shop, error)
	GetAll(ctx context.Context, filter domain.ShopFilter) ([]*domain.Shop, int, error)
	GetBySeller(ctx context.Context, sellerID uuid.UUID, page, limit int) ([]*domain.Shop, int, error)
	Update(ctx context.Context, id uuid.UUID, updates map[string]any) error
	Delete(ctx context.Context, id uuid.UUID) error
}

type QuotationItemRepository interface {
	Create(ctx context.Context, item *domain.QuotationItem) error
	CreateBatch(ctx context.Context, items []*domain.QuotationItem) error
	GetByID(ctx context.Context, id uuid.UUID) (*domain.QuotationItem, error)
	GetByQuotation(ctx context.Context, quotationID uuid.UUID) ([]*domain.QuotationItem, error)
	Update(ctx context.Context, id uuid.UUID, updates map[string]any) error
	Delete(ctx context.Context, id uuid.UUID) error
	DeleteByQuotation(ctx context.Context, quotationID uuid.UUID) error
}

type CartRepository interface {
	AddToCart(ctx context.Context, userID, productID uuid.UUID, quantity int) error
	GetUserCart(ctx context.Context, userID uuid.UUID) ([]*domain.CartItem, error)
	UpdateCartItem(ctx context.Context, cartItemID, userID uuid.UUID, quantity int) error
	RemoveFromCart(ctx context.Context, cartItemID, userID uuid.UUID) error
	ClearCart(ctx context.Context, userID uuid.UUID) error
	GetCartItem(ctx context.Context, cartItemID, userID uuid.UUID) (*domain.Cart, error)
}
