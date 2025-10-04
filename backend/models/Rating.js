// File: backend/models/Rating.js
const { pool } = require('../config/database');


class Rating {
 constructor(data) {
   this.id = data.id;
   this.user_id = data.user_id;
   this.store_id = data.store_id;
   this.rating = data.rating;
   this.created_at = data.created_at;
   this.updated_at = data.updated_at;
 }


 // Create or update a rating
 static async createOrUpdate(ratingData) {
   const { user_id, store_id, rating } = ratingData;


   // Check if rating already exists
   const [existingRatings] = await pool.execute(
     'SELECT * FROM ratings WHERE user_id = ? AND store_id = ?',
     [user_id, store_id]
   );


   if (existingRatings.length > 0) {
     // Update existing rating
     await pool.execute(
       'UPDATE ratings SET rating = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ? AND store_id = ?',
       [rating, user_id, store_id]
     );


     return this.findByUserAndStore(user_id, store_id);
   } else {
     // Create new rating
     const [result] = await pool.execute(
       'INSERT INTO ratings (user_id, store_id, rating) VALUES (?, ?, ?)',
       [user_id, store_id, rating]
     );


     return this.findById(result.insertId);
   }
 }


 // Find rating by ID
 static async findById(id) {
   const [ratings] = await pool.execute(
     'SELECT * FROM ratings WHERE id = ?',
     [id]
   );


   if (ratings.length === 0) {
     return null;
   }


   return new Rating(ratings[0]);
 }


 // Find rating by user and store
 static async findByUserAndStore(userId, storeId) {
   const [ratings] = await pool.execute(
     'SELECT * FROM ratings WHERE user_id = ? AND store_id = ?',
     [userId, storeId]
   );


   if (ratings.length === 0) {
     return null;
   }


   return new Rating(ratings[0]);
 }


 // Get all ratings with user and store details
 static async findAllWithDetails(filters = {}, sort = {}) {
   let query = `
     SELECT r.*,
            u.name as user_name, u.email as user_email,
            s.name as store_name, s.address as store_address
     FROM ratings r
     JOIN users u ON r.user_id = u.id
     JOIN stores s ON r.store_id = s.id
     WHERE 1=1
   `;
   const params = [];


   // Apply filters
   if (filters.userId) {
     query += ' AND r.user_id = ?';
     params.push(filters.userId);
   }


   if (filters.storeId) {
     query += ' AND r.store_id = ?';
     params.push(filters.storeId);
   }


   if (filters.rating) {
     query += ' AND r.rating = ?';
     params.push(filters.rating);
   }


   if (filters.minRating) {
     query += ' AND r.rating >= ?';
     params.push(filters.minRating);
   }


   if (filters.maxRating) {
     query += ' AND r.rating <= ?';
     params.push(filters.maxRating);
   }


   // Apply sorting
   if (sort.field && ['rating', 'created_at', 'user_name', 'store_name'].includes(sort.field)) {
     const direction = sort.direction === 'desc' ? 'DESC' : 'ASC';
     const sortField = sort.field === 'user_name' ? 'u.name' :
                      sort.field === 'store_name' ? 's.name' :
                      `r.${sort.field}`;
     query += ` ORDER BY ${sortField} ${direction}`;
   } else {
     query += ' ORDER BY r.created_at DESC';
   }


   const [ratings] = await pool.execute(query, params);
   return ratings.map(rating => {
     const ratingObj = new Rating(rating);
     ratingObj.user_name = rating.user_name;
     ratingObj.user_email = rating.user_email;
     ratingObj.store_name = rating.store_name;
     ratingObj.store_address = rating.store_address;
     return ratingObj;
   });
 }


 // Get ratings for a specific store
 static async findByStoreId(storeId, includeUserDetails = false) {
   let query = 'SELECT r.*';
  
   if (includeUserDetails) {
     query += ', u.name as user_name, u.email as user_email';
   }
  
   query += ' FROM ratings r';
  
   if (includeUserDetails) {
     query += ' JOIN users u ON r.user_id = u.id';
   }
  
   query += ' WHERE r.store_id = ? ORDER BY r.created_at DESC';


   const [ratings] = await pool.execute(query, [storeId]);
  
   return ratings.map(rating => {
     const ratingObj = new Rating(rating);
     if (includeUserDetails) {
       ratingObj.user_name = rating.user_name;
       ratingObj.user_email = rating.user_email;
     }
     return ratingObj;
   });
 }


 // Get ratings by a specific user
 static async findByUserId(userId, includeStoreDetails = false) {
   let query = 'SELECT r.*';
  
   if (includeStoreDetails) {
     query += ', s.name as store_name, s.address as store_address';
   }
  
   query += ' FROM ratings r';
  
   if (includeStoreDetails) {
     query += ' JOIN stores s ON r.store_id = s.id';
   }
  
   query += ' WHERE r.user_id = ? ORDER BY r.created_at DESC';


   const [ratings] = await pool.execute(query, [userId]);
  
   return ratings.map(rating => {
     const ratingObj = new Rating(rating);
     if (includeStoreDetails) {
       ratingObj.store_name = rating.store_name;
       ratingObj.store_address = rating.store_address;
     }
     return ratingObj;
   });
 }


 // Update rating
 async update(newRating) {
   await pool.execute(
     'UPDATE ratings SET rating = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
     [newRating, this.id]
   );


   return Rating.findById(this.id);
 }


 // Delete rating
 async delete() {
   await pool.execute('DELETE FROM ratings WHERE id = ?', [this.id]);
   return true;
 }


 // Get rating statistics
 static async getStatistics() {
   const [totalRatings] = await pool.execute(
     'SELECT COUNT(*) as total FROM ratings'
   );


   const [averageRating] = await pool.execute(
     'SELECT AVG(rating) as avg_rating FROM ratings'
   );


   const [ratingDistribution] = await pool.execute(
     'SELECT rating, COUNT(*) as count FROM ratings GROUP BY rating ORDER BY rating'
   );


   const [recentRatings] = await pool.execute(`
     SELECT r.rating, r.created_at, u.name as user_name, s.name as store_name
     FROM ratings r
     JOIN users u ON r.user_id = u.id
     JOIN stores s ON r.store_id = s.id
     ORDER BY r.created_at DESC
     LIMIT 10
   `);


   return {
     totalRatings: totalRatings[0].total,
     averageRating: parseFloat(averageRating[0].avg_rating) || 0,
     ratingDistribution: ratingDistribution.reduce((acc, row) => {
       acc[row.rating] = row.count;
       return acc;
     }, {}),
     recentRatings
   };
 }


 // Get monthly rating trends
 static async getMonthlyTrends(months = 6) {
   const [trends] = await pool.execute(`
     SELECT
       DATE_FORMAT(created_at, '%Y-%m') as month,
       COUNT(*) as total_ratings,
       AVG(rating) as average_rating
     FROM ratings
     WHERE created_at >= DATE_SUB(NOW(), INTERVAL ? MONTH)
     GROUP BY DATE_FORMAT(created_at, '%Y-%m')
     ORDER BY month DESC
   `, [months]);


   return trends;
 }
}


module.exports = Rating;
