# 🎮 GameTopUp - Platform Top Up Game Otomatis

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D14.0.0-green.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![Security](https://img.shields.io/badge/security-A%2B-red.svg)

Sistem top up game otomatis dengan admin panel lengkap, sistem pembayaran terintegrasi, dan keamanan enterprise-grade.

## ✨ Fitur Utama

### 👥 User Features
- ✅ Registrasi dan login dengan validasi keamanan tinggi
- ✅ Top up berbagai game (Mobile Legends, Free Fire, PUBG, dll)
- ✅ Cek saldo dan riwayat transaksi
- ✅ Tracking status pesanan real-time
- ✅ Notifikasi transaksi berhasil/gagal

### 👨‍💼 Admin Features
- ✅ Dashboard statistik real-time
- ✅ Manajemen produk (CRUD)
- ✅ Monitoring semua transaksi
- ✅ Update saldo user
- ✅ Laporan dan analitik transaksi
- ✅ Log aktivitas sistem

### 🔒 Security Features
- ✅ JWT Authentication dengan refresh token
- ✅ Password hashing (bcrypt - 12 rounds)
- ✅ Proteksi SQL Injection
- ✅ XSS Prevention
- ✅ CSRF Protection
- ✅ Rate Limiting
- ✅ Security Headers (Helmet.js)
- ✅ Input validation & sanitization
- ✅ Session management dengan timeout
- ✅ Token blacklisting
- ✅ HTTPS enforcement

## 🛠️ Teknologi yang Digunakan

### Backend
| Teknologi | Versi | Fungsi |
|-----------|-------|---------|
| Node.js | ≥14.0 | Runtime environment |
| Express.js | 4.18 | Web framework |
| PostgreSQL | 13+ | Database utama |
| JWT | 9.0 | Autentikasi |
| Bcrypt | 5.1 | Password hashing |
| Helmet | 7.0 | Security headers |
| Express Validator | 6.14 | Input validation |

### Frontend
| Teknologi | Fungsi |
|-----------|---------|
| HTML5 | Struktur halaman |
| TailwindCSS | Styling responsive |
| Vanilla JS | Interaktivitas |
| Fetch API | HTTP requests |

### Keamanan
- Helmet.js untuk security headers
- Express Rate Limit untuk DDoS protection
- XSS-Clean untuk XSS prevention
- HPP untuk parameter pollution protection
- CORS terkonefigurasi

## 📋 Prasyarat

Sebelum menjalankan project, pastikan Anda memiliki:

- Node.js (v14 atau lebih baru)
- PostgreSQL (v13 atau lebih baru)
- npm atau yarn package manager
- Git
- Payment Gateway API key (Midtrans/Xendit/etc)
- Supplier API key (Digiflazz/VCGamers/etc)

## 🚀 Instalasi

### 1. Clone Repository

```bash
git clone https://github.com/yourusername/topup-game.git
cd topup-game
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Setup Database

```bash
# Login ke PostgreSQL
sudo -u postgres psql

# Jalankan script database
\i database/schema.sql

# Atau langsung dari terminal
psql -U postgres -f database/schema.sql
```

### 4. Konfigurasi Environment

Buat file `.env` di root directory:

```env
# Server Configuration
NODE_ENV=production
PORT=3000
HOST=localhost

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=topup_game
DB_USER=postgres
DB_PASSWORD=your_secure_password_here
DB_POOL_MAX=20
DB_POOL_IDLE=30000

# JWT Security
JWT_SECRET=your_super_secure_jwt_secret_key_at_least_32_chars_long
JWT_REFRESH_SECRET=your_secure_refresh_token_secret_key
JWT_EXPIRES_IN=1h
JWT_REFRESH_EXPIRES_IN=7d

# Session Security
SESSION_SECRET=your_session_secret_key_for_express_session
SESSION_MAX_AGE=3600000

# API Keys - Payment Gateway
PAYMENT_GATEWAY=midtrans  # or xendit, etc
PAYMENT_API_KEY=your_payment_api_key_here
PAYMENT_API_URL=https://api.midtrans.com/v2
PAYMENT_MERCHANT_ID=your_merchant_id

# API Keys - Game Supplier
SUPPLIER_API_KEY=your_supplier_api_key_here
SUPPLIER_API_URL=https://api.digiflazz.com/v1
SUPPLIER_USERNAME=your_supplier_username

# Security Configuration
RATE_LIMIT_WINDOW_MS=900000  # 15 minutes
RATE_LIMIT_MAX_REQUESTS=100
ALLOWED_ORIGINS=http://localhost:3000,https://yourdomain.com

# Email Configuration (Optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password

# Logging
LOG_LEVEL=info
LOG_DIRECTORY=./logs
```

### 5. Setup Database Tables (Manual jika diperlukan)

```sql
-- Buat admin user pertama
INSERT INTO users (username, email, password_hash, role, balance, is_active) 
VALUES (
    'admin', 
    'admin@example.com', 
    '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYqYQ8ZwZqW', -- password: Admin@123
    'admin', 
    0, 
    true
);

-- Insert sample products
INSERT INTO products (game_name, item_name, price, supplier_price, stock, description, is_active) VALUES
('Mobile Legends', '5 Diamonds', 5000, 4500, 999, '5 Diamonds for Mobile Legends', true),
('Mobile Legends', '50 Diamonds', 45000, 42000, 999, '50 Diamonds + Bonus', true),
('Free Fire', '10 Diamonds', 10000, 9000, 999, '10 Diamonds for Free Fire', true),
('PUBG Mobile', '60 UC', 15000, 13500, 999, '60 Unknown Cash', true);
```

### 6. Jalankan Aplikasi

```bash
# Development mode
npm run dev

# Production mode
npm start

# Dengan nodemon (auto restart)
npm run dev:watch
```

### 7. Akses Aplikasi

- **User Website**: `http://localhost:3000`
- **Admin Panel**: `http://localhost:3000/admin.html`
- **API Documentation**: `http://localhost:3000/api-docs`

## 📁 Struktur Project

```
topup-game/
│
├── backend/
│   ├── config/
│   │   ├── database.js          # Database connection pool
│   │   └── auth.js              # Auth configuration
│   │
│   ├── middleware/
│   │   ├── auth.js              # JWT authentication
│   │   ├── validation.js        # Input validation
│   │   └── security.js          # Security middleware
│   │
│   ├── controllers/
│   │   ├── authController.js    # Authentication logic
│   │   ├── transactionController.js
│   │   ├── productController.js
│   │   └── adminController.js
│   │
│   ├── models/
│   │   ├── User.js
│   │   ├── Transaction.js
│   │   └── Product.js
│   │
│   ├── routes/
│   │   ├── auth.js
│   │   ├── transactions.js
│   │   ├── products.js
│   │   └── admin.js
│   │
│   ├── services/
│   │   ├── paymentService.js    # Payment gateway integration
│   │   └── supplierService.js   # Game supplier API
│   │
│   ├── utils/
│   │   └── security.js          # Security utilities
│   │
│   └── server.js                # Main server file
│
├── public/
│   ├── index.html               # User homepage
│   ├── admin.html               # Admin panel
│   ├── css/
│   │   └── style.css
│   └── js/
│       ├── main.js              # User frontend logic
│       ├── admin.js             # Admin panel logic
│       └── api.js               # API wrapper
│
├── database/
│   └── schema.sql               # Database schema
│
├── logs/                        # Application logs
├── .env                         # Environment variables
├── .gitignore
├── package.json
└── README.md
```

## 🔌 API Documentation

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
    "username": "john_doe",
    "email": "john@example.com",
    "password": "SecurePass123!"
}

Response:
{
    "message": "Registration successful",
    "user": {
        "id": 1,
        "username": "john_doe",
        "email": "john@example.com",
        "role": "user"
    },
    "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
    "username": "john_doe",
    "password": "SecurePass123!"
}

Response:
{
    "message": "Login successful",
    "user": {
        "id": 1,
        "username": "john_doe",
        "role": "user",
        "balance": 100000
    },
    "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

#### Logout
```http
POST /api/auth/logout
Authorization: Bearer <token>

Response:
{
    "message": "Logout successful"
}
```

### Transaction Endpoints

#### Create Transaction
```http
POST /api/transactions
Authorization: Bearer <token>
Content-Type: application/json

{
    "productId": 1,
    "customerData": {
        "userId": "12345678",
        "serverId": "1234"
    }
}

Response:
{
    "message": "Transaction created successfully",
    "transaction": {
        "id": 1,
        "transaction_id": "TXN-1640995200000-abc123",
        "amount": 5000,
        "payment_status": "pending",
        "supplier_status": "pending"
    }
}
```

#### Get Transaction History
```http
GET /api/transactions?page=1&limit=10
Authorization: Bearer <token>

Response:
{
    "transactions": [
        {
            "transaction_id": "TXN-1640995200000-abc123",
            "game_name": "Mobile Legends",
            "amount": 5000,
            "payment_status": "completed",
            "created_at": "2024-01-01T00:00:00Z"
        }
    ],
    "pagination": {
        "page": 1,
        "limit": 10,
        "total": 25
    }
}
```

#### Check Transaction Status
```http
GET /api/transactions/:transactionId
Authorization: Bearer <token>

Response:
{
    "transaction_id": "TXN-1640995200000-abc123",
    "payment_status": "completed",
    "supplier_status": "completed",
    "customer_data": {
        "userId": "12345678"
    }
}
```

### Product Endpoints

#### Get All Products
```http
GET /api/products?game=Mobile%20Legends

Response:
[
    {
        "id": 1,
        "game_name": "Mobile Legends",
        "item_name": "5 Diamonds",
        "price": 5000,
        "description": "5 Diamonds for Mobile Legends",
        "is_active": true
    }
]
```

### Admin Endpoints (require admin role)

#### Get Dashboard Stats
```http
GET /api/admin/stats
Authorization: Bearer <admin_token>

Response:
{
    "totalUsers": 150,
    "totalTransactions": 1250,
    "totalRevenue": 6250000,
    "pendingTransactions": 5,
    "recentTransactions": [...]
}
```

#### Get All Transactions
```http
GET /api/admin/transactions?status=completed&page=1&limit=20
Authorization: Bearer <admin_token>

Response:
{
    "transactions": [...],
    "total": 1250,
    "page": 1,
    "totalPages": 63
}
```

#### Create Product
```http
POST /api/admin/products
Authorization: Bearer <admin_token>
Content-Type: application/json

{
    "game_name": "Mobile Legends",
    "item_name": "100 Diamonds",
    "price": 85000,
    "supplier_price": 80000,
    "stock": 1000,
    "description": "100 Diamonds + Bonus"
}

Response:
{
    "message": "Product created successfully",
    "product": {...}
}
```

#### Update User Balance
```http
PUT /api/admin/users/:userId/balance
Authorization: Bearer <admin_token>
Content-Type: application/json

{
    "amount": 100000,
    "operation": "add"  // or "subtract"
}

Response:
{
    "message": "Balance updated successfully",
    "newBalance": 150000
}
```

## 🔒 Penjelasan Sistem Keamanan

### 1. Autentikasi & Authorisasi
```javascript
// JWT dengan expiry short time
const token = jwt.sign({ userId }, JWT_SECRET, { expiresIn: '1h' });

// Refresh token untuk rotasi token
const refreshToken = jwt.sign({ userId }, REFRESH_SECRET, { expiresIn: '7d' });

// Token blacklisting untuk logout
await pool.query('INSERT INTO token_blacklist (token) VALUES ($1)', [token]);
```

### 2. Proteksi SQL Injection
```javascript
// Semua query menggunakan parameterized
const result = await pool.query(
    'SELECT * FROM users WHERE id = $1 AND username = $2',
    [userId, username]
);
```

### 3. XSS Prevention
- Input sanitization untuk semua user input
- Output encoding di frontend
- CSP headers untuk mencegah script injection

### 4. Password Security
```javascript
// Bcrypt dengan salt rounds 12
const saltRounds = 12;
const hash = await bcrypt.hash(password, saltRounds);

// Verifikasi dengan timing-safe comparison
const isValid = await bcrypt.compare(password, hash);
```

### 5. Rate Limiting
```javascript
// Limit per IP
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 menit
    max: 100, // 100 request
    skipSuccessfulRequests: true
});
```

### 6. Security Headers
```javascript
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            scriptSrc: ["'self'"],
            imgSrc: ["'self'", "data:", "https:"],
        }
    },
    hsts: {
        maxAge: 31536000,
        includeSubDomains: true
    }
}));
```

## 📊 Database Schema

### Users Table
```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'user',
    balance DECIMAL(15,2) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP,
    is_active BOOLEAN DEFAULT true
);
```

### Transactions Table
```sql
CREATE TABLE transactions (
    id SERIAL PRIMARY KEY,
    transaction_id VARCHAR(50) UNIQUE NOT NULL,
    user_id INT REFERENCES users(id),
    product_id INT REFERENCES products(id),
    amount DECIMAL(15,2) NOT NULL,
    payment_status VARCHAR(30) DEFAULT 'pending',
    supplier_status VARCHAR(30) DEFAULT 'pending',
    customer_data JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## 🚦 Testing

### Unit Testing
```bash
# Install testing dependencies
npm install --save-dev jest supertest

# Run tests
npm test

# Run with coverage
npm run test:coverage
```

### Contoh Test Case
```javascript
describe('Authentication', () => {
    test('User should register successfully', async () => {
        const res = await request(app)
            .post('/api/auth/register')
            .send({
                username: 'testuser',
                email: 'test@example.com',
                password: 'Test@123456'
            });
        expect(res.statusCode).toBe(201);
        expect(res.body).toHaveProperty('token');
    });
});
```

## 🚢 Deployment

### Deployment ke Production

#### 1. Server Preparation (Ubuntu 20.04+)
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 14+
curl -fsSL https://deb.nodesource.com/setup_14.x | sudo -E bash -
sudo apt install -y nodejs

# Install PostgreSQL
sudo apt install postgresql postgresql-contrib -y

# Install PM2
npm install -g pm2

# Install Nginx
sudo apt install nginx -y
```

#### 2. Configure PostgreSQL
```bash
sudo -u postgres psql
CREATE DATABASE topup_game;
CREATE USER topup_user WITH PASSWORD 'strong_password';
GRANT ALL PRIVILEGES ON DATABASE topup_game TO topup_user;
```

#### 3. Deploy Application
```bash
# Clone repository
git clone https://github.com/yourusername/topup-game.git
cd topup-game

# Install dependencies
npm install --production

# Setup environment
cp .env.example .env
nano .env  # Edit with production values

# Run migrations
node database/migrate.js

# Start with PM2
pm2 start backend/server.js --name topup-game
pm2 save
pm2 startup
```

#### 4. Configure Nginx
```nginx
server {
    listen 80;
    server_name yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com;

    ssl_certificate /etc/ssl/certs/yourdomain.crt;
    ssl_certificate_key /etc/ssl/private/yourdomain.key;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

#### 5. SSL Certificate (Let's Encrypt)
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

#### 6. Monitoring Setup
```bash
# PM2 monitoring
pm2 monit

# Log viewing
pm2 logs topup-game

# Setup log rotation
pm2 install pm2-logrotate
```

## 📈 Monitoring & Logging

### Application Logs
```javascript
// Log format
{
    timestamp: "2024-01-01T00:00:00.000Z",
    level: "info",
    message: "Transaction completed",
    userId: 123,
    transactionId: "TXN-123",
    ip: "192.168.1.1"
}
```

### Metrics to Monitor
- **Transaction success rate**
- **Average response time**
- **Error rate per endpoint**
- **Active users per hour**
- **Revenue per game**
- **Payment gateway latency**

## 🐛 Troubleshooting

### Common Issues & Solutions

#### Database Connection Error
```bash
# Check PostgreSQL status
sudo systemctl status postgresql

# Test connection
psql -U postgres -h localhost -d topup_game

# Fix permission
sudo -u postgres psql -c "ALTER USER topup_user WITH PASSWORD 'new_password';"
```

#### JWT Token Error
```javascript
// Token expired - implement refresh
if (err.name === 'TokenExpiredError') {
    const newToken = await refreshTokens(refreshToken);
    return res.json({ token: newToken });
}
```

#### Payment Gateway Timeout
```javascript
// Implement retry logic
async function processPaymentWithRetry(data, maxRetries = 3) {
    for (let i = 0; i < maxRetries; i++) {
        try {
            return await processPayment(data);
        } catch (err) {
            if (i === maxRetries - 1) throw err;
            await sleep(Math.pow(2, i) * 1000);
        }
    }
}
```

## 🔄 Maintenance

### Daily Tasks
- [ ] Check error logs
- [ ] Monitor transaction success rate
- [ ] Verify payment gateway status
- [ ] Check database backups

### Weekly Tasks
- [ ] Review security logs
- [ ] Update product prices if needed
- [ ] Check supplier API changes
- [ ] Clear old logs

### Monthly Tasks
- [ ] Update dependencies
- [ ] Security audit
- [ ] Performance optimization
- [ ] Database optimization (VACUUM, ANALYZE)

## 🤝 Kontribusi

1. Fork repository
2. Buat branch fitur (`git checkout -b feature/AmazingFeature`)
3. Commit perubahan (`git commit -m 'Add some AmazingFeature'`)
4. Push ke branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

### Coding Standards
- Gunakan ESLint dengan konfigurasi StandardJS
- Tulis komentar untuk fungsi kompleks
- Unit test untuk semua endpoint kritis
- Dokumentasi API untuk endpoint baru

## 📞 Support

- **Documentation**: [Wiki Page](https://github.com/yourusername/topup-game/wiki)
- **Issues**: [GitHub Issues](https://github.com/yourusername/topup-game/issues)
- **Email**: support@topupgame.com
- **Discord**: [Join our Discord](https://discord.gg/topupgame)

## 📜 License

Distributed under the MIT License. See `LICENSE` file for more information.

## 🙏 Acknowledgements

- [Express.js](https://expressjs.com/)
- [PostgreSQL](https://www.postgresql.org/)
- [TailwindCSS](https://tailwindcss.com/)
- [JWT](https://jwt.io/)
- [Midtrans](https://midtrans.com/)
- [Digiflazz](https://digiflazz.com/)

---

**Made with Notepad++ & VSCode by ReadLoud**

*Untuk keamanan maksimal, selalu gunakan HTTPS di production dan jangan pernah commit file .env ke repository.*
