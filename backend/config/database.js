// File: backend/config/database.js
const mysql = require('mysql2/promise');
const config = require('./env');

const dbConfig = {
 host: config.DB_HOST,
 user: config.DB_USER,
 password: config.DB_PASSWORD,
 database: config.DB_NAME,
 port: config.DB_PORT,
 waitForConnections: true,
 connectionLimit: 10,
 queueLimit: 0
};


// Create connection pool
const pool = mysql.createPool(dbConfig);


// Test database connection
const testConnection = async () => {
 try {
   const connection = await pool.getConnection();
   console.log('✅ Database connected successfully');
   connection.release();
 } catch (error) {
   console.error('❌ Database connection failed:', error.message);
   process.exit(1);
 }
};


module.exports = { pool, testConnection };
