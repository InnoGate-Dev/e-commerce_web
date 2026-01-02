-- Migration: Add model_name column to product_models table
-- This allows users to give meaningful names to their product variants
-- e.g., "Red XL", "Blue Medium", "Model A100", etc.

ALTER TABLE product_models 
ADD COLUMN model_name VARCHAR(255);

-- Add index for faster searches by model name
CREATE INDEX IF NOT EXISTS idx_product_models_name ON product_models(model_name);

-- Add comment for documentation
COMMENT ON COLUMN product_models.model_name IS 'Name/identifier for this product model variant (e.g., "Red XL", "Model A100")';
