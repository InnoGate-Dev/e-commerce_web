-- Add session_status column to users table
ALTER TABLE users
ADD COLUMN session_status TEXT DEFAULT 'inactive' NOT NULL;

-- Create index for faster lookups by session_status
CREATE INDEX idx_users_session_status ON users(session_status);

-- Update all existing users to have 'inactive' session status
UPDATE users SET session_status = 'inactive';
