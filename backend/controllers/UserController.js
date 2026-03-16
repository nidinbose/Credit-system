const User = require('../models/User');
const AppError = require('../utils/AppError');

exports.getUserProfile = async (req, res) => {
    const { id } = req.params;
    const user = await User.findById(id);

    if (!user) {
        throw new AppError('User not found', 404);
    }

    res.status(200).json({ user });
};
