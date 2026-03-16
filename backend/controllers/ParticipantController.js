const Session = require('../models/Session');
const User = require('../models/User');
const AppError = require('../utils/AppError');

exports.joinSession = async (req, res) => {
    const { id } = req.params;
    const { userId } = req.body;

    const session = await Session.findById(id);
    if (!session || session.status === 'ended') {
        throw new AppError('Session not found or already ended', 404);
    }

    if (session.activeViewers.includes(userId)) {
        throw new AppError('User already in session', 400);
    }

    const updatedSession = await Session.findByIdAndUpdate(
        id,
        {
            $addToSet: { activeViewers: userId },
            $inc: { totalViewers: 1 }
        },
        { new: true }
    );

    res.status(200).json({ message: 'Joined session successfully', session: updatedSession });
};

exports.leaveSession = async (req, res) => {
    const { id } = req.params;
    const { userId } = req.body;

    const session = await Session.findOneAndUpdate(
        { _id: id, activeViewers: userId },
        { $pull: { activeViewers: userId } },
        { new: true }
    );

    if (!session) {
        throw new AppError('User not found in this session or session invalid', 404);
    }

    res.status(200).json({ message: 'Left session successfully', session });
};

exports.getActiveViewers = async (req, res) => {
    const { id } = req.params;
    const session = await Session.findById(id).populate('activeViewers', 'username credits');
    if (!session) {
        throw new AppError('Session not found', 404);
    }

    res.status(200).json({ activeViewers: session.activeViewers });
};
