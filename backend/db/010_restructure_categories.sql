-- Migration 010: Restructure Categories for Hierarchy
-- Add support for two-level category hierarchy (main categories and sub-categories)
-- Add support for default (system) vs custom (user) categories
-- Add permission controls (admin-only for default categories)

-- Step 1: Add new columns to category table
ALTER TABLE category 
ADD COLUMN parent_id UUID REFERENCES category(id) ON DELETE CASCADE,
ADD COLUMN is_default BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN created_by UUID REFERENCES users(id) ON DELETE SET NULL,
ADD COLUMN category_level VARCHAR(10) NOT NULL DEFAULT 'main' CHECK (category_level IN ('main', 'sub'));

-- Step 2: Update existing categories to be default main categories
UPDATE category 
SET 
    is_default = true,
    category_level = 'main',
    parent_id = NULL,
    created_by = NULL
WHERE id IN (SELECT id FROM category);

-- Step 3: Add constraints
-- Ensure sub-categories have a parent
ALTER TABLE category 
ADD CONSTRAINT check_sub_category_has_parent 
CHECK (
    (category_level = 'main' AND parent_id IS NULL) OR 
    (category_level = 'sub' AND parent_id IS NOT NULL)
);

-- Ensure default categories have no creator (system-managed)
ALTER TABLE category
ADD CONSTRAINT check_default_category_no_creator
CHECK (
    (is_default = true AND created_by IS NULL) OR
    (is_default = false AND created_by IS NOT NULL)
);

-- Step 4: Add indexes for performance
CREATE INDEX idx_category_parent_id ON category(parent_id);
CREATE INDEX idx_category_is_default ON category(is_default);
CREATE INDEX idx_category_created_by ON category(created_by);
CREATE INDEX idx_category_level ON category(category_level);

-- Step 5: Add composite index for common queries
CREATE INDEX idx_category_default_level ON category(is_default, category_level);
CREATE INDEX idx_category_creator_level ON category(created_by, category_level) WHERE created_by IS NOT NULL;

-- Comments for documentation
COMMENT ON COLUMN category.parent_id IS 'Reference to parent category for sub-categories, NULL for main categories';
COMMENT ON COLUMN category.is_default IS 'True for system default categories (admin-managed), false for custom user categories';
COMMENT ON COLUMN category.created_by IS 'User who created this custom category, NULL for default categories';
COMMENT ON COLUMN category.category_level IS 'Category hierarchy level: main or sub';
