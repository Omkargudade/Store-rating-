// File: backend/routes/auth.js
const express = require('express');
const AuthController = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');
const {
 validateUserRegistration,
 validateUserLogin,
 validatePasswordUpdate
} = require('../middleware/validation');


const router = express.Router();


// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post('/register', validateUserRegistration, AuthController.register);


// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', validateUserLogin, AuthController.login);


// @route   GET /api/auth/me
// @desc    Get current user profile
// @access  Private
router.get('/me', authenticateToken, AuthController.getProfile);


// @route   PUT /api/auth/update-password
// @desc    Update user password
// @access  Private
router.put('/update-password', authenticateToken, validatePasswordUpdate, AuthController.updatePassword);


// @route   PUT /api/auth/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', authenticateToken, AuthController.updateProfile);


// @route   POST /api/auth/logout
// @desc    Logout user (client-side token removal)
// @access  Private
router.post('/logout', authenticateToken, AuthController.logout);


// @route   POST /api/auth/verify-token
// @desc    Verify if token is valid
// @access  Private
router.post('/verify-token', authenticateToken, AuthController.verifyToken);


module.exports = router;
