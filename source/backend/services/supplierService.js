const axios = require('axios');
const pool = require('../config/database');

class SupplierService {
    constructor() {
        this.apiKey = process.env.SUPPLIER_API_KEY;
        this.apiUrl = process.env.SUPPLIER_API_URL;
    }
    
    async processOrder(orderData) {
        try {
            // Example integration with game supplier API (e.g., Digiflazz, VCGamers)
            const response = await axios.post(`${this.apiUrl}/order`, {
                transaction_id: orderData.transactionId,
                product_id: orderData.productId,
                customer_data: orderData.customerData,
                price: orderData.supplierPrice
            }, {
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json'
                }
            });
            
            if (response.data.status === 'success') {
                await pool.query(
                    'UPDATE transactions SET supplier_status = $1 WHERE transaction_id = $2',
                    ['completed', orderData.transactionId]
                );
            }
            
            return {
                success: true,
                data: response.data
            };
        } catch (err) {
            console.error('Supplier order error:', err);
            
            await pool.query(
                'UPDATE transactions SET supplier_status = $1 WHERE transaction_id = $2',
                ['failed', orderData.transactionId]
            );
            
            return {
                success: false,
                error: err.message
            };
        }
    }
    
    async checkOrderStatus(transactionId) {
        try {
            const response = await axios.get(`${this.apiUrl}/status/${transactionId}`, {
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`
                }
            });
            
            return response.data;
        } catch (err) {
            console.error('Check status error:', err);
            throw err;
        }
    }
}

module.exports = new SupplierService();