const express = require('express');
const router = express.Router();
const { sendCredits } = require('../controllers/TransactionController');
const { validateSendCredits } = require('../middleware/validationMiddleware');

router.post('/send', validateSendCredits, sendCredits);

module.exports = router;
