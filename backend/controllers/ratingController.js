// File: backend/controllers/ratingController.js
const db = require('../config/database');
const Rating = require('../models/Rating');
const Store = require('../models/Store');


class RatingController {
 // Get all ratings (Admin only) or user's ratings
 static async getAllRatings(req, res) {
   try {
     const {
       storeId,
       rating,
       minRating,
       maxRating,
       sortBy = 'created_at',
       sortOrder = 'desc'
     } = req.query;


     let ratings;


     if (req.user.role === 'admin') {
       // Admin gets all ratings with details
       const filters = {};
       if (storeId) filters.storeId = parseInt(storeId);
       if (rating) filters.rating = parseInt(rating);
       if (minRating) filters.minRating = parseInt(minRating);
       if (maxRating) filters.maxRating = parseInt(maxRating);


       const sort = {
         field: sortBy,
         direction: sortOrder
       };


       ratings = await Rating.findAllWithDetails(filters, sort);
     } else {
       // Normal users and store owners get their own ratings
       ratings = await Rating.findByUserId(req.user.id, true);
     }


     res.json({
       success: true,
       data: {
         ratings,
         total: ratings.length
       }
     });
   } catch (error) {
     console.error('Get ratings error:', error);
     res.status(500).json({
       success: false,
       message: 'Failed to get ratings',
       error: error.message
     });
   }
 }


 // Get rating statistics (Admin only)
 static async getRatingStatistics(req, res) {
   try {
     const [rows] = await db.pool.query(
       `SELECT 
          COUNT(*) as total_ratings,
          AVG(rating) as average_rating
         FROM ratings`
     );

     const statistics = {
       total_ratings: Number(rows[0].total_ratings) || 0,
       average_rating: rows[0].average_rating !== null 
         ? parseFloat(rows[0].average_rating).toFixed(2) 
         : '0.00',
     };

     res.json({
       success: true,
       data: { ratings: statistics }
     });
   } catch (error) {
     console.error('Get rating statistics error:', error);
     res.status(500).json({
       success: false,
       message: 'Failed to get rating statistics',
       error: error.message
     });
   }
 }

 // Get rating trends (Admin only)
 static async getRatingTrends(req, res) {
   try {
     const { months = 6 } = req.query;
     const trends = await Rating.getMonthlyTrends(parseInt(months));

     res.json({
       success: true,
       data: {
         trends,
         period: `${months} months`
       }
     });
   } catch (error) {
     console.error('Get rating trends error:', error);
     res.status(500).json({
       success: false,
       message: 'Failed to get rating trends',
       error: error.message
     });
   }
 }


 // Get ratings for a specific store
 static async getStoreRatings(req, res) {
   try {
     const { storeId } = req.params;


     // Verify store exists
     const store = await Store.findById(storeId);
     if (!store) {
       return res.status(404).json({
         success: false,
         message: 'Store not found'
       });
     }


     // Store owners can only see ratings for their own stores
     if (req.user.role === 'store_owner' && store.owner_id !== req.user.id) {
       return res.status(403).json({
         success: false,
         message: 'You can only view ratings for your own stores'
       });
     }


     const ratings = await Rating.findByStoreId(storeId, true);


     res.json({
       success: true,
       data: {
         store: {
           id: store.id,
           name: store.name,
           average_rating: store.average_rating,
           total_ratings: store.total_ratings
         },
         ratings,
         total: ratings.length
       }
     });
   } catch (error) {
     console.error('Get store ratings error:', error);
     res.status(500).json({
       success: false,
       message: 'Failed to get store ratings',
       error: error.message
     });
   }
 }


 // Get ratings by a specific user (Admin only)
 static async getUserRatings(req, res) {
   try {
     const { userId } = req.params;


     const ratings = await Rating.findByUserId(userId, true);


     res.json({
       success: true,
       data: {
         ratings,
         total: ratings.length,
         userId: parseInt(userId)
       }
     });
   } catch (error) {
     console.error('Get user ratings error:', error);
     res.status(500).json({
       success: false,
       message: 'Failed to get user ratings',
       error: error.message
     });
   }
 }


 // Submit or update a rating
 static async submitRating(req, res) {
   try {

     const { storeId, rating, comment } = req.body;

     // Validate rating value
     if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
       return res.status(400).json({
         success: false,
         message: 'Rating must be an integer between 1 and 5'
       });
     }


     // Verify store exists
     const store = await Store.findById(storeId);
     if (!store) {
       return res.status(404).json({
         success: false,
         message: 'Store not found'
       });
     }

   // Prevent store owners from rating their own stores
   if (req.user.role === 'store_owner' && store.owner_id === req.user.id) {
     return res.status(403).json({
       success: false,
       message: 'Store owners cannot rate their own stores'
     });
   }


     // Check if user already rated this store
     const isUpdate = !!(await Rating.findByUserAndStore(req.user.id, storeId));

     const ratingObj = await Rating.createOrUpdate({
       user_id: req.user.id,
       store_id: storeId,
       rating,
       comment
     });


     const message = isUpdate ? 'Rating updated successfully' : 'Rating submitted successfully';
     
     // Re-fetch the store to get the updated average rating and total ratings
     const updatedStore = await Store.findById(storeId);
     res.status(isUpdate ? 200 : 201).json({
       success: true,
       message,
       data: {
         rating: ratingObj,
         store: updatedStore
       }
     });
   } catch (error) {
     console.error('Submit rating error:', error);
     res.status(500).json({
       success: false,
       message: 'Failed to submit rating',
       error: error.message
     });
   }
 }


 // Get rating by ID
 static async getRatingById(req, res) {
   try {
     const { id } = req.params;


     const rating = await Rating.findById(id);
     if (!rating) {
       return res.status(404).json({
         success: false,
         message: 'Rating not found'
       });
     }


     // Users can only see their own ratings (unless admin)
     if (req.user.role !== 'admin' && rating.user_id !== req.user.id) {
       return res.status(403).json({
         success: false,
         message: 'Access denied'
       });
     }


     res.json({
       success: true,
       data: {
         rating
       }
     });
   } catch (error) {
     console.error('Get rating error:', error);
     res.status(500).json({
       success: false,
       message: 'Failed to get rating',
       error: error.message
     });
   }
 }


 // Delete rating
 static async deleteRating(req, res) {
   try {
     const { id } = req.params;


     const rating = await Rating.findById(id);
     if (!rating) {
       return res.status(404).json({
         success: false,
         message: 'Rating not found'
       });
     }


     // Users can only delete their own ratings (unless admin)
     if (req.user.role !== 'admin' && rating.user_id !== req.user.id) {
       return res.status(403).json({
         success: false,
         message: 'You can only delete your own ratings'
       });
     }


     await rating.delete();


     res.json({
       success: true,
       message: 'Rating deleted successfully'
     });
   } catch (error) {
     console.error('Delete rating error:', error);
     res.status(500).json({
       success: false,
       message: 'Failed to delete rating',
       error: error.message
     });
   }
 }


 // Get current user's ratings
 static async getMyRatings(req, res) {
   try {
     const ratings = await Rating.findByUserId(req.user.id, true);


     res.json({
       success: true,
       data: {
         ratings,
         total: ratings.length
       }
     });
   } catch (error) {
     console.error('Get my ratings error:', error);
     res.status(500).json({
       success: false,
       message: 'Failed to get your ratings',
       error: error.message
     });
   }
 }


 // Get user's rating for a specific store
 static async getUserStoreRating(req, res) {
   try {
     const { storeId } = req.params;


     // Verify store exists
     const store = await Store.findById(storeId);
     if (!store) {
       return res.status(404).json({
         success: false,
         message: 'Store not found'
       });
     }


     const rating = await Rating.findByUserAndStore(req.user.id, storeId);


     res.json({
       success: true,
       data: {
         rating: rating || null,
         store: {
           id: store.id,
           name: store.name,
           average_rating: store.average_rating,
           total_ratings: store.total_ratings
         }
       }
     });
   } catch (error) {
     console.error('Get user store rating error:', error);
     res.status(500).json({
       success: false,
       message: 'Failed to get rating',
       error: error.message
     });
   }
 }
}


module.exports = RatingController;