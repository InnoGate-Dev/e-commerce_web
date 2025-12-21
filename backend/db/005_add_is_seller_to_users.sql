-- Migration 005: Add is_seller column to users table
-- This allows users to be marked as sellers for the e-commerce platform

ALTER TABLE users ADD COLUMN is_seller BOOLEAN NOT NULL DEFAULT false;

-- Add a comment to document the column
COMMENT ON COLUMN users.is_seller IS 'Indicates whether the user has seller privileges';
