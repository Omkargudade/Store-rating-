// File: backend/routes/ratings.js
const express = require('express');
const RatingController = require('../controllers/ratingController');
const { authenticateToken, requireAdmin, requireRole } = require('../middleware/auth');
const { validateRating } = require('../middleware/validation');


const router = express.Router();


// @route   GET /api/ratings
// @desc    Get all ratings (Admin only) or user's ratings
// @access  Private
router.get('/', authenticateToken, RatingController.getAllRatings);


// @route   GET /api/ratings/statistics
// @desc    Get rating statistics (Admin only)
// @access  Private (Admin)
router.get('/statistics', authenticateToken, requireAdmin, RatingController.getRatingStatistics);


// @route   GET /api/ratings/trends
// @desc    Get rating trends (Admin only)
// @access  Private (Admin)
router.get('/trends', authenticateToken, requireAdmin, RatingController.getRatingTrends);

// @route   GET /api/ratings/my-ratings
// @desc    Get current user's ratings
// @access  Private
router.get('/my-ratings', authenticateToken, RatingController.getMyRatings);


// @route   GET /api/ratings/store/:storeId
// @desc    Get ratings for a specific store
// @access  Private (Admin or Store Owner)
router.get('/store/:storeId', authenticateToken, requireRole(['admin', 'store_owner']), RatingController.getStoreRatings);


// @route   GET /api/ratings/user/:userId
// @desc    Get ratings by a specific user (Admin only)
// @access  Private (Admin)
router.get('/user/:userId', authenticateToken, requireAdmin, RatingController.getUserRatings);

// @route   GET /api/ratings/store/:storeId/user
// @desc    Get current user's rating for a specific store
// @access  Private (User)
router.get('/store/:storeId/user', authenticateToken, RatingController.getUserStoreRating);


// @route   POST /api/ratings
// @desc    Submit or update a rating
// @access  Private (Normal Users only)
router.post('/', authenticateToken, validateRating, RatingController.submitRating);


// @route   GET /api/ratings/:id
// @desc    Get rating by ID
// @access  Private
router.get('/:id', authenticateToken, RatingController.getRatingById);


// @route   DELETE /api/ratings/:id
// @desc    Delete rating
// @access  Private (Rating owner or Admin)
router.delete('/:id', authenticateToken, RatingController.deleteRating);


module.exports = router;
