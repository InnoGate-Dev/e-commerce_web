#!/bin/bash

# Database Migration Runner
# Run this script to apply the schema updates

echo "Running database migration 004_add_shops_and_update_schema.sql..."

# Default database connection parameters
# Override with environment variables if needed
DB_HOST="${DB_HOST:-localhost}"
DB_PORT="${DB_PORT:-5432}"
DB_NAME="${DB_NAME:-ecommerce}"
DB_USER="${DB_USER:-postgres}"

# Run the migration
PGPASSWORD="${DB_PASSWORD}" psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -f db/004_add_shops_and_update_schema.sql

if [ $? -eq 0 ]; then
    echo "✅ Migration completed successfully!"
else
    echo "❌ Migration failed. Please check the error messages above."
    exit 1
fi
