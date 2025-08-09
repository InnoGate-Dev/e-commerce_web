-- Migration to add profile_image column to users table
ALTER TABLE users ADD COLUMN profile_image TEXT;

-- Add index for better performance if needed
CREATE INDEX idx_users_profile_image ON users(profile_image) WHERE profile_image IS NOT NULL;
