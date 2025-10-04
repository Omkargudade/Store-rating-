// File: backend/models/User.js
const { pool } = require('../config/database');
const bcrypt = require('bcryptjs');


class User {
 constructor(data) {
   this.id = data.id;
   this.name = data.name;
   this.email = data.email;
   this.password = data.password;
   this.address = data.address;
   this.role = data.role;
   this.created_at = data.created_at;
   this.updated_at = data.updated_at;
 }


 // Create a new user
 static async create(userData) {
   const { name, email, password, address, role = 'user' } = userData;
  
   // Hash password
   const saltRounds = 10;
   const hashedPassword = await bcrypt.hash(password, saltRounds);


   const [result] = await pool.execute(
     'INSERT INTO users (name, email, password, address, role) VALUES (?, ?, ?, ?, ?)',
     [name, email, hashedPassword, address, role]
   );


   return this.findById(result.insertId);
 }


 // Find user by ID
 static async findById(id) {
   const [users] = await pool.execute(
     'SELECT * FROM users WHERE id = ?',
     [id]
   );


   if (users.length === 0) {
     return null;
   }


   return new User(users[0]);
 }


 // Find user by email
 static async findByEmail(email) {
   const [users] = await pool.execute(
     'SELECT * FROM users WHERE email = ?',
     [email]
   );


   if (users.length === 0) {
     return null;
   }


   return new User(users[0]);
 }


 // Get all users with optional filters and sorting
 static async findAll(filters = {}, sort = {}) {
   let query = 'SELECT id, name, email, address, role, created_at, updated_at FROM users WHERE 1=1';
   const params = [];


   // Apply filters
   if (filters.name) {
     query += ' AND name LIKE ?';
     params.push(`%${filters.name}%`);
   }


   if (filters.email) {
     query += ' AND email LIKE ?';
     params.push(`%${filters.email}%`);
   }


   if (filters.address) {
     query += ' AND address LIKE ?';
     params.push(`%${filters.address}%`);
   }


   if (filters.role) {
     query += ' AND role = ?';
     params.push(filters.role);
   }


   // Apply sorting
   if (sort.field && ['name', 'email', 'role', 'created_at'].includes(sort.field)) {
     const direction = sort.direction === 'desc' ? 'DESC' : 'ASC';
     query += ` ORDER BY ${sort.field} ${direction}`;
   } else {
     query += ' ORDER BY created_at DESC';
   }


   const [users] = await pool.execute(query, params);
   return users.map(user => new User(user));
 }


 // Update user password
 async updatePassword(newPassword) {
   const saltRounds = 10;
   const hashedPassword = await bcrypt.hash(newPassword, saltRounds);


   await pool.execute(
     'UPDATE users SET password = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
     [hashedPassword, this.id]
   );


   return true;
 }


 // Update user profile
 async updateProfile(updateData) {
   const allowedFields = ['name', 'email', 'address'];
   const updates = [];
   const params = [];


   Object.keys(updateData).forEach(key => {
     if (allowedFields.includes(key) && updateData[key] !== undefined) {
       updates.push(`${key} = ?`);
       params.push(updateData[key]);
     }
   });


   if (updates.length === 0) {
     return this;
   }


   params.push(this.id);
  
   await pool.execute(
     `UPDATE users SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
     params
   );


   return User.findById(this.id);
 }


 // Verify password
 async verifyPassword(password) {
   return bcrypt.compare(password, this.password);
 }


 // Delete user
 async delete() {
   await pool.execute('DELETE FROM users WHERE id = ?', [this.id]);
   return true;
 }


 // Get user statistics (for admin dashboard)
 static async getStatistics() {
   const [totalUsers] = await pool.execute(
     'SELECT COUNT(*) as total FROM users WHERE role != "admin"'
   );


   const [usersByRole] = await pool.execute(
     'SELECT role, COUNT(*) as count FROM users GROUP BY role'
   );


   return {
     totalUsers: totalUsers[0].total,
     usersByRole: usersByRole.reduce((acc, row) => {
       acc[row.role] = row.count;
       return acc;
     }, {})
   };
 }


 // Convert to JSON (exclude password)
 toJSON() {
   const { password, ...userWithoutPassword } = this;
   return userWithoutPassword;
 }
}


module.exports = User;
