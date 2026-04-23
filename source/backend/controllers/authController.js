const bcrypt = require('bcrypt');
const pool = require('../config/database');
const { generateToken, generateRefreshToken } = require('../middleware/auth');

class AuthController {
    async register(req, res) {
        const { username, email, password } = req.body;
        
        try {
            // Check if user exists
            const existingUser = await pool.query(
                'SELECT id FROM users WHERE username = $1 OR email = $2',
                [username, email]
            );
            
            if (existingUser.rows.length > 0) {
                return res.status(400).json({ error: 'Username or email already exists' });
            }
            
            // Hash password
            const saltRounds = 12;
            const passwordHash = await bcrypt.hash(password, saltRounds);
            
            // Create user
            const result = await pool.query(
                `INSERT INTO users (username, email, password_hash, role, balance) 
                 VALUES ($1, $2, $3, $4, $5) RETURNING id, username, email, role`,
                [username, email, passwordHash, 'user', 0]
            );
            
            const user = result.rows[0];
            const token = generateToken(user.id);
            const refreshToken = generateRefreshToken(user.id);
            
            // Store refresh token
            await pool.query(
                'INSERT INTO refresh_tokens (user_id, token) VALUES ($1, $2)',
                [user.id, refreshToken]
            );
            
            res.status(201).json({
                message: 'Registration successful',
                user: {
                    id: user.id,
                    username: user.username,
                    email: user.email,
                    role: user.role
                },
                token,
                refreshToken
            });
        } catch (err) {
            console.error('Registration error:', err);
            res.status(500).json({ error: 'Registration failed' });
        }
    }
    
    async login(req, res) {
        const { username, password } = req.body;
        
        try {
            // Get user
            const result = await pool.query(
                'SELECT id, username, email, password_hash, role, is_active FROM users WHERE username = $1',
                [username]
            );
            
            if (result.rows.length === 0) {
                return res.status(401).json({ error: 'Invalid credentials' });
            }
            
            const user = result.rows[0];
            
            if (!user.is_active) {
                return res.status(401).json({ error: 'Account is disabled' });
            }
            
            // Verify password
            const validPassword = await bcrypt.compare(password, user.password_hash);
            
            if (!validPassword) {
                // Log failed attempt
                await pool.query(
                    'INSERT INTO failed_logins (user_id, ip_address) VALUES ($1, $2)',
                    [user.id, req.ip]
                );
                return res.status(401).json({ error: 'Invalid credentials' });
            }
            
            // Update last login
            await pool.query(
                'UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = $1',
                [user.id]
            );
            
            const token = generateToken(user.id);
            const refreshToken = generateRefreshToken(user.id);
            
            // Store refresh token
            await pool.query(
                'INSERT INTO refresh_tokens (user_id, token) VALUES ($1, $2)',
                [user.id, refreshToken]
            );
            
            res.json({
                message: 'Login successful',
                user: {
                    id: user.id,
                    username: user.username,
                    email: user.email,
                    role: user.role
                },
                token,
                refreshToken
            });
        } catch (err) {
            console.error('Login error:', err);
            res.status(500).json({ error: 'Login failed' });
        }
    }
    
    async logout(req, res) {
        const token = req.headers['authorization']?.split(' ')[1];
        
        try {
            // Blacklist token
            await pool.query(
                'INSERT INTO token_blacklist (token, user_id) VALUES ($1, $2)',
                [token, req.user.id]
            );
            
            // Remove refresh token
            await pool.query(
                'DELETE FROM refresh_tokens WHERE user_id = $1',
                [req.user.id]
            );
            
            res.json({ message: 'Logout successful' });
        } catch (err) {
            console.error('Logout error:', err);
            res.status(500).json({ error: 'Logout failed' });
        }
    }
}

module.exports = new AuthController();