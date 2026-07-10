// ============================================================
// ZNBS BANKING SYSTEM - EXPRESS SERVER
// ============================================================

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const fs = require('fs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'znbs-super-secret-key-2026';

// ============================================================
// MIDDLEWARE
// ============================================================
app.use(cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('.'));

// ============================================================
// DATA STORAGE (JSON file)
// ============================================================
const DATA_FILE = 'data.json';

let data = {
    users: [
        { id: '1', name: 'John Doe', phone: '+260971234567', email: 'john@example.com', pin: '1234', balance: 12450, status: 'active' },
        { id: '2', name: 'Jane Smith', phone: '+260955678901', email: 'jane@example.com', pin: '4321', balance: 8750, status: 'active' },
        { id: '3', name: 'Peter Mwansa', phone: '+260968765432', email: 'peter@example.com', pin: '5678', balance: 3200, status: 'active' },
        { id: '4', name: 'Sarah Banda', phone: '+260979876543', email: 'sarah@example.com', pin: '9012', balance: 15000, status: 'active' }
    ],
    loans: [
        { id: '1', user_name: 'John Doe', type: 'Mortgage', amount: 500000, purpose: 'Buying a house', status: 'pending' }
    ],
    transactions: [
        { id: '1', user_name: 'John Doe', type: 'credit', amount: 3200, description: 'Salary Deposit', status: 'completed' }
    ],
    logs: []
};

if (fs.existsSync(DATA_FILE)) {
    try {
        data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    } catch (e) {}
}

function saveData() {
    try {
        fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
    } catch (e) {}
}

// ============================================================
// API ROUTES
// ============================================================

app.post('/api/auth/login', (req, res) => {
    const { phone, pin } = req.body;
    let user = data.users.find(u => u.phone === phone);
    
    if (!user) {
        user = { id: uuidv4(), name: 'ZNBS User', phone, pin, balance: 1000, status: 'active' };
        data.users.push(user);
        saveData();
    }
    
    if (user.status === 'suspended') {
        return res.status(403).json({ success: false, message: 'Account suspended' });
    }
    
    if (user.pin !== pin) {
        return res.status(401).json({ success: false, message: 'Invalid PIN' });
    }
    
    const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '24h' });
    res.json({
        success: true,
        data: {
            token,
            user: { id: user.id, name: user.name, phone: user.phone, balance: user.balance, status: user.status }
        }
    });
});

app.get('/api/users', (req, res) => {
    res.json({ success: true, data: data.users });
});

app.put('/api/users/:id', (req, res) => {
    const user = data.users.find(u => u.id === req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    Object.assign(user, req.body);
    saveData();
    res.json({ success: true, data: user });
});

app.delete('/api/users/:id', (req, res) => {
    data.users = data.users.filter(u => u.id !== req.params.id);
    saveData();
    res.json({ success: true, message: 'User deleted' });
});

app.get('/api/loans', (req, res) => {
    res.json({ success: true, data: data.loans });
});

app.post('/api/loans', (req, res) => {
    const loan = { id: uuidv4(), ...req.body, status: 'pending' };
    data.loans.push(loan);
    saveData();
    res.json({ success: true, data: loan });
});

app.put('/api/loans/:id', (req, res) => {
    const loan = data.loans.find(l => l.id === req.params.id);
    if (!loan) return res.status(404).json({ success: false, message: 'Loan not found' });
    loan.status = req.body.status || loan.status;
    saveData();
    res.json({ success: true, data: loan });
});

app.get('/api/transactions', (req, res) => {
    res.json({ success: true, data: data.transactions });
});

app.post('/api/transactions', (req, res) => {
    const tx = { id: uuidv4(), ...req.body, date: new Date().toISOString(), status: 'completed' };
    data.transactions.push(tx);
    saveData();
    res.json({ success: true, data: tx });
});

app.get('/api/logs', (req, res) => {
    res.json({ success: true, data: data.logs });
});

app.post('/api/logs', (req, res) => {
    const log = { ...req.body, created_at: new Date().toISOString() };
    data.logs.unshift(log);
    saveData();
    res.json({ success: true, message: 'Log created' });
});

// ============================================================
// FRONTEND ROUTES
// ============================================================
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));
app.get('/login', (req, res) => res.sendFile(path.join(__dirname, 'login.html')));
app.get('/dashboard', (req, res) => res.sendFile(path.join(__dirname, 'dashboard.html')));
app.get('/admin-panel', (req, res) => res.sendFile(path.join(__dirname, 'admin-panel.html')));
app.get('/admin-login', (req, res) => res.sendFile(path.join(__dirname, 'admin-login.html')));

// ============================================================
// START SERVER
// ============================================================
app.listen(PORT, () => {
    console.log(`🚀 ZNBS Banking System running on port ${PORT}`);
    console.log(`📍 http://localhost:${PORT}`);
    console.log(`🔐 Admin: admin / ZNBS@2026#Secure!`);
});

// Save data on exit
process.on('SIGINT', () => { saveData(); process.exit(); });
