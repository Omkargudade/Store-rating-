// File: backend/server.js
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();


const { testConnection } = require('./config/database');


// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const storeRoutes = require('./routes/stores');
const ratingRoutes = require('./routes/ratings');


const app = express();
const PORT = process.env.PORT || 5000;


// Middleware
app.use(helmet());
app.use(cors({
 origin: process.env.FRONTEND_URL || 'http://localhost:3000',
 credentials: true
}));
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));


app.use((req, res, next) => {
  console.log("Header:", req.headers);
  console.log("Authorization:", req.headers.authorization);
  next();
}

);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/stores', storeRoutes);
app.use('/api/ratings', ratingRoutes);


// Health check endpoint
app.get('/api/health', (req, res) => {
 res.json({
   status: 'OK',
   message: 'Store Rating API is running',
   timestamp: new Date().toISOString()
 });
});


// Error handling middleware
app.use((err, req, res, next) => {
 console.error(err.stack);
 res.status(500).json({
   success: false,
   message: 'Something went wrong!',
   error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
 });
});


// 404 handler
// app.use('*', (req, res) => {
//  res.status(404).json({
//    success: false,
//    message: 'Route not found'
//  });
// });


// Start server
const startServer = async () => {
 try {
   await testConnection();
   app.listen(PORT, () => {
     console.log(`🚀 Server running on port ${PORT}`);
     console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
   });
 } catch (error) {
   console.error('Failed to start server:', error);
   process.exit(1);
 }
};


startServer();
