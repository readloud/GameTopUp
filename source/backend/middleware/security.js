const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const xss = require('xss-clean');
const hpp = require('hpp');
const cors = require('cors');

// Security middleware setup
const securityMiddleware = (app) => {
    // Set security headers
    app.use(helmet({
        contentSecurityPolicy: {
            directives: {
                defaultSrc: ["'self'"],
                styleSrc: ["'self'", "'unsafe-inline'", "https://cdnjs.cloudflare.com"],
                scriptSrc: ["'self'", "'unsafe-inline'", "https://cdn.tailwindcss.com"],
                imgSrc: ["'self'", "data:", "https:"],
            },
        },
        hsts: {
            maxAge: 31536000,
            includeSubDomains: true,
            preload: true
        }
    }));
    
    // Prevent XSS attacks
    app.use(xss());
    
    // Prevent parameter pollution
    app.use(hpp());
    
    // CORS configuration
    app.use(cors({
        origin: process.env.ALLOWED_ORIGINS?.split(',') || 'http://localhost:3000',
        credentials: true,
        optionsSuccessStatus: 200
    }));
    
    // Rate limiting
    const limiter = rateLimit({
        windowMs: 15 * 60 * 1000, // 15 minutes
        max: 100, // limit each IP to 100 requests per windowMs
        message: 'Too many requests from this IP, please try again later.',
        standardHeaders: true,
        legacyHeaders: false,
    });
    
    app.use('/api/', limiter);
    
    // Stricter limiter for auth endpoints
    const authLimiter = rateLimit({
        windowMs: 15 * 60 * 1000,
        max: 5,
        skipSuccessfulRequests: true,
    });
    
    app.use('/api/auth/login', authLimiter);
    app.use('/api/auth/register', authLimiter);
};

// Input sanitization
const sanitizeInput = (input) => {
    if (typeof input === 'string') {
        return input.replace(/[<>]/g, '');
    }
    return input;
};

// SQL injection prevention through parameterized queries
const sqlInjectionPrevention = (req, res, next) => {
    // All queries should use parameterized queries in models
    // This middleware just logs potential suspicious patterns
    const suspiciousPatterns = /(\b(select|insert|update|delete|drop|union|exec|declare)\b|--|;|'|\b(and|or)\b\s+\d+\s*=\s*\d+)/i;
    
    const checkObject = (obj) => {
        for (let key in obj) {
            if (typeof obj[key] === 'string' && suspiciousPatterns.test(obj[key])) {
                console.warn(`Potential SQL injection attempt detected: ${obj[key]}`);
                return false;
            }
        }
        return true;
    };
    
    if (req.body && !checkObject(req.body)) {
        return res.status(400).json({ error: 'Invalid input detected' });
    }
    
    if (req.query && !checkObject(req.query)) {
        return res.status(400).json({ error: 'Invalid input detected' });
    }
    
    next();
};

module.exports = { securityMiddleware, sanitizeInput, sqlInjectionPrevention };