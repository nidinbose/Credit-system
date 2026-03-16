import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { startSession, getSessionStats, fetchHostActiveSession, endSession } from '../store/slices/sessionSlice';
import { loginUser } from '../store/slices/authSlice';
import { useNavigate } from 'react-router-dom';
import { Play, Users, Clock, Coins, Activity, VideoOff } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Dashboard() {
    const { user } = useSelector((state) => state.auth);
    const { currentSession, loading, error } = useSelector((state) => state.session);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    useEffect(() => {
        if (user) {
            // Refresh user profile to get latest credits
            dispatch(loginUser(user._id));

            if (user.role === 'host') {
                dispatch(fetchHostActiveSession(user._id));
            }
        }
    }, [user?._id, dispatch]); // only trigger on mount or ID change, not full user object

    const handleStartSession = () => {
        dispatch(startSession(user._id)).then((action) => {
            if (action.payload && action.payload._id) {
                navigate(`/session/${action.payload._id}`);
            }
        });
    };

    const handleJoinSession = (e) => {
        e.preventDefault();
        const sessionId = e.target.sessionId.value;
        if (sessionId) navigate(`/session/${sessionId}`);
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}
        >
            <header style={{ borderBottom: '1px solid var(--glass-border)', paddingBottom: '1.5rem' }}>
                <h1 style={{ fontSize: '2.5rem', fontWeight: '700', marginBottom: '0.5rem' }}>Dashboard</h1>
                <p style={{ color: 'var(--text-secondary)' }}>Welcome back, {user.username}. Manage your streams here.</p>
            </header>

            {user.role === 'host' ? (
                <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
                    <motion.div whileHover={{ y: -5 }} className="glass-panel" style={{ padding: '2rem' }}>
                        <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Activity size={20} color="var(--accent-primary)" /> Control Panel
                        </h2>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                            You are currently logged in as a Host. Start your stream to let viewers join and interact.
                        </p>
                        {error && <div style={{ color: 'var(--accent-danger)', marginBottom: '1rem', fontSize: '0.875rem' }}>{error}</div>}

                        {currentSession?.status === 'active' ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                <div className="badge badge-active" style={{ alignSelf: 'flex-start' }}>Stream is LIVE</div>
                                <button
                                    className="btn btn-secondary"
                                    onClick={() => navigate(`/session/${currentSession._id}`)}
                                >
                                    Resume Session
                                </button>
                                <button
                                    className="btn btn-danger"
                                    onClick={() => dispatch(endSession(currentSession._id))}
                                    disabled={loading}
                                >
                                    <VideoOff size={18} /> End Abandoned Stream
                                </button>
                            </div>
                        ) : (
                            <button
                                className="btn btn-primary"
                                style={{ width: '100%' }}
                                onClick={handleStartSession}
                                disabled={loading}
                            >
                                <Play size={18} fill="currentColor" />
                                {loading ? 'Starting...' : 'Start New Live Session'}
                            </button>
                        )}
                    </motion.div>

                    <motion.div whileHover={{ y: -5 }} className="glass-panel" style={{ padding: '2rem' }}>
                        <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Coins size={20} color="var(--accent-warning)" /> Earnings Overview
                        </h2>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
                            <span style={{ fontSize: '2.5rem', fontWeight: '700', color: 'var(--text-primary)' }}>{user.credits}</span>
                            <span style={{ color: 'var(--text-secondary)', fontWeight: '500' }}>Total Credits Earned</span>
                        </div>
                    </motion.div>
                </section>
            ) : (
                <motion.section whileHover={{ scale: 1.01 }} className="glass-panel" style={{ padding: '2rem', maxWidth: '600px', margin: '0 auto', textAlign: 'center' }}>
                    <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Join a Live Session</h2>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
                        Enter the Session ID provided by your favorite host to join the stream and send them credits!
                    </p>
                    <form onSubmit={handleJoinSession} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <input
                            type="text"
                            name="sessionId"
                            placeholder="Paste Session ID here..."
                            className="input-field"
                            required
                        />
                        <button type="submit" className="btn btn-primary">
                            Join Stream
                        </button>
                    </form>
                </motion.section>
            )}
        </motion.div>
    );
}
