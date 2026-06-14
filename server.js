const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

// Import auth controller
const authController = require('./controller/authController');
const { protect } = require('./middleware/authMiddleware');

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

// Database connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/jobportal')
    .then(() => console.log('✅ MongoDB Connected'))
    .catch(err => {
        console.error('❌ MongoDB Connection Error:', err.message);
        process.exit(1);
    });

// ==================== AUTHENTICATION ROUTES ====================

// Public routes (no authentication required)
app.post('/api/auth/register', authController.register);
app.post('/api/auth/login', authController.login);
app.post('/api/auth/forgot-password', authController.forgotPassword);
app.put('/api/auth/reset-password/:resetToken', authController.resetPassword);
app.post('/api/auth/resend-reset-token', authController.resendResetToken);

// Protected routes (authentication required)
app.get('/api/auth/me', protect, authController.getMe);
app.post('/api/auth/logout', protect, authController.logout);
app.put('/api/auth/update-profile', protect, authController.updateProfile);
app.post('/api/auth/change-password', protect, authController.changePassword);

// Health check
app.get('/health', (req, res) => {
    res.status(200).json({ 
        status: 'OK', 
        message: 'Authentication server is running',
        timestamp: new Date().toISOString()
    });
});

// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({
        success: false,
        message: `Route ${req.originalUrl} not found`
    });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error('Error:', err.message);
    res.status(err.status || 500).json({
        success: false,
        message: err.message || 'Internal server error'
    });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🔗 API URL: http://localhost:${PORT}`);
    console.log(`📧 Email sending: ${process.env.EMAIL_SERVICE || 'Not configured'}`);
});

module.exports = app;