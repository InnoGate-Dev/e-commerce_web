-- Migration: Add product_models table
-- This table stores different models/variants of a product (e.g., different colors, sizes, configurations)
-- Each product can have multiple models with their own pricing and images

CREATE TABLE IF NOT EXISTS product_models (
    model_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    model_description TEXT,
    model_retail_price DECIMAL(10, 2),
    model_whole_sale DECIMAL(10, 2),
    images TEXT[],
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraints
    CONSTRAINT model_retail_price_positive CHECK (model_retail_price IS NULL OR model_retail_price >= 0),
    CONSTRAINT model_wholesale_price_positive CHECK (model_whole_sale IS NULL OR model_whole_sale >= 0)
);

-- Create index for faster product_id lookups
CREATE INDEX IF NOT EXISTS idx_product_models_product_id ON product_models(product_id);

-- Create index for created_at for ordering
CREATE INDEX IF NOT EXISTS idx_product_models_created_at ON product_models(created_at);

COMMENT ON TABLE product_models IS 'Stores different models/variants of products';
COMMENT ON COLUMN product_models.model_id IS 'Unique identifier for the product model';
COMMENT ON COLUMN product_models.product_id IS 'Reference to the parent product';
COMMENT ON COLUMN product_models.model_description IS 'Description of this model variant (e.g., "Red, Size L")';
COMMENT ON COLUMN product_models.model_retail_price IS 'Optional retail price override for this model';
COMMENT ON COLUMN product_models.model_whole_sale IS 'Optional wholesale price override for this model';
COMMENT ON COLUMN product_models.images IS 'Array of image URLs specific to this model';
