// File: backend/models/Store.js
const { pool } = require('../config/database');


class Store {
 constructor(data) {
   this.id = data.id;
   this.name = data.name;
   this.email = data.email;
   this.address = data.address;
   this.owner_id = data.owner_id;
   this.average_rating = parseFloat(data.average_rating) || 0;
   this.total_ratings = data.total_ratings || 0;
   this.created_at = data.created_at;
   this.updated_at = data.updated_at;
 }


 // Create a new store
 static async create(storeData) {
   const { name, email, address, owner_id = null } = storeData;


   const [result] = await pool.execute(
     'INSERT INTO stores (name, email, address, owner_id) VALUES (?, ?, ?, ?)',
     [name, email, address, owner_id]
   );


   return this.findById(result.insertId);
 }


 // Find store by ID
 static async findById(id) {
   const [stores] = await pool.execute(
     'SELECT * FROM stores WHERE id = ?',
     [id]
   );


   if (stores.length === 0) {
     return null;
   }


   return new Store(stores[0]);
 }


 // Find store by email
 static async findByEmail(email) {
   const [stores] = await pool.execute(
     'SELECT * FROM stores WHERE email = ?',
     [email]
   );


   if (stores.length === 0) {
     return null;
   }


   return new Store(stores[0]);
 }


 // Get all stores with optional filters and sorting
 static async findAll(filters = {}, sort = {}) {
   let query = `
     SELECT s.*, u.name as owner_name
     FROM stores s
     LEFT JOIN users u ON s.owner_id = u.id
     WHERE 1=1
   `;
   const params = [];


   // Apply filters
   if (filters.name) {
     query += ' AND s.name LIKE ?';
     params.push(`%${filters.name}%`);
   }


   if (filters.email) {
     query += ' AND s.email LIKE ?';
     params.push(`%${filters.email}%`);
   }


   if (filters.address) {
     query += ' AND s.address LIKE ?';
     params.push(`%${filters.address}%`);
   }


   if (filters.minRating) {
     query += ' AND s.average_rating >= ?';
     params.push(filters.minRating);
   }


   if (filters.maxRating) {
     query += ' AND s.average_rating <= ?';
     params.push(filters.maxRating);
   }


   // Apply sorting
   if (sort.field && ['name', 'email', 'address', 'average_rating', 'total_ratings', 'created_at'].includes(sort.field)) {
     const direction = sort.direction === 'desc' ? 'DESC' : 'ASC';
     query += ` ORDER BY s.${sort.field} ${direction}`;
   } else {
     query += ' ORDER BY s.created_at DESC';
   }


   const [stores] = await pool.execute(query, params);
   return stores.map(store => {
     const storeObj = new Store(store);
     storeObj.owner_name = store.owner_name;
     return storeObj;
   });
 }


 // Get stores for a specific user with their ratings
 static async findAllWithUserRatings(userId, filters = {}, sort = {}) {
   let query = `
     SELECT s.*,
            r.rating as user_rating,
            u.name as owner_name
     FROM stores s
     LEFT JOIN ratings r ON s.id = r.store_id AND r.user_id = ?
     LEFT JOIN users u ON s.owner_id = u.id
     WHERE 1=1
   `;
   const params = [userId];


   // Apply filters
   if (filters.name) {
     query += ' AND s.name LIKE ?';
     params.push(`%${filters.name}%`);
   }


   if (filters.address) {
     query += ' AND s.address LIKE ?';
     params.push(`%${filters.address}%`);
   }


   if (filters.minRating) {
     query += ' AND s.average_rating >= ?';
     params.push(filters.minRating);
   }


   // Apply sorting
   if (sort.field && ['name', 'address', 'average_rating', 'created_at'].includes(sort.field)) {
     const direction = sort.direction === 'desc' ? 'DESC' : 'ASC';
     query += ` ORDER BY s.${sort.field} ${direction}`;
   } else {
     query += ' ORDER BY s.name ASC';
   }


   const [stores] = await pool.execute(query, params);
   return stores.map(store => {
     const storeObj = new Store(store);
     storeObj.user_rating = store.user_rating;
     storeObj.owner_name = store.owner_name;
     return storeObj;
   });
 }


 // Get stores owned by a specific user
 static async findByOwnerId(ownerId) {
   const [stores] = await pool.execute(
     'SELECT * FROM stores WHERE owner_id = ?',
     [ownerId]
   );


   return stores.map(store => new Store(store));
 }


 // Update store
 async update(updateData) {
   const allowedFields = ['name', 'email', 'address', 'owner_id'];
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
     `UPDATE stores SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
     params
   );


   return Store.findById(this.id);
 }


 // Delete store
 async delete() {
   await pool.execute('DELETE FROM stores WHERE id = ?', [this.id]);
   return true;
 }


 // Get store ratings with user details
 async getRatingsWithUsers() {
   const [ratings] = await pool.execute(`
     SELECT r.*, u.name as user_name, u.email as user_email
     FROM ratings r
     JOIN users u ON r.user_id = u.id
     WHERE r.store_id = ?
     ORDER BY r.created_at DESC
   `, [this.id]);


   return ratings;
 }


 // Get store statistics
 static async getStatistics() {
   const [totalStores] = await pool.execute(
     'SELECT COUNT(*) as total FROM stores'
   );


   const [averageRating] = await pool.execute(
     'SELECT AVG(average_rating) as avg_rating FROM stores WHERE total_ratings > 0'
   );


   const [topRatedStores] = await pool.execute(
     'SELECT name, average_rating, total_ratings FROM stores WHERE total_ratings > 0 ORDER BY average_rating DESC LIMIT 5'
   );


   return {
     totalStores: totalStores[0].total,
     averageRating: parseFloat(averageRating[0].avg_rating) || 0,
     topRatedStores
   };
 }


 // Assign owner to store
 async assignOwner(ownerId) {
   await pool.execute(
     'UPDATE stores SET owner_id = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
     [ownerId, this.id]
   );


   return Store.findById(this.id);
 }


 // Remove owner from store
 async removeOwner() {
   await pool.execute(
     'UPDATE stores SET owner_id = NULL, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
     [this.id]
   );


   return Store.findById(this.id);
 }
}


module.exports = Store;
