-- Remove location column from requirements table
ALTER TABLE requirements DROP COLUMN IF EXISTS location;
