# E-commerce Backend Makefile
# Provides common tasks for database management and development

# Default variables
DB_HOST ?= localhost
DB_PORT ?= 5433
DB_USER ?= dbuser
DB_PASSWORD ?= password
DB_NAME ?= ecom-manager
DB_SSL_MODE ?= disable

# Build database connection string
DB_URL = "postgresql://$(DB_USER):$(DB_PASSWORD)@$(DB_HOST):$(DB_PORT)/$(DB_NAME)?sslmode=$(DB_SSL_MODE)"

# Go related variables
GOBASE = $(shell pwd)
GOPATH = $(GOBASE)/vendor:$(GOBASE)
GOBIN = $(GOBASE)/bin
GOFILES = $(wildcard *.go)

# Build variables
BINARY_NAME = ecommerce-backend
BUILD_DIR = build

.PHONY: help db-create db-drop db-migrate db-seed db-reset db-status db-connect clean build test run

help: ## Show this help message
	@echo "Available commands:"
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'

# Database commands
db-create: ## Create database
	@echo "Creating database $(DB_NAME)..."
	@createdb -h $(DB_HOST) -p $(DB_PORT) -U $(DB_USER) $(DB_NAME) || echo "Database may already exist"

db-drop: ## Drop database
	@echo "Dropping database $(DB_NAME)..."
	@dropdb -h $(DB_HOST) -p $(DB_PORT) -U $(DB_USER) $(DB_NAME)

db-migrate: ## Run database migrations
	@echo "Running database migrations..."
	@psql $(DB_URL) -f db/001_initial.sql
	#@psql $(DB_URL) -f db/002_add_profile_image.sql
	@psql $(DB_URL) -f db/003_fix_sessions_table.sql
	@psql $(DB_URL) -f db/008_apply_all_pending_migrations.sql
	@psql $(DB_URL) -f db/009_fix_shops_table_schema.sql
	@psql $(DB_URL) -f db/010_restructure_categories.sql
	@psql $(DB_URL) -f db/011_add_product_models_table.sql
	@psql $(DB_URL) -f db/012_add_product_model_name.sql
	@psql $(DB_URL) -f db/013_add_requirement_comments.sql
	@psql $(DB_URL) -f db/014_add_comment_replies.sql
	@psql $(DB_URL) -f db/014_remove_requirement_location.sql
	@psql $(DB_URL) -f db/015_add_stock_count_to_products.sql
	@psql $(DB_URL) -f db/016_add_stock_count_to_product_models.sql
	@psql $(DB_URL) -f db/017_fix_missing_price_columns.sql
	@psql $(DB_URL) -f db/018_add_review_replies.sql
	@psql $(DB_URL) -f db/019_add_updated_at_to_comment_replies.sql
	@psql $(DB_URL) -f db/020_add_password_reset_tokens.sql
	@echo "Migrations completed"

db-seed: ## Seed database with sample data
	@echo "Seeding database with sample data..."
	@psql $(DB_URL) -f db/seed.sql
	@echo "Database seeded successfully"

db-reset: db-drop db-create db-migrate db-seed ## Reset database (drop, create, migrate, seed)
	@echo "Database reset completed"

db-status: ## Show database status
	@echo "Database Status:"
	@echo "Host: $(DB_HOST)"
	@echo "Port: $(DB_PORT)"
	@echo "Database: $(DB_NAME)"
	@echo "User: $(DB_USER)"
	@psql $(DB_URL) -c "SELECT version();" -c "SELECT current_database(), current_user, now();"

db-connect: ## Connect to database with psql
	@psql $(DB_URL)

db-backup: ## Create database backup
	@echo "Creating database backup..."
	@mkdir -p backups
	@pg_dump $(DB_URL) > backups/$(DB_NAME)_$(shell date +%Y%m%d_%H%M%S).sql
	@echo "Backup created in backups/ directory"

db-restore: ## Restore database from backup (specify BACKUP_FILE=filename)
	@if [ -z "$(BACKUP_FILE)" ]; then \
		echo "Please specify BACKUP_FILE=filename"; \
		exit 1; \
	fi
	@echo "Restoring database from $(BACKUP_FILE)..."
	@psql $(DB_URL) < $(BACKUP_FILE)
	@echo "Database restored"

# Development commands
install-deps: ## Install Go dependencies
	@echo "Installing Go dependencies..."
	@go mod download
	@go mod tidy

build: ## Build the application
	@echo "Building $(BINARY_NAME)..."
	@mkdir -p $(BUILD_DIR)
	@go build -o $(BUILD_DIR)/$(BINARY_NAME) ./cmd/server

build-linux: ## Build for Linux
	@echo "Building $(BINARY_NAME) for Linux..."
	@mkdir -p $(BUILD_DIR)
	@GOOS=linux GOARCH=amd64 go build -o $(BUILD_DIR)/$(BINARY_NAME)-linux ./cmd/server

run: ## Run the application
	@echo "Running $(BINARY_NAME)..."
	@go run ./cmd/server

run-dev: ## Run with development settings
	@echo "Running in development mode..."
	@export ENV=development && go run ./cmd/server

test: ## Run tests
	@echo "Running tests..."
	@go test -v ./...

test-coverage: ## Run tests with coverage
	@echo "Running tests with coverage..."
	@go test -v -coverprofile=coverage.out ./...
	@go tool cover -html=coverage.out -o coverage.html
	@echo "Coverage report generated: coverage.html"

fmt: ## Format Go code
	@echo "Formatting Go code..."
	@go fmt ./...

vet: ## Run go vet
	@echo "Running go vet..."
	@go vet ./...

lint: ## Run linter (requires golangci-lint)
	@echo "Running linter..."
	@golangci-lint run

clean: ## Clean build artifacts
	@echo "Cleaning build artifacts..."
	@rm -rf $(BUILD_DIR)
	@rm -f coverage.out coverage.html
	@go clean

# Docker commands
docker-build: ## Build Docker image
	@echo "Building Docker image..."
	@docker build -t $(BINARY_NAME) .

docker-run: ## Run application in Docker container
	@echo "Running Docker container..."
	@docker run -p 8080:8080 --env-file .env $(BINARY_NAME)

docker-compose-up: ## Start services with docker-compose
	@echo "Starting services with docker-compose..."
	@docker-compose up -d

docker-compose-down: ## Stop services with docker-compose
	@echo "Stopping services with docker-compose..."
	@docker-compose down

# Query testing commands
test-queries: ## Test database queries with sample data
	@echo "Testing database queries..."
	@psql $(DB_URL) -c "SELECT 'User Stats:' as info;" \
		-c "SELECT COUNT(*) as total_users, COUNT(CASE WHEN role = 'seller' THEN 1 END) as sellers, COUNT(CASE WHEN role = 'customer' THEN 1 END) as customers FROM users;" \
		-c "SELECT 'Product Stats:' as info;" \
		-c "SELECT COUNT(*) as total_products, AVG(price) as avg_price FROM products;" \
		-c "SELECT 'Order Stats:' as info;" \
		-c "SELECT COUNT(*) as total_orders, SUM(total_price) as total_revenue FROM orders;"

analyze-db: ## Analyze database performance
	@echo "Analyzing database performance..."
	@psql $(DB_URL) -c "SELECT schemaname, tablename, n_tup_ins, n_tup_upd, n_tup_del FROM pg_stat_user_tables ORDER BY n_tup_ins DESC;" \
		-c "SELECT query, calls, total_time, mean_time FROM pg_stat_statements ORDER BY total_time DESC LIMIT 10;" 2>/dev/null || echo "pg_stat_statements extension not available"

# Environment setup
setup-env: ## Setup development environment
	@echo "Setting up development environment..."
	@if [ ! -f .env ]; then \
		echo "DB_HOST=localhost" > .env; \
		echo "DB_PORT=5432" >> .env; \
		echo "DB_USER=postgres" >> .env; \
		echo "DB_PASSWORD=postgres" >> .env; \
		echo "DB_NAME=ecommerce" >> .env; \
		echo "DB_SSL_MODE=disable" >> .env; \
		echo "PORT=8080" >> .env; \
		echo "JWT_SECRET=your-secret-key" >> .env; \
		echo ".env file created with default values"; \
	else \
		echo ".env file already exists"; \
	fi

# Migration helpers
migration-new: ## Create new migration file (specify NAME=migration_name)
	@if [ -z "$(NAME)" ]; then \
		echo "Please specify NAME=migration_name"; \
		exit 1; \
	fi
	@timestamp=$$(date +%Y%m%d_%H%M%S); \
	filename="db/$${timestamp}_$(NAME).sql"; \
	echo "-- Migration: $(NAME)" > $$filename; \
	echo "-- Created: $$(date)" >> $$filename; \
	echo "" >> $$filename; \
	echo "-- Add your SQL commands here" >> $$filename; \
	echo "Migration file created: $$filename"

generate-sqlc: ## Regenerate SQL code using sqlc
	@echo "Generating SQL code with sqlc..."
	@which sqlc > /dev/null || (echo "sqlc is not installed. Install it from https://sqlc.dev" && exit 1)
	@sqlc generate
	@echo "SQL code generation completed"

# Monitoring and logs
logs: ## View application logs (requires systemd or docker)
	@echo "Viewing logs..."
	@journalctl -u $(BINARY_NAME) -f || docker logs -f $(BINARY_NAME) || echo "No logs available"

monitor-db: ## Monitor database activity
	@echo "Monitoring database activity (press Ctrl+C to stop)..."
	@psql $(DB_URL) -c "SELECT pid, usename, application_name, client_addr, state, query_start, query FROM pg_stat_activity WHERE state = 'active';"

# Production helpers
deploy-check: build test ## Check if ready for deployment
	@echo "Deployment check completed"

security-check: ## Run security checks
	@echo "Running security checks..."
	@go list -json -m all | nancy sleuth || echo "Nancy not installed, skipping security check"

# Quick development workflow
dev: db-reset run ## Quick development setup: reset DB and run server

# CI/CD helpers
ci: install-deps fmt vet lint test build ## CI pipeline commands

# Default target
all: help
