// ============================================================
// ZNBS DATABASE SEED
// ============================================================

const { getDatabase } = require('./init-database');
const { v4: uuidv4 } = require('uuid');

async function seedDatabase() {
    console.log('🌱 Seeding database...');
    
    try {
        const db = await getDatabase();
        
        // Check if users exist
        const users = await new Promise((resolve, reject) => {
            db.all('SELECT COUNT(*) as count FROM users', (err, rows) => {
                if (err) reject(err);
                else resolve(rows[0].count);
            });
        });
        
        if (users > 0) {
            console.log('✅ Database already has data, skipping seed');
            db.close();
            return;
        }
        
        // Insert sample data
        await new Promise((resolve, reject) => {
            db.exec(`
                -- Insert sample users
                INSERT INTO users (id, name, phone, email, pin, balance, status) VALUES
                    ('usr_001', 'John Doe', '+260971234567', 'john@example.com', '1234', 12450.00, 'active'),
                    ('usr_002', 'Jane Smith', '+260955678901', 'jane@example.com', '4321', 8750.00, 'active'),
                    ('usr_003', 'Peter Mwansa', '+260968765432', 'peter@example.com', '5678', 3200.00, 'active'),
                    ('usr_004', 'Sarah Banda', '+260979876543', 'sarah@example.com', '9012', 15000.00, 'active');
                
                -- Insert sample accounts
                INSERT INTO accounts (id, user_id, account_number, account_type, balance, interest_rate) VALUES
                    ('acc_001', 'usr_001', 'ZNBS-001-4812', 'savings', 7450.00, 4.5),
                    ('acc_002', 'usr_001', 'ZNBS-001-7351', 'salary', 5000.00, 0),
                    ('acc_003', 'usr_002', 'ZNBS-002-9024', 'savings', 8750.00, 4.5),
                    ('acc_004', 'usr_003', 'ZNBS-003-5678', 'savings', 3200.00, 4.5),
                    ('acc_005', 'usr_004', 'ZNBS-004-1234', 'savings', 15000.00, 4.5);
                
                -- Insert sample transactions
                INSERT INTO transactions (id, user_id, account_id, type, amount, description, category, status, reference) VALUES
                    ('txn_001', 'usr_001', 'acc_001', 'credit', 3200.00, 'Salary Deposit - February', 'income', 'completed', 'REF-2026-001'),
                    ('txn_002', 'usr_001', 'acc_001', 'debit', 450.00, 'Transfer to Savings', 'transfer', 'completed', 'REF-2026-002'),
                    ('txn_003', 'usr_002', 'acc_003', 'credit', 1200.00, 'Freelance Payment', 'income', 'completed', 'REF-2026-003'),
                    ('txn_004', 'usr_001', 'acc_001', 'debit', 180.00, 'ZESCO Bill Payment', 'bill', 'completed', 'REF-2026-004'),
                    ('txn_005', 'usr_001', 'acc_001', 'debit', 50.00, 'MTN Airtime Purchase', 'airtime', 'completed', 'REF-2026-005');
                
                -- Insert sample loans
                INSERT INTO loans (id, user_id, user_name, type, amount, purpose, status, interest_rate, term_months) VALUES
                    ('loan_001', 'usr_001', 'John Doe', 'mortgage', 500000.00, 'Buying a house in Lusaka', 'pending', 8.5, 360),
                    ('loan_002', 'usr_002', 'Jane Smith', 'business', 200000.00, 'Expanding retail business', 'pending', 10.0, 120),
                    ('loan_003', 'usr_003', 'Peter Mwansa', 'personal', 50000.00, 'Medical emergency', 'pending', 12.0, 60);
                
                -- Insert sample notifications
                INSERT INTO notifications (id, user_id, title, description, is_read) VALUES
                    ('notif_001', 'usr_001', '💳 New Transaction', 'K 3,200 received as Salary Deposit', 0),
                    ('notif_002', 'usr_001', '✅ Loan Approved', 'Your Mortgage Loan has been approved', 0),
                    ('notif_003', 'usr_002', '📊 Monthly Report', 'Your monthly statement is ready', 0);
            `, (err) => {
                if (err) reject(err);
                else resolve();
            });
        });
        
        console.log('✅ Database seeded successfully!');
        db.close();
        
    } catch (error) {
        console.error('❌ Seeding failed:', error);
    }
}

// Run seed
seedDatabase();
