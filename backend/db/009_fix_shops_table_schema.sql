-- Migration: 009_fix_shops_table_schema
-- Created: 2025-12-22
-- Purpose: Fix shops table schema to match the expected structure

-- Drop the incorrect is_active index if it exists (from migration 008)
DROP INDEX IF EXISTS idx_shops_is_active;

-- Ensure shops table has the correct columns
DO $$
BEGIN
    -- If status column exists but is_active doesn't, we're using the old schema
    IF EXISTS (SELECT 1 FROM information_schema.columns 
               WHERE table_name = 'shops' AND column_name = 'status')
       AND NOT EXISTS (SELECT 1 FROM information_schema.columns 
                      WHERE table_name = 'shops' AND column_name = 'is_active') THEN
        
        -- Create index on status column instead
        IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_shops_status') THEN
            CREATE INDEX idx_shops_status ON shops(status);
        END IF;
        
        RAISE NOTICE 'Shops table uses status column (old schema) - index created';
    ELSE
        RAISE NOTICE 'Shops table schema is correct';
    END IF;
END $$;

-- Verification
SELECT 
    'Shops table schema' as status,
    EXISTS(SELECT 1 FROM information_schema.columns WHERE table_name = 'shops' AND column_name = 'status') as has_status_column,
    EXISTS(SELECT 1 FROM information_schema.columns WHERE table_name = 'shops' AND column_name = 'is_active') as has_is_active_column,
    EXISTS(SELECT 1 FROM pg_indexes WHERE tablename = 'shops' AND indexname = 'idx_shops_status') as has_status_index;
