const axios = require('axios');
const pool = require('../config/database');

class PaymentService {
    constructor() {
        this.apiKey = process.env.PAYMENT_API_KEY;
        this.apiUrl = process.env.PAYMENT_API_URL;
    }
    
    async processPayment(paymentData) {
        try {
            // Example integration with payment gateway (e.g., Midtrans, Xendit)
            const response = await axios.post(`${this.apiUrl}/charge`, {
                transaction_id: paymentData.transactionId,
                amount: paymentData.amount,
                payment_method: paymentData.paymentMethod || 'balance',
                customer_details: {
                    user_id: paymentData.userId
                }
            }, {
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json'
                }
            });
            
            // Log payment attempt
            await pool.query(
                `INSERT INTO payment_logs (transaction_id, payment_gateway, request_data, response_data, status)
                 VALUES ($1, $2, $3, $4, $5)`,
                [paymentData.transactionId, 'payment_gateway', paymentData, response.data, response.data.status]
            );
            
            return {
                success: response.data.status === 'success',
                data: response.data,
                transactionId: paymentData.transactionId
            };
        } catch (err) {
            console.error('Payment processing error:', err);
            
            // Log failed payment
            await pool.query(
                `INSERT INTO payment_logs (transaction_id, payment_gateway, request_data, response_data, status)
                 VALUES ($1, $2, $3, $4, $5)`,
                [paymentData.transactionId, 'payment_gateway', paymentData, err.response?.data, 'failed']
            );
            
            return {
                success: false,
                error: err.message
            };
        }
    }
    
    async refundPayment(transactionId, amount) {
        try {
            const response = await axios.post(`${this.apiUrl}/refund`, {
                transaction_id: transactionId,
                amount: amount
            }, {
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`
                }
            });
            
            return response.data;
        } catch (err) {
            console.error('Refund error:', err);
            throw err;
        }
    }
}

module.exports = new PaymentService();