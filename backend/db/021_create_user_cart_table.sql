-- Migration 021: Create user_cart table
-- The cart repository uses 'user_cart' but only a 'cart' table was previously created.
-- This migration creates the properly-named table.

CREATE TABLE IF NOT EXISTS user_cart (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, product_id)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_user_cart_user_id ON user_cart(user_id);
CREATE INDEX IF NOT EXISTS idx_user_cart_product_id ON user_cart(product_id);

-- Comment
COMMENT ON TABLE user_cart IS 'Stores items in users shopping carts';

DO $$
BEGIN
    RAISE NOTICE 'Migration 021: user_cart table created successfully';
END $$;
