// File: backend/controllers/authController.js
require('dotenv').config();
const db = require('../config/database');
const jwt = require('jsonwebtoken');
const User = require('../models/User');


// Generate JWT token
const generateToken = (userId) => {
 if (!process.env.JWT_SECRET) {
   console.error('FATAL ERROR: JWT_SECRET is not defined.');
   process.exit(1);
 }
 return jwt.sign(
   { userId },
   process.env.JWT_SECRET || 'your_super_secret_jwt_key_change_this_in_production',
   { expiresIn: process.env.JWT_EXPIRE || '7d' }
 );
};


class AuthController {
 // Register a new user
 static async register(req, res) {
   try {
     const { name, email, password, address, role } = req.body;


     // Check if user already exists
     const existingUser = await User.findByEmail(email);
     if (existingUser) {
       return res.status(400).json({
         success: false,
         message: 'User with this email already exists'
       });
     }


     // Create new user
     const user = await User.create({
       name,
       email,
       password,
       address,
       role: role || 'user'
     });


     // Generate token
     const token = generateToken(user.id);


     res.status(201).json({
       success: true,
       message: 'User registered successfully',
       data: {
         user: user.toJSON(),
         token
       }
     });
   } catch (error) {
     console.error('Registration error:', error);
     res.status(500).json({
       success: false,
       message: 'Registration failed',
       error: error.message
     });
   }
 }


 // Login user
 static async login(req, res) {
   try {
     const { email, password } = req.body;


     // Find user by email
     const user = await User.findByEmail(email);
     if (!user) {
       return res.status(401).json({
         success: false,
         message: 'Invalid email or password'
       });
     }


     // Verify password
     const isPasswordValid = await user.verifyPassword(password);
     if (!isPasswordValid) {
       return res.status(401).json({
         success: false,
         message: 'Invalid email or password'
       });
     }


     // Generate token
     const token = generateToken(user.id);


     res.json({
       success: true,
       message: 'Login successful',
       data: {
         user: user.toJSON(),
         token
       }
     });
   } catch (error) {
     console.error('Login error:', error);
     res.status(500).json({
       success: false,
       message: 'Login failed',
       error: error.message
     });
   }
 }


 // Get current user profile
 static async getProfile(req, res) {
   try {
     const user = await User.findById(req.user.id);
     if (!user) {
       return res.status(404).json({
         success: false,
         message: 'User not found'
       });
     }


     res.json({
       success: true,
       data: {
         user: user.toJSON()
       }
     });
   } catch (error) {
     console.error('Get profile error:', error);
     res.status(500).json({
       success: false,
       message: 'Failed to get user profile',
       error: error.message
     });
   }
 }


 // Update user password
 static async updatePassword(req, res) {
   try {
     const { currentPassword, newPassword } = req.body;


     // Get user with password
     const user = await User.findById(req.user.id);
     if (!user) {
       return res.status(404).json({
         success: false,
         message: 'User not found'
       });
     }


     // Verify current password
     const isCurrentPasswordValid = await user.verifyPassword(currentPassword);
     if (!isCurrentPasswordValid) {
       return res.status(400).json({
         success: false,
         message: 'Current password is incorrect'
       });
     }


     // Update password
     await user.updatePassword(newPassword);


     res.json({
       success: true,
       message: 'Password updated successfully'
     });
   } catch (error) {
     console.error('Update password error:', error);
     res.status(500).json({
       success: false,
       message: 'Failed to update password',
       error: error.message
     });
   }
 }


 // Update user profile
 static async updateProfile(req, res) {
   try {
     const { name, email, address } = req.body;
    
     // Basic validation
     if (name && (name.length < 20 || name.length > 60)) {
       return res.status(400).json({
         success: false,
         message: 'Name must be between 20 and 60 characters'
       });
     }


     if (address && address.length > 400) {
       return res.status(400).json({
         success: false,
         message: 'Address must not exceed 400 characters'
       });
     }


     // Check if email is already taken by another user
     if (email && email !== req.user.email) {
       const existingUser = await User.findByEmail(email);
       if (existingUser && existingUser.id !== req.user.id) {
         return res.status(400).json({
           success: false,
           message: 'Email is already taken'
         });
       }
     }


     const user = await User.findById(req.user.id);
     const updatedUser = await user.updateProfile({ name, email, address });


     res.json({
       success: true,
       message: 'Profile updated successfully',
       data: {
         user: updatedUser.toJSON()
       }
     });
   } catch (error) {
     console.error('Update profile error:', error);
     res.status(500).json({
       success: false,
       message: 'Failed to update profile',
       error: error.message
     });
   }
 }


 // Logout user (client-side token removal)
 static async logout(req, res) {
   // In a JWT-based system, logout is typically handled client-side
   // by removing the token from storage
   res.json({
     success: true,
     message: 'Logout successful'
   });
 }


 // Verify if token is valid
 static async verifyToken(req, res) {
   res.json({
     success: true,
     message: 'Token is valid',
     data: {
       user: req.user
     }
   });
 }
}


module.exports = AuthController;
