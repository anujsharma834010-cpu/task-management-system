const express = require('express');
const router = express.Router();
const authenticateToken = require('../middleware/authMiddleware');
const { createTask, getTasks, getTaskById, updateTask, deleteTask } = require('../controllers/taskController');

// router.use() applies this middleware to EVERY route defined below it
// in this file - so all /api/tasks/* routes require a valid JWT.
router.use(authenticateToken);

router.post('/', createTask);
router.get('/', getTasks);
router.get('/:id', getTaskById);
router.put('/:id', updateTask);
router.delete('/:id', deleteTask);

module.exports = router;
