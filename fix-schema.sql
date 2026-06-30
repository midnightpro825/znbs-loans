-- Add logs table if not exists
CREATE TABLE IF NOT EXISTS logs (
    id TEXT PRIMARY KEY,
    user_name TEXT NOT NULL,
    action TEXT NOT NULL,
    details TEXT,
    ip_address TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Ensure users table has correct status
ALTER TABLE users ADD COLUMN status TEXT DEFAULT 'active';
