const express = require('express');
const cors = require('cors');
const path = require('path');
const { sql, poolPromise } = require('./db');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

let isDbConnected = false;
poolPromise.then(() => isDbConnected = true).catch(() => {});

// In-memory mock storage (fallback if Azure DB isn't configured yet)
let mockLogs = [];
let mockUsers = [
    { Id: 1, Username: 'admin', PasswordHash: 'password123' },
    { Id: 2, Username: 'john_doe', PasswordHash: 'demo123' }
];

// 1. Employee Login Route
app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;
    
    if (isDbConnected) {
        try {
            const pool = await poolPromise;
            const result = await pool.request()
                .input('username', sql.NVarChar, username)
                .input('password', sql.NVarChar, password)
                .query('SELECT Id, Username FROM Employees WHERE Username = @username AND PasswordHash = @password');
            
            if (result.recordset.length > 0) {
                res.json({ success: true, user: result.recordset[0] });
            } else {
                res.status(401).json({ success: false, message: 'Invalid credentials' });
            }
        } catch (err) {
            console.error(err);
            res.status(500).json({ success: false, message: err.message });
        }
    } else {
        // Fallback Mock Logic
        const user = mockUsers.find(u => u.Username === username && u.PasswordHash === password);
        if (user) {
            res.json({ success: true, user: { Id: user.Id, Username: user.Username }, mock: true });
        } else {
            res.status(401).json({ success: false, message: 'Invalid credentials' });
        }
    }
});

// 2. Log Activity Route
app.post('/api/log', async (req, res) => {
    const { employeeId, status } = req.body;
    
    if (isDbConnected) {
        try {
            const pool = await poolPromise;
            await pool.request()
                .input('employeeId', sql.Int, employeeId)
                .input('status', sql.NVarChar, status)
                .query('INSERT INTO ActivityLogs (EmployeeId, Status, Timestamp) VALUES (@employeeId, @status, GETDATE())');
                
            res.json({ success: true });
        } catch (err) {
            console.error(err);
            res.status(500).json({ success: false, message: err.message });
        }
    } else {
        mockLogs.push({ EmployeeId: employeeId, Status: status, Timestamp: new Date(), id: mockLogs.length+1 });
        res.json({ success: true, mock: true });
    }
});

// 3. Get Logs Route (Dashboard)
app.get('/api/logs', async (req, res) => {
    if (isDbConnected) {
        try {
            const pool = await poolPromise;
            const result = await pool.request()
                .query(`
                    SELECT TOP 100 L.Id, E.Username, L.Status, L.Timestamp 
                    FROM ActivityLogs L
                    JOIN Employees E ON L.EmployeeId = E.Id
                    ORDER BY L.Timestamp DESC
                `);
            res.json(result.recordset);
        } catch (err) {
            console.error(err);
            res.status(500).json({ success: false, message: err.message });
        }
    } else {
        const enrichedMock = mockLogs.map(log => {
            const user = mockUsers.find(u => u.Id == log.EmployeeId);
            return {
                Id: log.id,
                Username: user ? user.Username : 'Unknown',
                Status: log.Status,
                Timestamp: log.Timestamp
            };
        }).sort((a,b) => b.Timestamp - a.Timestamp).slice(0, 100);
        res.json(enrichedMock);
    }
});

// Fallback Route for Angular/React/Vanilla generic routes
app.use((req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`===============================================`);
    console.log(`Server running continuously on http://localhost:${PORT}`);
    console.log(`===============================================`);
});
