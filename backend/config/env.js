// File: backend/config/env.js
// Environment configuration with defaults
const config = {
 // Server Configuration
 PORT: process.env.PORT || 5000,
 NODE_ENV: process.env.NODE_ENV || 'development',


 // Database Configuration
 DB_HOST: process.env.DB_HOST || 'localhost',
 DB_USER: process.env.DB_USER || 'root',
 DB_PASSWORD: process.env.DB_PASSWORD || 'root',
 DB_NAME: process.env.DB_NAME || 'store_rating_db',
 DB_PORT: process.env.DB_PORT || 3306,


 // JWT Configuration
 JWT_SECRET: process.env.JWT_SECRET || 'your_super_secret_jwt_key_change_this_in_production',
 JWT_EXPIRE: process.env.JWT_EXPIRE || '7d',


 // CORS Configuration
 FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:3000'
};


module.exports = config;
