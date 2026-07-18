const { Pool } = require('pg');
require('dotenv').config();

// A connection POOL (not a single connection) - reuses a set of open
// connections instead of opening/closing one per query. Much faster
// under real traffic.
const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

pool.on('connect', () => {
    console.log('Connected to PostgreSQL database');
});

pool.on('error', (err) => {
    console.error('Unexpected PostgreSQL error:', err);
    process.exit(-1);
});

module.exports = pool;
