-- Migration: 008_apply_all_pending_migrations
-- Created: 2025-12-22 20:10:52
-- Purpose: Apply all pending migrations (004-007) in sequence
-- This migration consolidates: shops schema, is_seller, is_admin, and cart table updates

-- ============================================================================
-- MIGRATION 004: Add shops and update schema
-- ============================================================================

-- Create shops table if not exists
CREATE TABLE IF NOT EXISTS shops (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    seller_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    logo VARCHAR(500),
    banner_image VARCHAR(500),
    address TEXT,
    phone VARCHAR(20),
    email VARCHAR(255),
    website VARCHAR(500),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index on seller_id if not exists
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_shops_seller_id') THEN
        CREATE INDEX idx_shops_seller_id ON shops(seller_id);
    END IF;
END $$;

-- Create index on status if not exists
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_shops_status') THEN
        CREATE INDEX idx_shops_status ON shops(status);
    END IF;
END $$;

-- Add shop_id to products table if not exists
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'products' AND column_name = 'shop_id') THEN
        ALTER TABLE products ADD COLUMN shop_id UUID REFERENCES shops(id) ON DELETE SET NULL;
    END IF;
END $$;

-- Create index on products.shop_id if not exists
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_products_shop_id') THEN
        CREATE INDEX idx_products_shop_id ON products(shop_id);
    END IF;
END $$;

-- ============================================================================
-- MIGRATION 005: Add is_seller to users
-- ============================================================================

-- Add is_seller column to users table if not exists
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'users' AND column_name = 'is_seller') THEN
        ALTER TABLE users ADD COLUMN is_seller BOOLEAN DEFAULT false NOT NULL;
    END IF;
END $$;

-- Create index on is_seller if not exists
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_users_is_seller') THEN
        CREATE INDEX idx_users_is_seller ON users(is_seller);
    END IF;
END $$;

-- ============================================================================
-- MIGRATION 006: Add is_admin to users
-- ============================================================================

-- Add is_admin column to users table if not exists
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'users' AND column_name = 'is_admin') THEN
        ALTER TABLE users ADD COLUMN is_admin BOOLEAN DEFAULT false NOT NULL;
    END IF;
END $$;

-- Create index on is_admin if not exists
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_users_is_admin') THEN
        CREATE INDEX idx_users_is_admin ON users(is_admin);
    END IF;
END $$;

-- Remove deprecated columns from users table
ALTER TABLE users DROP COLUMN IF EXISTS role;
ALTER TABLE users DROP COLUMN IF EXISTS is_seller_mode_active;
ALTER TABLE users DROP COLUMN IF EXISTS business_name;

-- ============================================================================
-- MIGRATION 007: Complete cart table
-- ============================================================================

-- Create cart table if not exists
CREATE TABLE IF NOT EXISTS cart (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, product_id)
);

-- Create indexes on cart table if not exists
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_cart_user_id') THEN
        CREATE INDEX idx_cart_user_id ON cart(user_id);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_cart_product_id') THEN
        CREATE INDEX idx_cart_product_id ON cart(product_id);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_cart_user_product') THEN
        CREATE INDEX idx_cart_user_product ON cart(user_id, product_id);
    END IF;
END $$;

-- ============================================================================
-- Verification
-- ============================================================================

-- Display migration results
DO $$
BEGIN
    RAISE NOTICE 'Migration 008 completed successfully!';
    RAISE NOTICE 'Tables updated: users (is_seller, is_admin), shops, products (shop_id), cart';
END $$;

-- Verify tables exist
SELECT 
    'Migration verification' as status,
    EXISTS(SELECT 1 FROM information_schema.tables WHERE table_name = 'shops') as shops_exists,
    EXISTS(SELECT 1 FROM information_schema.tables WHERE table_name = 'cart') as cart_exists,
    EXISTS(SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'is_seller') as is_seller_exists,
    EXISTS(SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'is_admin') as is_admin_exists,
    EXISTS(SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'shop_id') as shop_id_exists;
