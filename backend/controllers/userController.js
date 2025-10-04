// File: backend/controllers/userController.js
const User = require('../models/User');
const db = require('../config/database');

class UserController {
  // Get all users
  static async getAllUsers(req, res) {
    try {
      const {
        name,
        email,
        address,
        role,
        page = 1,
        limit = 10,
        sortBy = 'created_at',
        sortOrder = 'desc'
      } = req.query;

      // Build filters
      const filters = {};
      if (name) filters.name = name;
      if (email) filters.email = email;
      if (address) filters.address = address;
      if (role) filters.role = role;

      // Build sort options
      const sort = {
        field: sortBy,
        direction: sortOrder
      };

      const { users, total } = await User.findAll(filters, sort, { page: parseInt(page), limit: parseInt(limit) });

      res.json({
        success: true,
        data: {
          users: users.map(u => u.toJSON()),
          total
        },
      });
    } catch (error) {
      console.error('Get all users error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get users',
        error: error.message
      });
    }
  }

  // Get user statistics (Admin only)
  static async getUserStatistics(req, res) {
    try {
      const [rows] = await db.pool.query(
        `SELECT 
          COUNT(*) as total_users,
          SUM(CASE WHEN role = 'admin' THEN 1 ELSE 0 END) as admin_count,
          SUM(CASE WHEN role = 'store_owner' THEN 1 ELSE 0 END) as store_owner_count,
          SUM(CASE WHEN role = 'user' THEN 1 ELSE 0 END) as regular_user_count
         FROM users`
      );

      const stats = rows[0];
      const statistics = {
        total_users: Number(stats.total_users) || 0,
        admin_count: Number(stats.admin_count) || 0,
        store_owner_count: Number(stats.store_owner_count) || 0,
        regular_user_count: Number(stats.regular_user_count) || 0,
      };

      res.json({
        success: true,
        data: { users: statistics }
      });
    } catch (error) {
      console.error('Get user statistics error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get user statistics',
        error: error.message
      });
    }
  }

  // Get user by ID (Admin only)
  static async getUserById(req, res) {
    try {
      const { id } = req.params;
      const user = await User.findById(id);
      if (!user) {
        return res.status(404).json({ success: false, message: 'User not found' });
      }
      res.json({ success: true, data: { user: user.toJSON() } });
    } catch (error) {
      console.error('Get user by ID error:', error);
      res.status(500).json({ success: false, message: 'Failed to get user', error: error.message });
    }
  }

  // Create new user (Admin only)
  static async createUser(req, res) {
    try {
      const { name, email, password, address, role } = req.body;
      const existingUser = await User.findByEmail(email);
      if (existingUser) {
        return res.status(400).json({ success: false, message: 'User with this email already exists' });
      }
      // Add validation for name length
      if (name.length < 20 || name.length > 60) {
        return res.status(400).json({ success: false, message: 'Name must be between 20 and 60 characters' });
      }

      const user = await User.create({ name, email, password, address, role });
      res.status(201).json({ success: true, message: 'User created successfully', data: { user: user.toJSON() } });
    } catch (error) {
      console.error('Create user error:', error);
      res.status(500).json({ success: false, message: 'Failed to create user', error: error.message });
    }
  }

  // Update user (Admin only)
  static async updateUser(req, res) {
    try {
      const { id } = req.params;
      const { name, email, address, role } = req.body;
      const user = await User.findById(id);
      if (!user) {
        return res.status(404).json({ success: false, message: 'User not found' });
      }

      // Corrected validation
      if (name && (name.length < 20 || name.length > 60)) {
        return res.status(400).json({ success: false, message: 'Name must be between 20 and 60 characters' });
      }

      const updatedUser = await user.updateProfile({ name, email, address });

      if (role && role !== user.role) {
        await db.pool.execute('UPDATE users SET role = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [role, id]);
      }

      const finalUser = await User.findById(id);
      res.json({ success: true, message: 'User updated successfully', data: { user: finalUser.toJSON() } });
    } catch (error) {
      console.error('Update user error:', error);
      res.status(500).json({ success: false, message: 'Failed to update user', error: error.message });
    }
  }

  // Delete user (Admin only)
  static async deleteUser(req, res) {
    try {
      const { id } = req.params;
      const user = await User.findById(id);
      if (!user) {
        return res.status(404).json({ success: false, message: 'User not found' });
      }
      await user.delete();
      res.json({ success: true, message: 'User deleted successfully' });
    } catch (error) {
      console.error('Delete user error:', error);
      res.status(500).json({ success: false, message: 'Failed to delete user', error: error.message });
    }
  }

}

module.exports = UserController;