// File: backend/controllers/storeController.js
const Store = require('../models/Store');
const db = require('../config/database');
const User = require('../models/User');

class StoreController {
  // Get all stores with pagination and filtering
  static async getAllStores(req, res) {
    try {
      const {
        page = 1,
        limit = 10,
        sortBy = 'created_at',
        sortOrder = 'desc',
        name,
        minRating,
        maxRating
      } = req.query;

      const filters = {};
      if (name) filters.name = name;
      if (minRating) filters.minRating = parseFloat(minRating);
      if (maxRating) filters.maxRating = parseFloat(maxRating);

      const sort = {
        field: sortBy,
        direction: sortOrder
      };

      // Whitelist sortable columns to prevent SQL injection
      const allowedSortBy = ['name', 'created_at', 'average_rating', 'total_ratings'];
      const safeSortBy = allowedSortBy.includes(sort.field) ? sort.field : 'created_at';
      const safeSortOrder = sort.direction.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

      let whereClauses = [];
      let queryParams = [];

      if (filters.name) {
        whereClauses.push('s.name LIKE ?');
        queryParams.push(`%${filters.name}%`);
      }
      if (filters.minRating) {
        whereClauses.push('s.average_rating >= ?');
        queryParams.push(filters.minRating);
      }
      if (filters.maxRating) {
        whereClauses.push('s.average_rating <= ?');
        queryParams.push(filters.maxRating);
      }

      const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

      // Using a direct query to ensure LEFT JOIN is used correctly
      // This will fetch all stores, even those without an owner
      const offset = (parseInt(page) - 1) * parseInt(limit);
      const query = `
        SELECT 
          s.*, 
          u.name as owner_name 
        FROM stores s
        LEFT JOIN users u ON s.owner_id = u.id
        ${whereSql}
        ORDER BY s.${safeSortBy} ${safeSortOrder}
        LIMIT ? OFFSET ?
      `;

      const countQuery = `SELECT COUNT(*) as total FROM stores s ${whereSql}`;

      const [stores] = await db.pool.query(query, [...queryParams, parseInt(limit), offset]);
      const [[{ total }]] = await db.pool.query(countQuery, queryParams);


      res.json({
        success: true,
        data: {
          stores,
          total,
          page: parseInt(page),
          limit: parseInt(limit)
        }
      });
    } catch (error) {
      console.error('Get all stores error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get stores',
        error: error.message
      });
    }
  }

  // Get a single store by ID
  static async getStoreById(req, res) {
    try {
      const { id } = req.params;
      const [rows] = await db.pool.query(
        `SELECT s.*, u.name as owner_name 
         FROM stores s 
         LEFT JOIN users u ON s.owner_id = u.id 
         WHERE s.id = ?`,
        [id]
      );
      const store = rows[0];

      if (!store || rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Store not found'
        });
      }

      res.json({
        success: true,
        data: {
          store
        }
      });
    } catch (error) {
      console.error('Get store by ID error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get store',
        error: error.message
      });
    }
  }

  // Create a new store
  static async createStore(req, res) {
    try {
      if (req.user.role !== 'store_owner' && req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Only store owners or admins can create stores'
        });
      }

      const { name, email, address, owner_id: ownerIdFromRequest } = req.body;

      // Use the model to check for an existing store
      const existingStore = await Store.findByEmail(email);
      if (existingStore) {
        return res.status(409).json({
          success: false,
          message: 'A store with this email already exists'
        });
      }

      let owner_id;

      if (req.user.role === 'admin' && ownerIdFromRequest) {
        owner_id = ownerIdFromRequest;
        // Optional: Verify owner exists and has the correct role, similar to updateStore
        const owner = await User.findById(owner_id);
        if (!owner || owner.role !== 'store_owner') {
          return res.status(400).json({ success: false, message: 'Invalid store owner ID or user is not a store owner.' });
        }
      } else if (req.user.role === 'admin' && !ownerIdFromRequest) {
        owner_id = null; // Admins can create stores without an owner
      } else { // This will be 'store_owner'
        owner_id = req.user.id;
      }

      const store = await Store.create({
        name,
        email,
        address,
        owner_id
      });

      res.status(201).json({
        success: true,
        message: 'Store created successfully',
        data: {
          store
        }
      });
    } catch (error) {
      console.error('Create store error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create store',
        error: error.message
      });
    }
  }

  // Update a store
  static async updateStore(req, res) {
    try {
      const { id } = req.params;
      const { name, email, address, owner_id } = req.body;

      const store = await Store.findById(id);

      if (!store) {
        return res.status(404).json({
          success: false,
          message: 'Store not found'
        });
      }

      // Check permissions
      if (req.user.role !== 'admin' && store.owner_id !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'You can only update your own stores'
        });
      }

      // Check if email is already taken by another store
      if (email && email !== store.email) {
        const existingStore = await Store.findByEmail(email);
        if (existingStore && existingStore.id !== parseInt(id)) {
          return res.status(400).json({
            success: false,
            message: 'Email is already taken'
          });
        }
      }

      // If owner_id is provided, verify the user exists and is a store_owner
      if (owner_id && owner_id !== store.owner_id) {
        const owner = await User.findById(owner_id);
        if (!owner) {
          return res.status(400).json({ success: false, message: 'Store owner not found' });
        }
        if (owner.role !== 'store_owner') {
          return res.status(400).json({ success: false, message: 'User must have store_owner role' });
        }
      }


      const updatedData = { name, email, address, owner_id };
      const updatedStore = await store.update(updatedData);

      res.json({
        success: true,
        message: 'Store updated successfully',
        data: {
          store: updatedStore
        }
      });
    } catch (error) {
      console.error('Update store error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update store',
        error: error.message
      });
    }
  }

  // Delete a store
  static async deleteStore(req, res) {
    try {
      const { id } = req.params;

      const store = await Store.findById(id);

      if (!store) {
        return res.status(404).json({
          success: false,
          message: 'Store not found'
        });
      }

      // Check permissions
      if (req.user.role !== 'admin' && store.owner_id !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'You can only delete your own stores'
        });
      }

      await store.delete();

      res.json({
        success: true,
        message: 'Store deleted successfully'
      });
    } catch (error) {
      console.error('Delete store error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete store',
        error: error.message
      });
    }
  }

  // Get stores owned by the current user
  static async getMyStores(req, res) {
    // Re-use the logic from getAllStores but filter by owner_id
    try {
      const {
        page = 1,
        limit = 10,
        sortBy = 'created_at',
        sortOrder = 'desc'
      } = req.query;

      const safeSortBy = ['name', 'created_at', 'average_rating', 'total_ratings'].includes(sortBy) ? sortBy : 'created_at';
      const safeSortOrder = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

      const offset = (parseInt(page) - 1) * parseInt(limit);
      
      const query = `
        SELECT 
          s.*, 
          u.name as owner_name 
        FROM stores s
        LEFT JOIN users u ON s.owner_id = u.id
        WHERE s.owner_id = ?
        ORDER BY s.${safeSortBy} ${safeSortOrder}
        LIMIT ? OFFSET ?
      `;

      const countQuery = `SELECT COUNT(*) as total FROM stores WHERE owner_id = ?`;

      const [stores] = await db.pool.query(query, [req.user.id, parseInt(limit), offset]);
      const [[{ total }]] = await db.pool.query(countQuery, [req.user.id]);

      res.json({
        success: true,
        data: {
          stores,
          total,
          page: parseInt(page),
          limit: parseInt(limit)
        }
      });

    } catch (error) {
      console.error('Get my stores error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get your stores',
        error: error.message
      });
    }
  }

  // Get store statistics (Admin only)
  static async getStoreStatistics(req, res) {
    try {
      const [rows] = await db.pool.query(
        `SELECT 
          COUNT(*) as total_stores,
          SUM(CASE WHEN owner_id IS NOT NULL THEN 1 ELSE 0 END) as stores_with_owners,
          SUM(CASE WHEN owner_id IS NULL THEN 1 ELSE 0 END) as stores_without_owners
         FROM stores`
      );

      const statistics = {
        total_stores: Number(rows[0].total_stores) || 0,
        stores_with_owners: Number(rows[0].stores_with_owners) || 0,
        stores_without_owners: Number(rows[0].stores_without_owners) || 0,
      };

      res.json({
        success: true,
        data: { stores: statistics }
      });
    } catch (error) {
      console.error('Get store statistics error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get store statistics',
        error: error.message
      });
    }
  }
}

module.exports = StoreController;