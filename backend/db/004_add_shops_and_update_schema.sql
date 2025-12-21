-- Create shops table
CREATE TABLE IF NOT EXISTS shops (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    seller_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    shop_name VARCHAR(200) NOT NULL,
    description TEXT,
    logo TEXT,
    banner TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_shops_seller_id ON shops(seller_id);
CREATE INDEX idx_shops_status ON shops(status);

-- Create quotation_items table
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

CREATE INDEX idx_quotation_items_quotation_id ON quotation_items(quotation_id);
CREATE INDEX idx_quotation_items_product_id ON quotation_items(product_id);

-- Update products table for shop linkage and dual pricing
ALTER TABLE products ADD COLUMN IF NOT EXISTS shop_id UUID REFERENCES shops(id) ON DELETE CASCADE;
ALTER TABLE products ADD COLUMN IF NOT EXISTS retail_price DECIMAL(10,2);
ALTER TABLE products ADD COLUMN IF NOT EXISTS wholesale_price DECIMAL(10,2);

-- Drop old columns if they exist
ALTER TABLE products DROP COLUMN IF EXISTS price;
ALTER TABLE products DROP COLUMN IF EXISTS type;

CREATE INDEX IF NOT EXISTS idx_products_shop_id ON products(shop_id);

-- Update quotations table for multi-product support
ALTER TABLE quotations DROP COLUMN IF EXISTS product_id;
ALTER TABLE quotations DROP COLUMN IF EXISTS quantity;

-- Rename price to total_price if it exists
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns 
               WHERE table_name='quotations' AND column_name='price') THEN
        ALTER TABLE quotations RENAME COLUMN price TO total_price;
    END IF;
END $$;

-- Add total_price if it doesn't exist
ALTER TABLE quotations ADD COLUMN IF NOT EXISTS total_price DECIMAL(10,2);

-- Update orders table for shop and price type
ALTER TABLE orders ADD COLUMN IF NOT EXISTS shop_id UUID REFERENCES shops(id);
ALTER TABLE orders ADD COLUMN IF NOT EXISTS price_type VARCHAR(20) CHECK (price_type IN ('retail', 'wholesale'));

CREATE INDEX IF NOT EXISTS idx_orders_shop_id ON orders(shop_id);

-- Update users table (simplified - no seller mode)
ALTER TABLE users DROP COLUMN IF EXISTS role;
ALTER TABLE users DROP COLUMN IF EXISTS is_seller_mode_active;
ALTER TABLE users DROP COLUMN IF EXISTS business_name;
