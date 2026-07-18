const pool = require('../config/db');

// ============================================
// CREATE a task
// ============================================
const createTask = async (req, res) => {
    try {
        const { title, description, status, priority, due_date } = req.body;
        const userId = req.user.id; // comes from the JWT, set by authMiddleware

        if (!title) {
            return res.status(400).json({ success: false, message: 'Title is required' });
        }

        const result = await pool.query(
            `INSERT INTO tasks (user_id, title, description, status, priority, due_date)
             VALUES ($1, $2, $3, COALESCE($4, 'pending'), COALESCE($5, 'medium'), $6)
             RETURNING *`,
            [userId, title, description, status, priority, due_date]
        );

        res.status(201).json({ success: true, task: result.rows[0] });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error creating task' });
    }
};

// ============================================
// GET all tasks for the logged-in user
// ============================================
const getTasks = async (req, res) => {
    try {
        const userId = req.user.id;

        // Optional filtering via query params, e.g. /api/tasks?status=pending&priority=high
        const { status, priority } = req.query;

        let query = 'SELECT * FROM tasks WHERE user_id = $1';
        const params = [userId];

        if (status) {
            params.push(status);
            query += ` AND status = $${params.length}`;
        }
        if (priority) {
            params.push(priority);
            query += ` AND priority = $${params.length}`;
        }

        query += ' ORDER BY due_date ASC NULLS LAST, created_at DESC';

        const result = await pool.query(query, params);
        res.json({ success: true, count: result.rows.length, tasks: result.rows });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error fetching tasks' });
    }
};

// ============================================
// GET a single task by id
// ============================================
const getTaskById = async (req, res) => {
    try {
        const userId = req.user.id;
        const { id } = req.params;

        const result = await pool.query('SELECT * FROM tasks WHERE id = $1 AND user_id = $2', [id, userId]);

        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Task not found' });
        }

        res.json({ success: true, task: result.rows[0] });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error fetching task' });
    }
};

// ============================================
// UPDATE a task (title, description, status, priority, due_date)
// ============================================
const updateTask = async (req, res) => {
    try {
        const userId = req.user.id;
        const { id } = req.params;
        const { title, description, status, priority, due_date } = req.body;

        // COALESCE($x, existing_column) means: if the new value is
        // null/undefined, keep the current value - this lets the client
        // send only the fields it wants to change (a partial update).
        const result = await pool.query(
            `UPDATE tasks SET
                title = COALESCE($1, title),
                description = COALESCE($2, description),
                status = COALESCE($3, status),
                priority = COALESCE($4, priority),
                due_date = COALESCE($5, due_date),
                updated_at = NOW()
             WHERE id = $6 AND user_id = $7
             RETURNING *`,
            [title, description, status, priority, due_date, id, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Task not found' });
        }

        res.json({ success: true, task: result.rows[0] });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error updating task' });
    }
};

// ============================================
// DELETE a task
// ============================================
const deleteTask = async (req, res) => {
    try {
        const userId = req.user.id;
        const { id } = req.params;

        const result = await pool.query('DELETE FROM tasks WHERE id = $1 AND user_id = $2 RETURNING id', [id, userId]);

        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Task not found' });
        }

        res.json({ success: true, message: 'Task deleted' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error deleting task' });
    }
};

module.exports = { createTask, getTasks, getTaskById, updateTask, deleteTask };
