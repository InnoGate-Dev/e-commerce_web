-- Drop the existing sessions table (handle with care in production!)
DROP TABLE IF EXISTS sessions;

-- Recreate the sessions table with proper data types
CREATE TABLE sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status VARCHAR(50) NOT NULL DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add an index on user_id for better performance
CREATE INDEX idx_sessions_user_id ON sessions(user_id);

-- Create an index on status to speed up queries filtering by status
CREATE INDEX idx_sessions_status ON sessions(status);
