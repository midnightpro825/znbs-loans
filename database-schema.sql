-- ============================================================
-- ZNBS DATABASE SCHEMA
-- ============================================================

-- USERS TABLE
CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    phone TEXT UNIQUE NOT NULL,
    email TEXT,
    pin TEXT NOT NULL,
    status TEXT DEFAULT 'active',
    balance REAL DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ACCOUNTS TABLE
CREATE TABLE IF NOT EXISTS accounts (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    account_number TEXT UNIQUE NOT NULL,
    account_type TEXT NOT NULL,
    balance REAL DEFAULT 0,
    status TEXT DEFAULT 'active',
    interest_rate REAL DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- TRANSACTIONS TABLE
CREATE TABLE IF NOT EXISTS transactions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    account_id TEXT NOT NULL,
    type TEXT NOT NULL,
    amount REAL NOT NULL,
    description TEXT,
    category TEXT,
    status TEXT DEFAULT 'completed',
    reference TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (account_id) REFERENCES accounts(id)
);

-- LOANS TABLE
CREATE TABLE IF NOT EXISTS loans (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    user_name TEXT NOT NULL,
    type TEXT NOT NULL,
    amount REAL NOT NULL,
    purpose TEXT,
    status TEXT DEFAULT 'pending',
    interest_rate REAL DEFAULT 0,
    term_months INTEGER DEFAULT 12,
    monthly_payment REAL DEFAULT 0,
    total_payable REAL DEFAULT 0,
    balance REAL DEFAULT 0,
    applied_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    approved_at DATETIME,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- NOTIFICATIONS TABLE
CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    is_read INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- LOGS TABLE
CREATE TABLE IF NOT EXISTS logs (
    id TEXT PRIMARY KEY,
    user_name TEXT NOT NULL,
    action TEXT NOT NULL,
    details TEXT,
    ip_address TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- SESSIONS TABLE
CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    token TEXT NOT NULL,
    expires_at DATETIME NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- CREATE INDEXES
CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone);
CREATE INDEX IF NOT EXISTS idx_accounts_user_id ON accounts(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_created_at ON transactions(created_at);
CREATE INDEX IF NOT EXISTS idx_loans_user_id ON loans(user_id);
CREATE INDEX IF NOT EXISTS idx_loans_status ON loans(status);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);

-- TRIGGERS
CREATE TRIGGER IF NOT EXISTS update_users_updated_at 
AFTER UPDATE ON users
BEGIN
    UPDATE users SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

-- ============================================================
-- SAMPLE DATA
-- ============================================================

-- Insert sample users
INSERT OR IGNORE INTO users (id, name, phone, email, pin, balance, status) VALUES
    ('usr_001', 'John Doe', '+260971234567', 'john@example.com', '1234', 12450.00, 'active'),
    ('usr_002', 'Jane Smith', '+260955678901', 'jane@example.com', '4321', 8750.00, 'active'),
    ('usr_003', 'Peter Mwansa', '+260968765432', 'peter@example.com', '5678', 3200.00, 'active'),
    ('usr_004', 'Sarah Banda', '+260979876543', 'sarah@example.com', '9012', 15000.00, 'active');

-- Insert sample accounts
INSERT OR IGNORE INTO accounts (id, user_id, account_number, account_type, balance, interest_rate) VALUES
    ('acc_001', 'usr_001', 'ZNBS-001-4812', 'savings', 7450.00, 4.5),
    ('acc_002', 'usr_001', 'ZNBS-001-7351', 'salary', 5000.00, 0),
    ('acc_003', 'usr_002', 'ZNBS-002-9024', 'savings', 8750.00, 4.5),
    ('acc_004', 'usr_003', 'ZNBS-003-5678', 'savings', 3200.00, 4.5),
    ('acc_005', 'usr_004', 'ZNBS-004-1234', 'savings', 15000.00, 4.5);

-- Insert sample transactions
INSERT OR IGNORE INTO transactions (id, user_id, account_id, type, amount, description, category, status, reference) VALUES
    ('txn_001', 'usr_001', 'acc_001', 'credit', 3200.00, 'Salary Deposit - February', 'income', 'completed', 'REF-2026-001'),
    ('txn_002', 'usr_001', 'acc_001', 'debit', 450.00, 'Transfer to Savings', 'transfer', 'completed', 'REF-2026-002'),
    ('txn_003', 'usr_002', 'acc_003', 'credit', 1200.00, 'Freelance Payment', 'income', 'completed', 'REF-2026-003'),
    ('txn_004', 'usr_001', 'acc_001', 'debit', 180.00, 'ZESCO Bill Payment', 'bill', 'completed', 'REF-2026-004'),
    ('txn_005', 'usr_001', 'acc_001', 'debit', 50.00, 'MTN Airtime Purchase', 'airtime', 'completed', 'REF-2026-005');

-- Insert sample loans
INSERT OR IGNORE INTO loans (id, user_id, user_name, type, amount, purpose, status, interest_rate, term_months) VALUES
    ('loan_001', 'usr_001', 'John Doe', 'mortgage', 500000.00, 'Buying a house in Lusaka', 'pending', 8.5, 360),
    ('loan_002', 'usr_002', 'Jane Smith', 'business', 200000.00, 'Expanding retail business', 'pending', 10.0, 120),
    ('loan_003', 'usr_003', 'Peter Mwansa', 'personal', 50000.00, 'Medical emergency', 'pending', 12.0, 60);

-- Insert sample notifications
INSERT OR IGNORE INTO notifications (id, user_id, title, description, is_read) VALUES
    ('notif_001', 'usr_001', '💳 New Transaction', 'K 3,200 received as Salary Deposit', 0),
    ('notif_002', 'usr_001', '✅ Loan Approved', 'Your Mortgage Loan has been approved', 0),
    ('notif_003', 'usr_002', '📊 Monthly Report', 'Your monthly statement is ready', 0);
