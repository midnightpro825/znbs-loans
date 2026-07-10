const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = 'znbs-super-secret-key-2026';

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('.'));

// Simple in-memory storage (for Hostinger compatibility)
let users = [
    { id: '1', name: 'John Doe', phone: '+260971234567', email: 'john@example.com', pin: '1234', balance: 12450, status: 'active' },
    { id: '2', name: 'Jane Smith', phone: '+260955678901', email: 'jane@example.com', pin: '4321', balance: 8750, status: 'active' }
];

// Login endpoint
app.post('/api/auth/login', (req, res) => {
    const { phone, pin } = req.body;
    const user = users.find(u => u.phone === phone);
    
    if (!user || user.pin !== pin) {
        return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    
    const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '24h' });
    res.json({
        success: true,
        data: {
            token,
            user: { id: user.id, name: user.name, phone: user.phone, balance: user.balance }
        }
    });
});

// Get users
app.get('/api/users', (req, res) => {
    res.json({ success: true, data: users });
});

// Frontend routes
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));
app.get('/login', (req, res) => res.sendFile(path.join(__dirname, 'login.html')));
app.get('/dashboard', (req, res) => res.sendFile(path.join(__dirname, 'dashboard.html')));
app.get('/admin-login', (req, res) => res.sendFile(path.join(__dirname, 'admin-login.html')));
app.get('/admin-panel', (req, res) => res.sendFile(path.join(__dirname, 'admin-panel.html')));

// Start server
app.listen(PORT, () => {
    console.log(`🚀 ZNBS Server running on port ${PORT}`);
});
