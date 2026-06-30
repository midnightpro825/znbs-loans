// init-db.js - Run this on Render to initialize database
const { getDatabase } = require('./init-database');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');

async function initDB() {
    console.log('🗄️ Initializing database...');
    try {
        const db = await getDatabase();
        
        // Check if users exist
        const users = await new Promise((resolve, reject) => {
            db.all('SELECT COUNT(*) as count FROM users', (err, rows) => {
                if (err) reject(err);
                else resolve(rows[0].count);
            });
        });
        
        if (users === 0) {
            // Seed default data
            await new Promise((resolve, reject) => {
                db.exec(`
                    -- Insert admin user
                    INSERT OR IGNORE INTO users (id, name, phone, email, pin, balance, status) VALUES
                        ('admin_001', 'Admin', '+260971234567', 'admin@znbs.co.zm', 'ZNBS@2026#Secure!', 0, 'active');
                    
                    -- Insert test users
                    INSERT OR IGNORE INTO users (id, name, phone, email, pin, balance, status) VALUES
                        ('usr_001', 'John Doe', '+260971234567', 'john@example.com', '1234', 12450.00, 'active'),
                        ('usr_002', 'Jane Smith', '+260955678901', 'jane@example.com', '4321', 8750.00, 'active');
                    
                    -- Insert sample accounts
                    INSERT OR IGNORE INTO accounts (id, user_id, account_number, account_type, balance) VALUES
                        ('acc_001', 'usr_001', 'ZNBS-001-4812', 'savings', 7450.00),
                        ('acc_002', 'usr_001', 'ZNBS-001-7351', 'salary', 5000.00);
                `, (err) => {
                    if (err) reject(err);
                    else resolve();
                });
            });
            console.log('✅ Database initialized with sample data');
        } else {
            console.log('✅ Database already has data');
        }
        
        db.close();
    } catch (error) {
        console.error('❌ Database initialization failed:', error);
    }
}

initDB();
