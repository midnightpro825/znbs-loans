// ============================================================
// ZNBS DATABASE INITIALIZATION
// ============================================================

const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

const DB_PATH = path.join(__dirname, 'znbs.db');

// Initialize database
function initDatabase() {
    return new Promise((resolve, reject) => {
        const db = new sqlite3.Database(DB_PATH, (err) => {
            if (err) {
                reject(err);
                return;
            }
            console.log('✅ Connected to SQLite database');
            resolve(db);
        });
    });
}

// Run schema
function runSchema(db) {
    return new Promise((resolve, reject) => {
        const schemaPath = path.join(__dirname, 'database-schema.sql');
        const schema = fs.readFileSync(schemaPath, 'utf8');
        
        db.exec(schema, (err) => {
            if (err) {
                reject(err);
                return;
            }
            console.log('✅ Database schema initialized');
            resolve(db);
        });
    });
}

// Get database instance
async function getDatabase() {
    try {
        const db = await initDatabase();
        await runSchema(db);
        return db;
    } catch (error) {
        console.error('❌ Database initialization failed:', error);
        throw error;
    }
}

module.exports = { getDatabase, DB_PATH };
