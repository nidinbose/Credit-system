const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
    host: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ['active', 'ended', 'inactive'], default: 'active' },
    startTime: { type: Date, default: Date.now },
    endTime: { type: Date, default: null },
    duration: { type: Number, default: 0 },
    activeViewers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    totalViewers: { type: Number, default: 0 },
    totalCredits: { type: Number, default: 0 }
}, { timestamps: true });

sessionSchema.index({ host: 1, status: 1 }, {
    unique: true,
    partialFilterExpression: { status: 'active' }
});

module.exports = mongoose.model('Session', sessionSchema);
