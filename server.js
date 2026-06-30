// ============================================================
// ZNBS COMPLETE SERVER - FIXED
// ============================================================

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');

const {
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
} = require('./db-helpers');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = 'znbs-super-secret-key-2026';

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('.'));

// ============================================================
// AUTH MIDDLEWARE
// ============================================================
async function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) {
        return res.status(401).json({ success: false, message: 'Access token required' });
    }
    
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch (err) {
        return res.status(403).json({ success: false, message: 'Invalid or expired token' });
    }
}

// ============================================================
// LOG ALL ACTIVITIES
// ============================================================
async function logActivity(userName, action, details, ip) {
    try {
        await createLog({
            userName: userName || 'Unknown',
            action: action,
            details: details || '',
            ipAddress: ip || 'unknown'
        });
    } catch (error) {
        console.error('Log error:', error);
    }
}

// ============================================================
// API ROUTES
// ============================================================

// ---- AUTH ----
app.post('/api/auth/login', async (req, res) => {
    try {
        const { phone, pin } = req.body;
        const clientIP = req.ip || req.connection.remoteAddress || 'unknown';
        
        console.log(`📱 Login attempt: ${phone} from ${clientIP}`);
        
        if (!phone || !pin) {
            await logActivity(phone || 'Unknown', 'Login Failed', 'Missing phone or PIN', clientIP);
            return res.status(400).json({ success: false, message: 'Phone and PIN required' });
        }
        
        // Check if user exists
        let user = await getUserByPhone(phone);
        
        // Auto-register if user doesn't exist
        if (!user) {
            user = await createUser({
                name: 'ZNBS User',
                phone: phone,
                email: '',
                pin: pin,
                balance: 1000.00
            });
            await createAccount(user.id, 'savings', 1000.00);
            await logActivity(user.name, 'Auto-Register', `New user registered: ${phone}`, clientIP);
            console.log(`✅ Auto-registered: ${phone}`);
        }
        
        // Check user status - FIX: Don't block active users
        if (user.status === 'suspended' || user.status === 'inactive') {
            await logActivity(user.name, 'Login Failed', `Account ${user.status} for ${phone}`, clientIP);
            return res.status(403).json({ success: false, message: `Account is ${user.status}` });
        }
        
        // Check PIN - FIX: Simple comparison
        if (user.pin !== pin) {
            await logActivity(user.name, 'Login Failed', `Invalid PIN for ${phone}`, clientIP);
            return res.status(401).json({ success: false, message: 'Invalid PIN' });
        }
        
        // Generate token
        const token = jwt.sign(
            { id: user.id, phone: user.phone, name: user.name },
            JWT_SECRET,
            { expiresIn: '24h' }
        );
        
        // LOG SUCCESSFUL LOGIN
        await logActivity(user.name, 'Login Success', `User ${user.name} (${phone}) logged in successfully`, clientIP);
        console.log(`✅ Login success: ${user.name} (${phone})`);
        
        res.json({
            success: true,
            message: 'Login successful',
            data: {
                token: token,
                user: {
                    id: user.id,
                    name: user.name,
                    phone: user.phone,
                    email: user.email,
                    balance: user.balance,
                    status: user.status
                }
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        await logActivity('Unknown', 'Login Error', error.message, req.ip);
        res.status(500).json({ success: false, message: 'Server error. Please try again.' });
    }
});

app.post('/api/auth/register', async (req, res) => {
    try {
        const { name, phone, email, pin } = req.body;
        
        if (!name || !phone || !pin) {
            return res.status(400).json({ success: false, message: 'Name, phone, and PIN required' });
        }
        
        const existing = await getUserByPhone(phone);
        if (existing) {
            await logActivity(name, 'Register Failed', `Phone ${phone} already registered`, req.ip);
            return res.status(400).json({ success: false, message: 'Phone number already registered' });
        }
        
        const user = await createUser({ name, phone, email, pin, balance: 1000.00 });
        await createAccount(user.id, 'savings', 1000.00);
        
        await logActivity(user.name, 'Register Success', `New user registered: ${phone}`, req.ip);
        
        res.json({
            success: true,
            message: 'Registration successful',
            data: { user: { id: user.id, name: user.name, phone: user.phone } }
        });
    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

app.get('/api/auth/verify', authenticateToken, async (req, res) => {
    try {
        const user = await getUserById(req.user.id);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        res.json({
            success: true,
            data: {
                user: {
                    id: user.id,
                    name: user.name,
                    phone: user.phone,
                    email: user.email,
                    balance: user.balance,
                    status: user.status
                }
            }
        });
    } catch (error) {
        console.error('Verify error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// ---- USERS ----
app.get('/api/users', authenticateToken, async (req, res) => {
    try {
        const users = await getAllUsers();
        res.json({ success: true, data: users });
    } catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

app.get('/api/users/:id', authenticateToken, async (req, res) => {
    try {
        const user = await getUserById(req.params.id);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        res.json({ success: true, data: user });
    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

app.put('/api/users/:id', authenticateToken, async (req, res) => {
    try {
        const { name, phone, email, pin, balance, status } = req.body;
        const db = await getDB();
        
        await new Promise((resolve, reject) => {
            db.run(
                'UPDATE users SET name = ?, phone = ?, email = ?, pin = ?, balance = ?, status = ? WHERE id = ?',
                [name, phone, email, pin, balance, status, req.params.id],
                function(err) {
                    if (err) reject(err);
                    else resolve(this.changes);
                }
            );
        });
        
        await logActivity(name, 'User Updated', `User ${name} updated by admin`, req.ip);
        
        res.json({ success: true, message: 'User updated' });
    } catch (error) {
        console.error('Update user error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

app.delete('/api/users/:id', authenticateToken, async (req, res) => {
    try {
        const db = await getDB();
        const user = await getUserById(req.params.id);
        
        await new Promise((resolve, reject) => {
            db.run('DELETE FROM users WHERE id = ?', [req.params.id], function(err) {
                if (err) reject(err);
                else resolve(this.changes);
            });
        });
        
        await logActivity(user ? user.name : 'Unknown', 'User Deleted', `User ${user ? user.name : req.params.id} deleted`, req.ip);
        
        res.json({ success: true, message: 'User deleted' });
    } catch (error) {
        console.error('Delete user error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// ---- ACCOUNTS ----
app.get('/api/accounts', authenticateToken, async (req, res) => {
    try {
        const accounts = await getAccountsByUser(req.user.id);
        res.json({ success: true, data: accounts });
    } catch (error) {
        console.error('Get accounts error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// ---- TRANSACTIONS ----
app.get('/api/transactions', authenticateToken, async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 50;
        const offset = parseInt(req.query.offset) || 0;
        const transactions = await getTransactionsByUser(req.user.id, limit, offset);
        res.json({ success: true, data: transactions });
    } catch (error) {
        console.error('Get transactions error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

app.post('/api/transactions', authenticateToken, async (req, res) => {
    try {
        const { userId, accountId, type, amount, description, category } = req.body;
        
        if (!type || !amount || !accountId) {
            return res.status(400).json({ success: false, message: 'Missing required fields' });
        }
        
        const user = await getUserById(userId || req.user.id);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        
        if (type === 'debit' || type === 'withdrawal') {
            if (user.balance < amount) {
                return res.status(400).json({ success: false, message: 'Insufficient balance' });
            }
            await updateUserBalance(userId || req.user.id, -amount);
        } else if (type === 'credit' || type === 'deposit') {
            await updateUserBalance(userId || req.user.id, amount);
        } else {
            return res.status(400).json({ success: false, message: 'Invalid transaction type' });
        }
        
        const transaction = await createTransaction({
            userId: userId || req.user.id,
            accountId: accountId,
            type: type === 'withdrawal' ? 'debit' : type === 'deposit' ? 'credit' : type,
            amount: amount,
            description: description || '',
            category: category || '',
            status: 'completed'
        });
        
        await logActivity(user.name, 'Transaction', `${type === 'credit' ? 'Credit' : 'Debit'} of K ${amount} for ${user.name}`, req.ip);
        
        await createNotification({
            userId: userId || req.user.id,
            title: `💳 ${type === 'credit' ? 'Deposit' : 'Withdrawal'}`,
            description: `${type === 'credit' ? '+' : '-'} K ${amount.toFixed(2)} - ${description || 'Transaction'}`
        });
        
        res.json({ success: true, data: transaction });
    } catch (error) {
        console.error('Transaction error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// ---- LOANS ----
app.get('/api/loans', authenticateToken, async (req, res) => {
    try {
        const loans = await getLoansByUser(req.user.id);
        res.json({ success: true, data: loans });
    } catch (error) {
        console.error('Get loans error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

app.post('/api/loans', authenticateToken, async (req, res) => {
    try {
        const { type, amount, purpose } = req.body;
        
        if (!type || !amount) {
            return res.status(400).json({ success: false, message: 'Loan type and amount required' });
        }
        
        const user = await getUserById(req.user.id);
        
        const loan = await createLoan({
            userId: req.user.id,
            userName: user.name,
            type: type,
            amount: amount,
            purpose: purpose || '',
            status: 'pending',
            interestRate: getInterestRate(type),
            termMonths: getTermMonths(type),
            balance: amount
        });
        
        await logActivity(user.name, 'Loan Application', `Applied for ${type} loan of K ${amount}`, req.ip);
        
        await createNotification({
            userId: req.user.id,
            title: '📝 Loan Application',
            description: `Your ${type} loan application has been submitted`
        });
        
        res.json({ success: true, data: loan });
    } catch (error) {
        console.error('Loan application error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

app.put('/api/loans/:id', authenticateToken, async (req, res) => {
    try {
        const { status } = req.body;
        await updateLoanStatus(req.params.id, status);
        
        const user = await getUserById(req.user.id);
        
        await logActivity(user.name, 'Loan Update', `Loan ${req.params.id} status updated to ${status}`, req.ip);
        
        res.json({ success: true, message: 'Loan updated' });
    } catch (error) {
        console.error('Update loan error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// ---- NOTIFICATIONS ----
app.get('/api/notifications', authenticateToken, async (req, res) => {
    try {
        const notifications = await getNotificationsByUser(req.user.id);
        res.json({ success: true, data: notifications });
    } catch (error) {
        console.error('Get notifications error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// ---- LOGS ----
app.get('/api/logs', authenticateToken, async (req, res) => {
    try {
        const logs = await getLogs(100);
        res.json({ success: true, data: logs });
    } catch (error) {
        console.error('Get logs error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

app.post('/api/logs', async (req, res) => {
    try {
        const { userName, action, details, ipAddress } = req.body;
        await createLog({
            userName: userName || 'Unknown',
            action: action || 'Unknown Action',
            details: details || '',
            ipAddress: ipAddress || req.ip
        });
        res.json({ success: true, message: 'Log created' });
    } catch (error) {
        console.error('Create log error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

app.delete('/api/logs', authenticateToken, async (req, res) => {
    try {
        await clearLogs();
        res.json({ success: true, message: 'Logs cleared' });
    } catch (error) {
        console.error('Clear logs error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// ---- HELPERS ----
function getInterestRate(type) {
    const rates = {
        'mortgage': 8.5,
        'personal': 12.0,
        'business': 10.0,
        'education': 6.0,
        'savings': 5.0,
        'salary-advance': 0.0,
        'building-materials': 10.0,
        'friendly': 7.0
    };
    return rates[type] || 10.0;
}

function getTermMonths(type) {
    const terms = {
        'mortgage': 360,
        'personal': 60,
        'business': 120,
        'education': 180,
        'savings': 36,
        'salary-advance': 1,
        'building-materials': 12,
        'friendly': 24
    };
    return terms[type] || 12;
}

// ============================================================
// FRONTEND ROUTES
// ============================================================
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'login.html'));
});

app.get('/dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'dashboard.html'));
});

app.get('/admin-panel', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin-panel.html'));
});

app.get('/admin-login', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin-login.html'));
});

app.get('/loan-application', (req, res) => {
    res.sendFile(path.join(__dirname, 'loan-application.html'));
});

// ============================================================
// START SERVER
// ============================================================
app.listen(PORT, () => {
    console.log('\n========================================');
    console.log('🚀 ZNBS Server with Database & Logging!');
    console.log('========================================');
    console.log(`📍 http://localhost:${PORT}`);
    console.log('📱 WhatsApp: +260765921176');
    console.log('🗄️ Database: SQLite (znbs.db)');
    console.log('📝 All login attempts are logged!');
    console.log('🔐 Admin: admin / ZNBS@2026#Secure!');
    console.log('========================================\n');
});

