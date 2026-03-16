const express = require('express');
const router = express.Router();

const { startSession, endSession, getSessionStats, getHostActiveSession } = require('../controllers/SessionController');
const { joinSession, leaveSession, getActiveViewers } = require('../controllers/ParticipantController');
const { validateStartSession, validateJoinSession } = require('../middleware/validationMiddleware');

// Session Core
router.get('/host/:hostId/active', getHostActiveSession);
router.post('/start', validateStartSession, startSession);
router.post('/:id/end', endSession);
router.get('/:id/stats', getSessionStats);

// Participants
router.post('/:id/join', validateJoinSession, joinSession);
router.post('/:id/leave', leaveSession);
router.get('/:id/active-viewers', getActiveViewers);

module.exports = router;
