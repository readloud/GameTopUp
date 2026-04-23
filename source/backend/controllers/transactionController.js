const pool = require('../config/database');
const { v4: uuidv4 } = require('uuid');
const paymentService = require('../services/paymentService');
const supplierService = require('../services/supplierService');

class TransactionController {
    async createTransaction(req, res) {
        const { productId, customerData } = req.body;
        const userId = req.user.id;
        
        const client = await pool.connect();
        
        try {
            await client.query('BEGIN');
            
            // Get product details
            const product = await client.query(
                'SELECT * FROM products WHERE id = $1 AND is_active = true',
                [productId]
            );
            
            if (product.rows.length === 0) {
                await client.query('ROLLBACK');
                return res.status(404).json({ error: 'Product not found' });
            }
            
            const productData = product.rows[0];
            
            // Check user balance
            const user = await client.query(
                'SELECT balance FROM users WHERE id = $1',
                [userId]
            );
            
            if (user.rows[0].balance < productData.price) {
                await client.query('ROLLBACK');
                return res.status(400).json({ error: 'Insufficient balance' });
            }
            
            // Generate transaction ID
            const transactionId = `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
            
            // Create transaction record
            const transaction = await client.query(
                `INSERT INTO transactions (transaction_id, user_id, product_id, amount, customer_data, payment_status, supplier_status)
                 VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
                [transactionId, userId, productId, productData.price, customerData, 'pending', 'pending']
            );
            
            // Deduct user balance
            await client.query(
                'UPDATE users SET balance = balance - $1 WHERE id = $2',
                [productData.price, userId]
            );
            
            await client.query('COMMIT');
            
            // Process payment (integrate with payment gateway)
            const paymentResult = await paymentService.processPayment({
                transactionId,
                amount: productData.price,
                userId,
                productId
            });
            
            if (paymentResult.success) {
                // Update transaction status
                await pool.query(
                    'UPDATE transactions SET payment_status = $1 WHERE transaction_id = $2',
                    ['completed', transactionId]
                );
                
                // Process supplier delivery
                await supplierService.processOrder({
                    transactionId,
                    productId,
                    customerData,
                    supplierPrice: productData.supplier_price
                });
            }
            
            res.status(201).json({
                message: 'Transaction created successfully',
                transaction: transaction.rows[0],
                payment: paymentResult
            });
            
        } catch (err) {
            await client.query('ROLLBACK');
            console.error('Transaction error:', err);
            res.status(500).json({ error: 'Transaction failed' });
        } finally {
            client.release();
        }
    }
    
    async getTransactionHistory(req, res) {
        const userId = req.user.id;
        const { page = 1, limit = 10 } = req.query;
        const offset = (page - 1) * limit;
        
        try {
            const transactions = await pool.query(
                `SELECT t.*, p.game_name, p.item_name 
                 FROM transactions t
                 JOIN products p ON t.product_id = p.id
                 WHERE t.user_id = $1
                 ORDER BY t.created_at DESC
                 LIMIT $2 OFFSET $3`,
                [userId, limit, offset]
            );
            
            const total = await pool.query(
                'SELECT COUNT(*) FROM transactions WHERE user_id = $1',
                [userId]
            );
            
            res.json({
                transactions: transactions.rows,
                pagination: {
                    page: parseInt(page),
                    limit: parseInt(limit),
                    total: parseInt(total.rows[0].count)
                }
            });
        } catch (err) {
            console.error('Get history error:', err);
            res.status(500).json({ error: 'Failed to get transaction history' });
        }
    }
    
    async getTransactionStatus(req, res) {
        const { transactionId } = req.params;
        const userId = req.user.id;
        
        try {
            const transaction = await pool.query(
                `SELECT t.*, p.game_name, p.item_name 
                 FROM transactions t
                 JOIN products p ON t.product_id = p.id
                 WHERE t.transaction_id = $1 AND t.user_id = $2`,
                [transactionId, userId]
            );
            
            if (transaction.rows.length === 0) {
                return res.status(404).json({ error: 'Transaction not found' });
            }
            
            res.json(transaction.rows[0]);
        } catch (err) {
            console.error('Get status error:', err);
            res.status(500).json({ error: 'Failed to get transaction status' });
        }
    }
}

module.exports = new TransactionController();