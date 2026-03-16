const Session = require('../models/Session');
const AppError = require('../utils/AppError');

exports.startSession = async (req, res) => {
    const { hostId } = req.body;

    const existingSession = await Session.findOne({ host: hostId, status: 'active' });
    if (existingSession) {
        throw new AppError('Host already has an active session.', 400);
    }

    try {
        const newSession = new Session({ host: hostId });
        await newSession.save();
        res.status(201).json({ message: 'Session started successfully', session: newSession });
    } catch (error) {
        if (error.code === 11000) {
            throw new AppError('Active session already exists for this host', 400);
        }
        throw error;
    }
};

exports.endSession = async (req, res) => {
    const { id } = req.params;

    const session = await Session.findById(id);
    if (!session) {
        throw new AppError('Session not found', 404);
    }
    if (session.status === 'inactive' || session.status === 'ended') {
        throw new AppError('Session already ended', 400);
    }

    const endTime = Date.now();
    const duration = Math.floor((endTime - new Date(session.startTime).getTime()) / 1000); // duration in seconds

    session.status = 'inactive';
    session.endTime = endTime;
    session.duration = duration;

    await session.save();

    res.status(200).json({ message: 'Session ended successfully', session });
};

exports.getHostActiveSession = async (req, res) => {
    const { hostId } = req.params;
    const session = await Session.findOne({ host: hostId, status: 'active' });
    res.status(200).json({ session });
};

exports.getSessionStats = async (req, res) => {
    const { id } = req.params;
    const session = await Session.findById(id).populate('host', 'username role');
    if (!session) {
        throw new AppError('Session not found', 404);
    }

    res.status(200).json({ session });
};
