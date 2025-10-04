// File: backend/routes/stores.js
const express = require('express');
const Store = require('../models/Store');
const User = require('../models/User');
const StoreController = require('../controllers/storeController');
const { authenticateToken, requireAdmin, requireStoreOwnership } = require('../middleware/auth');
const { validateStore } = require('../middleware/validation');


const router = express.Router();


// @route   GET /api/stores
// @desc    Get all stores (with different data based on user role)
// @access  Private
router.get('/', authenticateToken, StoreController.getAllStores);


// @route   GET /api/stores/statistics
// @desc    Get store statistics (Admin only)
// @access  Private (Admin)
router.get('/statistics', authenticateToken, requireAdmin, StoreController.getStoreStatistics);


// @route   GET /api/stores/my-stores
// @desc    Get stores owned by current user (Store Owner only)
// @access  Private (Store Owner)
router.get('/my-stores', authenticateToken, StoreController.getMyStores);


// @route   GET /api/stores/:id
// @desc    Get store by ID
// @access  Private
router.get('/:id', authenticateToken, StoreController.getStoreById);

// @route   POST /api/stores
// @desc    Create new store (Admin only)
// @access  Private (Store Owner or Admin)
router.post('/', authenticateToken, validateStore, StoreController.createStore);


// @route   PUT /api/stores/:id
// @desc    Update store (Admin only)
// @access  Private (Admin)
router.put('/:id', authenticateToken, validateStore, StoreController.updateStore);


// @route   DELETE /api/stores/:id
// @desc    Delete store (Admin only)
// @access  Private (Admin)
router.delete('/:id', authenticateToken, StoreController.deleteStore);


// @route   PUT /api/stores/:id/assign-owner
// @desc    Assign owner to store (Admin only)
// @access  Private (Admin)
router.put('/:id/assign-owner', authenticateToken, requireAdmin, async (req, res) => {
 try {
   const { id } = req.params;
   const { owner_id } = req.body;


   const store = await Store.findById(id);
   if (!store) {
     return res.status(404).json({
       success: false,
       message: 'Store not found'
     });
   }


   if (!owner_id) {
     return res.status(400).json({
       success: false,
       message: 'Owner ID is required'
     });
   }


   // Verify the user exists and is a store_owner
   const owner = await User.findById(owner_id);
   if (!owner) {
     return res.status(400).json({
       success: false,
       message: 'Store owner not found'
     });
   }
   if (owner.role !== 'store_owner') {
     return res.status(400).json({
       success: false,
       message: 'User must have store_owner role'
     });
   }


   const updatedStore = await store.assignOwner(owner_id);


   res.json({
     success: true,
     message: 'Store owner assigned successfully',
     data: {
       store: updatedStore
     }
   });
 } catch (error) {
   console.error('Assign store owner error:', error);
   res.status(500).json({
     success: false,
     message: 'Failed to assign store owner',
     error: error.message
   });
 }
});


// @route   PUT /api/stores/:id/remove-owner
// @desc    Remove owner from store (Admin only)
// @access  Private (Admin)
router.put('/:id/remove-owner', authenticateToken, requireAdmin, async (req, res) => {
 try {
   const { id } = req.params;


   const store = await Store.findById(id);
   if (!store) {
     return res.status(404).json({
       success: false,
       message: 'Store not found'
     });
   }


   const updatedStore = await store.removeOwner();


   res.json({
     success: true,
     message: 'Store owner removed successfully',
     data: {
       store: updatedStore
     }
   });
 } catch (error) {
   console.error('Remove store owner error:', error);
   res.status(500).json({
     success: false,
     message: 'Failed to remove store owner',
     error: error.message
   });
 }
});


module.exports = router;
