require('dotenv').config();
const express = require('express');
const session = require('express-session');
const { securityMiddleware, sqlInjectionPrevention } = require('./middleware/security');
const { authenticateToken, requireAdmin } = require('./middleware/auth');
const authController = require('./controllers/authController');
const transactionController = require('./controllers/transactionController');
const productController = require('./controllers/productController');
const adminController = require('./controllers/adminController');

const app = express();
const PORT = process.env.PORT || 3000;

// Apply security middleware
securityMiddleware(app);

// Body parsing with size limit
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// SQL injection prevention
app.use(sqlInjectionPrevention);

// Session configuration
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: process.env.NODE_ENV === 'production',
        httpOnly: true,
        maxAge: 3600000, // 1 hour
        sameSite: 'strict'
    }
}));

// Static files
app.use(express.static('public'));

// Routes
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date() });
});

// Auth routes
app.post('/api/auth/register', authController.register.bind(authController));
app.post('/api/auth/login', authController.login.bind(authController));
app.post('/api/auth/logout', authenticateToken, authController.logout.bind(authController));

// Transaction routes
app.post('/api/transactions', authenticateToken, transactionController.createTransaction.bind(transactionController));
app.get('/api/transactions', authenticateToken, transactionController.getTransactionHistory.bind(transactionController));
app.get('/api/transactions/:transactionId', authenticateToken, transactionController.getTransactionStatus.bind(transactionController));

// Product routes
app.get('/api/products', productController.getProducts.bind(productController));
app.get('/api/products/:id', productController.getProductById.bind(productController));

// Admin routes (all require admin authentication)
app.get('/api/admin/stats', authenticateToken, requireAdmin, adminController.getStats.bind(adminController));
app.get('/api/admin/transactions', authenticateToken, requireAdmin, adminController.getAllTransactions.bind(adminController));
app.post('/api/admin/products', authenticateToken, requireAdmin, productController.createProduct.bind(productController));
app.put('/api/admin/products/:id', authenticateToken, requireAdmin, productController.updateProduct.bind(productController));
app.delete('/api/admin/products/:id', authenticateToken, requireAdmin, productController.deleteProduct.bind(productController));
app.put('/api/admin/users/:userId/balance', authenticateToken, requireAdmin, adminController.updateUserBalance.bind(adminController));

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Endpoint not found' });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});