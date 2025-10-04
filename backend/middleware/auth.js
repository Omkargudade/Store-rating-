// File: backend/middleware/auth.js
const jwt = require('jsonwebtoken');
const { pool } = require('../config/database');

// const decoded = jwt.verify(token, process.env.JWT_SECRET);
  


// Verify JWT token
const authenticateToken = async (req, res, next) => {
 try {
   const authHeader = req.headers['authorization'];
   const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN


   if (!token) {
     return res.status(401).json({
       success: false,
       message: 'Access token required '
     });
   }


   const decoded = jwt.verify(token, process.env.JWT_SECRET);
  
   // Get user from database to ensure they still exist
   const [users] = await pool.execute(
     'SELECT id, name, email, role FROM users WHERE id = ?',
     [decoded.userId]
   );


   if (users.length === 0) {
     return res.status(401).json({
       success: false,
       message: 'Invalid token - user not found'
     });
   }


   req.user = users[0];
   next();
 } catch (error) {
   if (error.name === 'JsonWebTokenError') {
     return res.status(401).json({
       success: false,
       message: 'Invalid token'
     });
   }
   if (error.name === 'TokenExpiredError') {
     return res.status(401).json({
       success: false,
       message: 'Token expired'
     });
   }
  
   console.error('Auth middleware error:', error);
   return res.status(500).json({
     success: false,
     message: 'Authentication error'
   });
 }
};


// Check if user has required role
const requireRole = (roles) => {
 return (req, res, next) => {
   if (!req.user) {
     return res.status(401).json({
       success: false,
       message: 'Authentication required'
     });
   }


   const userRole = req.user.role;
   const allowedRoles = Array.isArray(roles) ? roles : [roles];


   if (!allowedRoles.includes(userRole)) {
     return res.status(403).json({
       success: false,
       message: 'Insufficient permissions'
     });
   }


   next();
 };
};


// Check if user is admin
const requireAdmin = requireRole('admin');


// Check if user is store owner or admin
const requireStoreOwnerOrAdmin = requireRole(['admin', 'store_owner']);


// Check if user owns the store or is admin
const requireStoreOwnership = async (req, res, next) => {
 try {
   const storeId = req.params.storeId || req.body.storeId;
   const userId = req.user.id;
   const userRole = req.user.role;


   // Admin can access any store
   if (userRole === 'admin') {
     return next();
   }


   // Check if user owns the store
   const [stores] = await pool.execute(
     'SELECT owner_id FROM stores WHERE id = ?',
     [storeId]
   );


   if (stores.length === 0) {
     return res.status(404).json({
       success: false,
       message: 'Store not found'
     });
   }


   if (stores[0].owner_id !== userId) {
     return res.status(403).json({
       success: false,
       message: 'You can only access your own store'
     });
   }


   next();
 } catch (error) {
   console.error('Store ownership check error:', error);
   return res.status(500).json({
     success: false,
     message: 'Authorization error'
   });
 }
};


module.exports = {
 authenticateToken,
 requireRole,
 requireAdmin,
 requireStoreOwnerOrAdmin,
 requireStoreOwnership
};
