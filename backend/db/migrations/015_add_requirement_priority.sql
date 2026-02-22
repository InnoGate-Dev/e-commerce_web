-- Add priority column to requirements table
ALTER TABLE requirements
ADD COLUMN priority VARCHAR(20) NOT NULL DEFAULT 'medium';

-- Add check constraint for priority values
ALTER TABLE requirements
ADD CONSTRAINT check_priority_values CHECK (priority IN ('low', 'medium', 'high'));
