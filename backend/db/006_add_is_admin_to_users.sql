-- Migration 006: Add is_admin column to users table
-- This allows users to be marked as administrators for the e-commerce platform

ALTER TABLE users ADD COLUMN is_admin BOOLEAN NOT NULL DEFAULT false;

-- Add a comment to document the column
COMMENT ON COLUMN users.is_admin IS 'Indicates whether the user has administrator privileges';
