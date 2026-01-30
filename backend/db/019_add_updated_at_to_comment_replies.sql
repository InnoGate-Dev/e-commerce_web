-- Add updated_at column to quotation_comment_replies table
ALTER TABLE quotation_comment_replies 
ADD COLUMN updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW();

-- Add updated_at column to requirement_comment_replies table
ALTER TABLE requirement_comment_replies 
ADD COLUMN updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW();
