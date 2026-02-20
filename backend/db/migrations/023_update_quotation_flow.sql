-- Drop existing status check constraint if it exists
ALTER TABLE quotations DROP CONSTRAINT IF EXISTS quotations_status_check;

-- Map old statuses to new statuses before adding constraint
UPDATE quotations SET status = 'negotiation' WHERE status = 'offered';
UPDATE quotations SET status = 'finalised' WHERE status = 'accepted';

-- Add the new status check constraint
ALTER TABLE quotations ADD CONSTRAINT quotations_status_check CHECK (status IN ('pending', 'approved', 'negotiation', 'finalised', 'rejected'));

-- Add final_price column to quotation_items
ALTER TABLE quotation_items ADD COLUMN IF NOT EXISTS final_price DECIMAL(10,2);
