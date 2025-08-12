# E-Commerce Database Implementation Guide

## 📋 Overview
This document provides a comprehensive guide to the PostgreSQL database implementation for the e-commerce platform, including schema design, SQL queries, repository implementations, and development workflows.

## 🗄️ Database Schema

### Core Tables
Our e-commerce platform uses the following core tables:

| Table | Purpose | Key Features |
|-------|---------|--------------|
| `users` | User accounts (customers, sellers, admins) | Role-based access, profile images, business info |
| `category` | Product categories | Image support, hierarchical structure ready |
| `products` | Product listings | Multiple images, pricing tiers, inventory |
| `product_reviews` | Product reviews and ratings | 1-5 star ratings, verified purchases |
| `quotations` | Price quotations between buyers/sellers | Status tracking, negotiation support |
| `quotation_comments` | Comments on quotations | Real-time negotiation |
| `orders` | Order management | Full order lifecycle tracking |
| `requirements` | Customer product requests | Marketplace-style requirements |

### Database Migrations

#### 001_initial.sql
Complete initial schema with all tables, indexes, and constraints:
- ✅ User management with role-based access
- ✅ Product catalog with categories
- ✅ Review and rating system
- ✅ Quotation and order management
- ✅ Customer requirements system

#### 002_add_profile_image.sql
Adds profile picture support:
- ✅ `profile_image` column for user avatars
- ✅ Performance index for image queries

## 🔧 Database Setup & Management

### Quick Start
```bash
# Setup environment
make setup-env

# Create and setup database
make db-create
make db-migrate
make db-seed

# Start development
make dev
```

### Environment Configuration
Create `.env` file with:
```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=ecommerce
DB_SSL_MODE=disable
```

### Available Commands
```bash
make help              # Show all available commands
make db-reset          # Reset database (drop, create, migrate, seed)
make db-status         # Show database status
make db-backup         # Create database backup
make test-queries      # Test queries with sample data
make analyze-db        # Analyze database performance
```

## 📝 SQL Queries Implementation

### User Management (`user.sql`)
**Basic Operations:**
- `CreateUser` - Register new users with validation
- `GetUserByEmail` - Authentication lookup
- `GetUsersByRole` - Role-based user listing
- `UpdateUserPartial` - Flexible user updates
- `CheckEmailExists` - Email uniqueness validation

**Analytics:**
- `GetUserStats` - User distribution by role
- `GetRecentUsers` - Recent registrations

**Example Usage:**
```sql
-- Get user statistics
SELECT * FROM GetUserStats();

-- Check if email exists (excluding current user)
SELECT CheckEmailExists('test@example.com', 'user-uuid');
```

### Product Management (`product.sql`)
**Core Operations:**
- `CreateProduct` - Add new products
- `GetAllProducts` - Advanced filtering and search
- `GetProductsBySeller` - Seller inventory
- `SearchProductsAdvanced` - Full-text search with sorting

**Analytics & Discovery:**
- `GetTopRatedProducts` - Best-rated products
- `GetPopularProducts` - Trending products
- `GetProductStats` - Inventory analytics
- `GetProductStatsByCategory` - Category performance

**Advanced Filtering:**
```sql
-- Search products with multiple filters
SELECT * FROM SearchProductsAdvanced(
  'search_term',     -- Search text
  1,                 -- Category ID
  'wholesale',       -- Product type
  10.00,            -- Min price
  100.00,           -- Max price
  NULL,             -- Seller ID
  1,                -- Max min order qty
  4.0,              -- Min rating
  5,                -- Min review count
  'price_asc',      -- Sort order
  20,               -- Limit
  0                 -- Offset
);
```

### Business Analytics (`quotation.sql`, `order.sql`)
**Quotation Analytics:**
- `GetQuotationStats` - Conversion rates and acceptance metrics
- `GetQuotationTrendsByPeriod` - Time-based quotation analysis
- `GetQuotationResponseTime` - Response time analytics

**Order Analytics:**
- `GetRevenueByPeriod` - Revenue tracking by day/week/month
- `GetTopSellersByRevenue` - Best performing sellers
- `GetOrderConversionRate` - Quote-to-order conversion

**Business Intelligence Examples:**
```sql
-- Monthly revenue report
SELECT * FROM GetRevenueByPeriod('month', '2024-01-01', '2024-12-31');

-- Top sellers in last 30 days
SELECT * FROM GetTopSellersByRevenue(
  NOW() - INTERVAL '30 days',
  NOW(),
  10
);

-- Quotation acceptance rates
SELECT * FROM GetQuotationStats();
```

### Review System (`review.sql`)
**Review Management:**
- `CreateProductReview` - Add product reviews
- `GetProductReviewsByProduct` - Product review listing
- `GetAverageRatingByProduct` - Rating aggregations

### Customer Requirements (`requirement.sql`)
**Requirement Management:**
- `CreateRequirement` - Post product requirements
- `SearchRequirements` - Find relevant requirements
- `GetRequirementsByCustomer` - Customer requirement history

## 🏗️ Repository Implementation

### Sample PostgreSQL Repository
Located at `internal/repository/postgres/user_repository.go`:

**Key Features:**
- ✅ Full interface compliance
- ✅ Error handling with PostgreSQL error codes
- ✅ Transaction support ready
- ✅ Connection pooling
- ✅ Prepared statements

**Usage Example:**
```go
// Initialize repository
db := config.LoadDatabaseConfig().MustConnect()
userRepo := postgres.NewUserRepository(db)

// Create user
user := &domain.User{
    Name: "John Doe",
    Email: "john@example.com",
    Role: "customer",
}
err := userRepo.CreateUser(ctx, user)

// Update user with partial data
updates := map[string]any{
    "name": "John Smith",
    "profile_image": "https://example.com/avatar.jpg",
}
err = userRepo.UpdateUser(ctx, user.ID, updates)
```

## 📊 Sample Data & Testing

### Seed Data (`seed.sql`)
Comprehensive test data including:
- **12 users** (1 admin, 5 sellers, 6 customers)
- **8 categories** (Electronics, Fashion, Home, etc.)
- **12 products** with images and descriptions
- **6 product reviews** with realistic ratings
- **4 customer requirements**
- **5 quotations** in various states
- **5 quotation comments** showing negotiation
- **4 orders** in different stages

### Data Relationships
```
Users (sellers) → Products → Reviews
                ↓
Customers → Requirements → Quotations → Orders
                          ↓
                    Comments
```

## 🔍 Advanced Features

### Search & Filtering
**Product Search:**
- Full-text search in name and description
- Price range filtering
- Category-based filtering
- Seller-specific filtering
- Rating-based filtering
- Sort by: price, rating, date, popularity

**Requirement Search:**
- Text search in name and description
- Location-based filtering
- Quantity-based filtering

### Performance Features
**Indexing Strategy:**
- Primary foreign key relationships
- Search-optimized indexes
- Partial indexes for optional fields
- Composite indexes for common queries

**Query Optimization:**
- Efficient JOIN operations
- Pagination with LIMIT/OFFSET
- Aggregation caching ready
- Connection pooling configured

### Business Intelligence
**Analytics Queries:**
- Revenue tracking by period
- Seller performance metrics
- Customer behavior analysis
- Product popularity trends
- Conversion rate tracking
- Response time analytics

## 🛠️ Development Workflow

### Daily Development
```bash
# Start fresh each day
make db-reset

# Run tests
make test

# Check query performance
make analyze-db

# Monitor during development
make monitor-db
```

### Database Maintenance
```bash
# Create backup before changes
make db-backup

# Create new migration
make migration-new NAME=add_new_feature

# Test migration
make db-migrate
```

### Production Checklist
```bash
# Pre-deployment checks
make deploy-check
make security-check

# Performance verification
make analyze-db
```

## 📈 Performance Benchmarks

### Query Performance Targets
- User lookup by email: < 1ms
- Product search (paginated): < 10ms
- Order history: < 5ms
- Analytics queries: < 100ms

### Scaling Considerations
- Connection pooling: 25 max, 5 idle
- Index maintenance automated
- Prepared statement caching
- Read replica ready architecture

## 🔒 Security Implementation

### Data Protection
- Password hashing with bcrypt
- Email uniqueness constraints
- SQL injection prevention
- Role-based access control

### Privacy Features
- Profile image optional
- Business information optional
- Address information optional
- Review anonymization ready

## 📋 Repository Interface Compliance

All SQL queries are designed to support the methods defined in `internal/repository/interfaces.go`:

| Interface | Implementation Status | Key Features |
|-----------|----------------------|--------------|
| `UserRepository` | ✅ Complete | CRUD + analytics |
| `CategoryRepository` | ✅ Complete | Full management |
| `ProductRepository` | ✅ Complete | Advanced search |
| `QuotationRepository` | ✅ Complete | With comments |
| `OrderRepository` | ✅ Complete | Lifecycle tracking |
| `ReviewRepository` | ✅ Complete | Rating aggregation |
| `RequirementRepository` | ✅ Complete | Search enabled |

## 🚀 Next Steps

1. **Implement Repository Layer** - Use the provided PostgreSQL implementation as a template
2. **Add Caching Layer** - Redis integration for frequently accessed data
3. **Set Up Monitoring** - Database performance monitoring
4. **Create API Layer** - REST API using the repository interfaces
5. **Add Real-time Features** - WebSocket support for quotation comments
6. **Implement Search Engine** - Elasticsearch for advanced product search
7. **Add Image Processing** - Image upload and processing for products/profiles

## 📚 Additional Resources

- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Database Design Best Practices](docs/database-design.md)
- [Query Optimization Guide](docs/query-optimization.md)
- [API Implementation Guide](docs/api-implementation.md)

---

**Ready to build your e-commerce platform?** Start with `make dev` and begin implementing your business logic using the comprehensive database layer provided!