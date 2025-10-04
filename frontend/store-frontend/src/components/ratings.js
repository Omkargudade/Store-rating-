// File: backend/routes/ratings.js
const express = require('express');
const RatingController = require('../controllers/ratingController');
const { authenticateToken, requireAdmin, requireRole } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/ratings
// @desc    Get all ratings (for admin) or my ratings (for users)
// @access  Private
router.get('/', authenticateToken, RatingController.getAllRatings);

// @route   GET /api/ratings/statistics
// @desc    Get rating statistics (Admin only)
// @access  Private (Admin)
router.get('/statistics', authenticateToken, requireAdmin, RatingController.getRatingStatistics);

// @route   GET /api/ratings/my-ratings
// @desc    Get current user's ratings
// @access  Private
router.get('/my-ratings', authenticateToken, RatingController.getMyRatings);

// @route   GET /api/ratings/store/:storeId
// @desc    Get all ratings for a specific store
// @access  Private (Admin, Store Owner)
router.get('/store/:storeId', authenticateToken, requireRole(['admin', 'store_owner']), RatingController.getStoreRatings);

// @route   GET /api/ratings/user/:userId
// @desc    Get all ratings by a specific user (Admin only)
// @access  Private (Admin)
router.get('/user/:userId', authenticateToken, requireAdmin, RatingController.getUserRatings);

// @route   POST /api/ratings
// @desc    Submit or update a rating for a store
// @access  Private (User)
router.post('/', authenticateToken, requireRole('user'), RatingController.submitRating);

// @route   PUT /api/ratings/:id
// @desc    Update a specific rating
// @access  Private
router.put('/:id', authenticateToken, RatingController.updateRating);

// @route   DELETE /api/ratings/:id
// @desc    Delete a specific rating
// @access  Private
router.delete('/:id', authenticateToken, RatingController.deleteRating);

module.exports = router;