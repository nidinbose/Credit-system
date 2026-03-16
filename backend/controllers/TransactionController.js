const mongoose = require('mongoose');
const Transaction = require('../models/Transaction');
const User = require('../models/User');
const Session = require('../models/Session');
const AppError = require('../utils/AppError');

exports.sendCredits = async (req, res) => {
    let errorToThrow = null;

    try {
        const { senderId, receiverId, sessionId, amount } = req.body;

        if (amount <= 0) {
            throw new AppError('Amount must be greater than zero', 400);
        }

        const sender = await User.findById(senderId);
        const receiver = await User.findById(receiverId);
        const session = await Session.findById(sessionId);

        if (!sender || !receiver || !session) {
            throw new AppError('Sender, receiver, or session not found', 404);
        }

        if (session.status !== 'active') {
            throw new AppError('Cannot send credits to an ended session', 400);
        }

        if (sender.credits < amount) {
            throw new AppError('Insufficient credits', 400);
        }

        // Deduct from sender
        sender.credits -= amount;
        await sender.save();

        // Add to receiver
        receiver.credits += amount;
        await receiver.save();

        const transaction = new Transaction({
            sender: senderId,
            receiver: receiverId,
            session: sessionId,
            amount
        });
        await transaction.save();

        // Update total credits in the session
        session.totalCredits += amount;
        await session.save();

        // Broadcast the real-time credit event to the session room
        const io = req.app.get('io');
        if (io) {
            io.to(sessionId).emit('credit_received', {
                senderId: sender._id,
                senderUsername: sender.username,
                amount: amount,
                timestamp: new Date().toISOString()
            });
        }

        res.status(200).json({ message: 'Credits sent successfully', transaction });
    } catch (error) {
        errorToThrow = error;
    }

    if (errorToThrow) {
        throw errorToThrow;
    }
};
