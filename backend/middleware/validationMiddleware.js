const { body, validationResult } = require('express-validator');
const AppError = require('../utils/AppError');

const validateRequest = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        const messages = errors.array().map(err => err.msg).join('. ');
        return next(new AppError(`Validation Error: ${messages}`, 400));
    }
    next();
};

const validateStartSession = [
    body('hostId').notEmpty().withMessage('hostId is required').isMongoId().withMessage('Invalid hostId format'),
    validateRequest,
];

const validateSendCredits = [
    body('senderId').notEmpty().withMessage('senderId is required').isMongoId().withMessage('Invalid senderId format'),
    body('sessionId').notEmpty().withMessage('sessionId is required').isMongoId().withMessage('Invalid sessionId format'),
    body('amount').notEmpty().withMessage('amount is required').isInt({ gt: 0 }).withMessage('amount must be a positive integer'),
    validateRequest,
];

const validateJoinSession = [
    body('userId').notEmpty().withMessage('userId is required').isMongoId().withMessage('Invalid userId format'),
    validateRequest,
];

module.exports = {
    validateStartSession,
    validateSendCredits,
    validateJoinSession,
};
