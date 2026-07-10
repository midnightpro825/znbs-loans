// ============================================================
// ZNBS DATABASE HELPERS - COMPLETE
// ============================================================

const { v4: uuidv4 } = require('uuid');
const { getDatabase } = require('./init-database');

let dbInstance = null;

async function getDB() {
    if (!dbInstance) {
        dbInstance = await getDatabase();
    }
    return dbInstance;
}

// ===== USER FUNCTIONS =====
async function createUser(userData) {
    const db = await getDB();
    const id = uuidv4();
    const query = `
        INSERT INTO users (id, name, phone, email, pin, balance, status)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    return new Promise((resolve, reject) => {
        db.run(query, [id, userData.name, userData.phone, userData.email || '', userData.pin, userData.balance || 0, 'active'], function(err) {
            if (err) reject(err);
            else resolve({ id, ...userData });
        });
    });
}

async function getUserByPhone(phone) {
    const db = await getDB();
    return new Promise((resolve, reject) => {
        db.get('SELECT * FROM users WHERE phone = ?', [phone], (err, row) => {
            if (err) reject(err);
            else resolve(row);
        });
    });
}

async function getUserById(id) {
    const db = await getDB();
    return new Promise((resolve, reject) => {
        db.get('SELECT * FROM users WHERE id = ?', [id], (err, row) => {
            if (err) reject(err);
            else resolve(row);
        });
    });
}

async function updateUserBalance(userId, amount) {
    const db = await getDB();
    return new Promise((resolve, reject) => {
        db.run('UPDATE users SET balance = balance + ? WHERE id = ?', [amount, userId], function(err) {
            if (err) reject(err);
            else resolve(this.changes);
        });
    });
}

async function getAllUsers() {
    const db = await getDB();
    return new Promise((resolve, reject) => {
        db.all('SELECT * FROM users ORDER BY created_at DESC', (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
}

async function updateUserStatus(userId, status) {
    const db = await getDB();
    return new Promise((resolve, reject) => {
        db.run('UPDATE users SET status = ? WHERE id = ?', [status, userId], function(err) {
            if (err) reject(err);
            else resolve(this.changes);
        });
    });
}

// ===== ACCOUNT FUNCTIONS =====
async function createAccount(userId, accountType, balance = 0) {
    const db = await getDB();
    const id = uuidv4();
    const accountNumber = `ZNBS-${Math.floor(Math.random() * 9000 + 1000)}-${Math.floor(Math.random() * 9000 + 1000)}`;
    const query = `
        INSERT INTO accounts (id, user_id, account_number, account_type, balance, status)
        VALUES (?, ?, ?, ?, ?, ?)
    `;
    return new Promise((resolve, reject) => {
        db.run(query, [id, userId, accountNumber, accountType, balance, 'active'], function(err) {
            if (err) reject(err);
            else resolve({ id, userId, accountNumber, accountType, balance, status: 'active' });
        });
    });
}

async function getAccountsByUser(userId) {
    const db = await getDB();
    return new Promise((resolve, reject) => {
        db.all('SELECT * FROM accounts WHERE user_id = ?', [userId], (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
}

// ===== TRANSACTION FUNCTIONS =====
async function createTransaction(txData) {
    const db = await getDB();
    const id = uuidv4();
    const query = `
        INSERT INTO transactions (id, user_id, account_id, type, amount, description, category, status, reference)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    return new Promise((resolve, reject) => {
        db.run(query, [
            id,
            txData.userId,
            txData.accountId,
            txData.type,
            txData.amount,
            txData.description || '',
            txData.category || '',
            txData.status || 'completed',
            txData.reference || `REF-${Date.now()}`
        ], function(err) {
            if (err) reject(err);
            else resolve({ id, ...txData });
        });
    });
}

async function getTransactionsByUser(userId, limit = 50, offset = 0) {
    const db = await getDB();
    return new Promise((resolve, reject) => {
        db.all(
            'SELECT * FROM transactions WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?',
            [userId, limit, offset],
            (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            }
        );
    });
}

async function getAllTransactions(limit = 100) {
    const db = await getDB();
    return new Promise((resolve, reject) => {
        db.all('SELECT * FROM transactions ORDER BY created_at DESC LIMIT ?', [limit], (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
}

// ===== LOAN FUNCTIONS =====
async function createLoan(loanData) {
    const db = await getDB();
    const id = uuidv4();
    const query = `
        INSERT INTO loans (id, user_id, user_name, type, amount, purpose, status, interest_rate, term_months, monthly_payment, total_payable, balance)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    return new Promise((resolve, reject) => {
        db.run(query, [
            id,
            loanData.userId,
            loanData.userName,
            loanData.type,
            loanData.amount,
            loanData.purpose || '',
            loanData.status || 'pending',
            loanData.interestRate || 0,
            loanData.termMonths || 12,
            loanData.monthlyPayment || 0,
            loanData.totalPayable || 0,
            loanData.balance || loanData.amount
        ], function(err) {
            if (err) reject(err);
            else resolve({ id, ...loanData });
        });
    });
}

async function getLoansByUser(userId) {
    const db = await getDB();
    return new Promise((resolve, reject) => {
        db.all('SELECT * FROM loans WHERE user_id = ? ORDER BY applied_at DESC', [userId], (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
}

async function getAllLoans() {
    const db = await getDB();
    return new Promise((resolve, reject) => {
        db.all('SELECT * FROM loans ORDER BY applied_at DESC', (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
}

async function updateLoanStatus(loanId, status) {
    const db = await getDB();
    return new Promise((resolve, reject) => {
        db.run('UPDATE loans SET status = ? WHERE id = ?', [status, loanId], function(err) {
            if (err) reject(err);
            else resolve(this.changes);
        });
    });
}

// ===== NOTIFICATION FUNCTIONS =====
async function createNotification(notifData) {
    const db = await getDB();
    const id = uuidv4();
    const query = `
        INSERT INTO notifications (id, user_id, title, description, is_read)
        VALUES (?, ?, ?, ?, ?)
    `;
    return new Promise((resolve, reject) => {
        db.run(query, [id, notifData.userId, notifData.title, notifData.description || '', 0], function(err) {
            if (err) reject(err);
            else resolve({ id, ...notifData });
        });
    });
}

async function getNotificationsByUser(userId) {
    const db = await getDB();
    return new Promise((resolve, reject) => {
        db.all('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 20', [userId], (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
}

// ===== LOG FUNCTIONS =====
async function createLog(logData) {
    const db = await getDB();
    const id = uuidv4();
    const query = `
        INSERT INTO logs (id, user_name, action, details, ip_address)
        VALUES (?, ?, ?, ?, ?)
    `;
    return new Promise((resolve, reject) => {
        db.run(query, [id, logData.userName, logData.action, logData.details || '', logData.ipAddress || ''], function(err) {
            if (err) reject(err);
            else resolve(id);
        });
    });
}

async function getLogs(limit = 100) {
    const db = await getDB();
    return new Promise((resolve, reject) => {
        db.all('SELECT * FROM logs ORDER BY created_at DESC LIMIT ?', [limit], (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
}

async function clearLogs() {
    const db = await getDB();
    return new Promise((resolve, reject) => {
        db.run('DELETE FROM logs', function(err) {
            if (err) reject(err);
            else resolve(this.changes);
        });
    });
}

module.exports = {
    getDB,
    createUser,
    getUserByPhone,
    getUserById,
    updateUserBalance,
    updateUserStatus,
    getAllUsers,
    createAccount,
    getAccountsByUser,
    createTransaction,
    getTransactionsByUser,
    getAllTransactions,
    createLoan,
    getLoansByUser,
    getAllLoans,
    updateLoanStatus,
    createNotification,
    getNotificationsByUser,
    createLog,
    getLogs,
    clearLogs
};

