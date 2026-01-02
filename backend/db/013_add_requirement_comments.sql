-- Create requirement comments table
CREATE TABLE requirement_comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    requirement_id UUID REFERENCES requirements(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    comment TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Add index for better performance
CREATE INDEX idx_requirement_comments_requirement_id ON requirement_comments(requirement_id);
