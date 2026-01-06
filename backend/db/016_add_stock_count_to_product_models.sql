-- Add stock_quantity column to product_models table
ALTER TABLE product_models
ADD COLUMN stock_quantity INTEGER DEFAULT 0;
