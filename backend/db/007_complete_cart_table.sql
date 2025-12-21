-- Migration 007: Complete cart table
-- Adds missing columns to the user_cart table

ALTER TABLE user_cart ADD COLUMN IF NOT EXISTS product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE;
ALTER TABLE user_cart ADD COLUMN IF NOT EXISTS quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0);
ALTER TABLE user_cart ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW();
ALTER TABLE user_cart ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW();

-- Add unique constraint
ALTER TABLE user_cart ADD CONSTRAINT user_cart_user_product_unique UNIQUE (user_id, product_id);

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_user_cart_user_id ON user_cart(user_id);
CREATE INDEX IF NOT EXISTS idx_user_cart_product_id ON user_cart(product_id);

-- Add comments
COMMENT ON TABLE user_cart IS 'Stores items in users shopping carts';
COMMENT ON COLUMN user_cart.quantity IS 'Quantity of the product in cart';
