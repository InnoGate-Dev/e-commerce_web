-- Migration: 017_fix_missing_price_columns
-- Created: 2026-01-28
-- Purpose: Add missing retail_price and wholesale_price to products table and other missing schema updates

-- Add missing price columns to products table
ALTER TABLE products ADD COLUMN IF NOT EXISTS retail_price DECIMAL(10,2);
ALTER TABLE products ADD COLUMN IF NOT EXISTS wholesale_price DECIMAL(10,2);

-- Update products table to drop old columns if they exist (cleanup)
ALTER TABLE products DROP COLUMN IF EXISTS price;
ALTER TABLE products DROP COLUMN IF EXISTS type;

-- Create quotation_items table if not exists (missed from 004)
CREATE TABLE IF NOT EXISTS quotation_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    quotation_id UUID NOT NULL REFERENCES quotations(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id),
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    requested_price DECIMAL(10,2),
    offered_price DECIMAL(10,2),
    price_type VARCHAR(20) NOT NULL CHECK (price_type IN ('retail', 'wholesale')),
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Indexes for quotation_items
CREATE INDEX IF NOT EXISTS idx_quotation_items_quotation_id ON quotation_items(quotation_id);
CREATE INDEX IF NOT EXISTS idx_quotation_items_product_id ON quotation_items(product_id);

-- Update quotations table for multi-product support (missed from 004)
ALTER TABLE quotations DROP COLUMN IF EXISTS product_id;
ALTER TABLE quotations DROP COLUMN IF EXISTS quantity;

-- Rename price to total_price if it exists in quotations
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns 
               WHERE table_name='quotations' AND column_name='price') THEN
        ALTER TABLE quotations RENAME COLUMN price TO total_price;
    END IF;
END $$;

ALTER TABLE quotations ADD COLUMN IF NOT EXISTS total_price DECIMAL(10,2);

-- Update orders table for shop and price type (missed from 004)
ALTER TABLE orders ADD COLUMN IF NOT EXISTS shop_id UUID REFERENCES shops(id);
ALTER TABLE orders ADD COLUMN IF NOT EXISTS price_type VARCHAR(20) CHECK (price_type IN ('retail', 'wholesale'));

CREATE INDEX IF NOT EXISTS idx_orders_shop_id ON orders(shop_id);
