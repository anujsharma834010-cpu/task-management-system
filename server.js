const express = require('express');
require('dotenv').config();
const pool = require('./config/db');

const app = express();

// Middleware that lets Express understand incoming JSON request bodies
app.use(express.json());

// A simple health-check route
app.get('/', (req, res) => {
    res.send('Task Manager API is running');
});

// Auth routes - anything hitting /api/auth/* goes to authRoutes.js
app.use('/api/auth', require('./routes/authRoutes'));

// Task routes - protected by JWT middleware inside taskRoutes.js
app.use('/api/tasks', require('./routes/taskRoutes'));

// A quick route to prove the database connection works.
// (We'll remove/replace this once real routes are built.)
app.get('/db-test', async (req, res) => {
    try {
        const result = await pool.query('SELECT NOW()');
        res.json({ success: true, time: result.rows[0].now });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, error: err.message });
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
