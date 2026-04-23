const jwt = require('jsonwebtoken');
const pool = require('../config/database');

const authenticateToken = async (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) {
        return res.status(401).json({ error: 'Access token required' });
    }
    
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Check if token is blacklisted (logout)
        const blacklisted = await pool.query(
            'SELECT * FROM token_blacklist WHERE token = $1',
            [token]
        );
        
        if (blacklisted.rows.length > 0) {
            return res.status(401).json({ error: 'Token has been invalidated' });
        }
        
        // Get user data
        const user = await pool.query(
            'SELECT id, username, email, role, is_active FROM users WHERE id = $1',
            [decoded.userId]
        );
        
        if (user.rows.length === 0 || !user.rows[0].is_active) {
            return res.status(401).json({ error: 'User not found or inactive' });
        }
        
        req.user = user.rows[0];
        next();
    } catch (err) {
        if (err.name === 'TokenExpiredError') {
            return res.status(401).json({ error: 'Token expired' });
        }
        return res.status(403).json({ error: 'Invalid token' });
    }
};

const requireAdmin = (req, res, next) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
    }
    next();
};

// Generate secure JWT token
const generateToken = (userId) => {
    return jwt.sign(
        { userId }, 
        process.env.JWT_SECRET,
        { expiresIn: '1h', algorithm: 'HS256' }
    );
};

// Create refresh token
const generateRefreshToken = (userId) => {
    return jwt.sign(
        { userId, type: 'refresh' },
        process.env.JWT_REFRESH_SECRET,
        { expiresIn: '7d' }
    );
};

module.exports = { authenticateToken, requireAdmin, generateToken, generateRefreshToken };