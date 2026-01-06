-- Migration: Add stock quantity to products
-- Created: 2026-01-06

ALTER TABLE products ADD COLUMN stock_quantity INTEGER NOT NULL DEFAULT 0;
