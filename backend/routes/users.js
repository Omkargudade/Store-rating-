// File: backend/routes/users.js
const express = require('express');
const UserController = require('../controllers/userController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const { validateAdminUserCreation } = require('../middleware/validation');


const router = express.Router();


// @route   GET /api/users
// @desc    Get all users (Admin only)
// @access  Private (Admin)
router.get('/', authenticateToken, requireAdmin, UserController.getAllUsers);


// @route   GET /api/users/statistics
// @desc    Get user statistics (Admin only)
// @access  Private (Admin)
router.get('/statistics', authenticateToken, requireAdmin, UserController.getUserStatistics);


// @route   GET /api/users/:id
// @desc    Get user by ID (Admin only)
// @access  Private (Admin)
router.get('/:id', authenticateToken, requireAdmin, UserController.getUserById);


// @route   POST /api/users
// @desc    Create new user (Admin only)
// @access  Private (Admin)
router.post('/', authenticateToken, requireAdmin, validateAdminUserCreation, UserController.createUser);


// @route   PUT /api/users/:id
// @desc    Update user (Admin only)
// @access  Private (Admin)
router.put('/:id', authenticateToken, requireAdmin, UserController.updateUser);


// @route   DELETE /api/users/:id
// @desc    Delete user (Admin only)
// @access  Private (Admin)
router.delete('/:id', authenticateToken, requireAdmin, UserController.deleteUser);


// @route   GET /api/users/role/:role
// @desc    Get users by role (Admin only)
// @access  Private (Admin)
router.get('/role/:role', authenticateToken, requireAdmin, UserController.getUsersByRole);


module.exports = router;
