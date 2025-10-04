// File: backend/config/initDb.js
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const config = require('./env');

const initializeDatabase = async () => {
 let connection;
  try {
   // Connect to MySQL server (without specifying database)
   connection = await mysql.createConnection({
     host: config.DB_HOST,
     user: config.DB_USER,
     password: config.DB_PASSWORD,
     port: config.DB_PORT,
     multipleStatements: true
   });


   console.log('📡 Connected to MySQL server');

   // Create the database if it doesn't exist
   await connection.query(`CREATE DATABASE IF NOT EXISTS \`${config.DB_NAME}\``);
   console.log(`✅ Database '${config.DB_NAME}' checked/created successfully.`);
   await connection.end(); // Close initial connection

   // Reconnect, this time to the specific database
   connection = await mysql.createConnection({
     ...connection.config,
     database: config.DB_NAME,
   });

   // Read and execute schema file
   const schemaPath = path.join(__dirname, 'schema.sql');
   const schema = fs.readFileSync(schemaPath, 'utf8');
  
   await connection.query(schema);
   console.log('✅ Database schema initialized successfully');
  
   console.log('🎉 Database setup completed!');
   console.log('📝 Default admin credentials:');
   console.log('   Email: admin@storerating.com');
   console.log('   Password: Admin@123');
  
 } catch (error) {
   console.error('❌ Database initialization failed:', error.message);
   process.exit(1);
 } finally {
   if (connection) {
     await connection.end();
   }
 }
};


// Run initialization if this file is executed directly
if (require.main === module) {
 initializeDatabase();
}


module.exports = { initializeDatabase };
