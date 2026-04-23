const { body, validationResult } = require('express-validator');

const validateRequest = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    next();
};

const userValidation = {
    register: [
        body('username')
            .trim()
            .isLength({ min: 3, max: 50 })
            .matches(/^[a-zA-Z0-9_]+$/)
            .withMessage('Username can only contain letters, numbers, and underscores'),
        body('email')
            .trim()
            .isEmail()
            .normalizeEmail(),
        body('password')
            .isLength({ min: 8 })
            .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
            .withMessage('Password must contain at least one uppercase, one lowercase, one number, and one special character'),
        validateRequest
    ],
    
    login: [
        body('username').trim().notEmpty(),
        body('password').notEmpty(),
        validateRequest
    ]
};

const transactionValidation = {
    create: [
        body('productId').isInt().withMessage('Valid product ID required'),
        body('customerData').isObject().withMessage('Customer data required'),
        body('customerData.userId').optional().isString().trim(),
        body('customerData.serverId').optional().isString().trim(),
        validateRequest
    ]
};

const productValidation = {
    create: [
        body('game_name').trim().notEmpty(),
        body('item_name').trim().notEmpty(),
        body('price').isFloat({ min: 0 }),
        body('stock').isInt({ min: 0 }),
        validateRequest
    ]
};

module.exports = { userValidation, transactionValidation, productValidation };