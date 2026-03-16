import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
    getSessionStats, joinSession, leaveSession,
    getActiveViewers, endSession, clearSessionState
} from '../store/slices/sessionSlice';
import UserList from '../components/UserList';
import TransactionModal from '../components/TransactionModal';
import ChatBox from '../components/ChatBox';
import { Users, Clock, LogOut, VideoOff, LayoutDashboard, Gift } from 'lucide-react';
import { motion } from 'framer-motion';
import { io } from 'socket.io-client';

export default function LiveSession() {
    const { id } = useParams();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { user } = useSelector((state) => state.auth);
    const { currentSession, activeViewers, loading, error } = useSelector((state) => state.session);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Initial load and polling setup
    useEffect(() => {
        const fetchData = () => {
            dispatch(getSessionStats(id));
            dispatch(getActiveViewers(id));
        };

        fetchData(); // Fetch immediately once

        // Poll every 5 seconds for updates
        const intervalId = setInterval(fetchData, 5000);

        return () => clearInterval(intervalId);
    }, [id, dispatch]);

    // Join session if viewer
    useEffect(() => {
        if (user.role === 'viewer') {
            dispatch(joinSession({ sessionId: id, userId: user._id }));

            return () => {
                dispatch(leaveSession({ sessionId: id, userId: user._id }));
            };
        }
    }, [id, user, dispatch]);

    // Listen for real-time credit updates to sync the total credits UI instantly
    useEffect(() => {
        const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';
        const socket = io(socketUrl);
        socket.emit('join_session', id);

        socket.on('credit_received', (data) => {
            // Re-fetch stats instantly when someone sends credits
            dispatch(getSessionStats(id));
        });

        return () => socket.disconnect();
    }, [id, dispatch]);

    if (loading && !currentSession) {
        return <div style={{ textAlign: 'center', marginTop: '4rem' }}>Loading session...</div>;
    }

    if (error || !currentSession) {
        return (
            <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', maxWidth: '500px', margin: '4rem auto' }}>
                <h2 style={{ color: 'var(--accent-danger)', marginBottom: '1rem' }}>Session Error</h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>{error || 'Session not found'}</p>
                <button onClick={() => navigate('/dashboard')} className="btn btn-secondary">
                    <LayoutDashboard size={18} /> Back to Dashboard
                </button>
            </div>
        );
    }

    const isHost = user._id === currentSession.host._id;

    const handleEndSession = async () => {
        if (window.confirm('Are you sure you want to end this stream?')) {
            await dispatch(endSession(id));
            dispatch(clearSessionState());
            navigate('/dashboard');
        }
    };

    const handleLeaveSession = async () => {
        await dispatch(leaveSession({ sessionId: id, userId: user._id }));
        dispatch(clearSessionState());
        navigate('/dashboard');
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, staggerChildren: 0.1 }}
            style={{ display: 'flex', flexDirection: 'column', gap: '2rem', height: '100%' }}
        >
            <motion.header
                initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
                className="glass-panel"
                style={{ padding: '1.5rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
            >
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                        <span className={`badge ${currentSession.status === 'active' ? 'badge-active' : 'badge-ended'}`}>
                            {currentSession.status === 'active' ? 'LIVE' : 'ENDED'}
                        </span>
                        <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>
                            {currentSession.host.username}'s Stream
                        </h1>
                    </div>
                    <div style={{ display: 'flex', gap: '1.5rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Clock size={16} />
                            Started: {new Date(currentSession.startTime).toLocaleTimeString()}
                        </span>
                        <span>Session ID: {id}</span>
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem' }}>
                    {isHost ? (
                        <button
                            onClick={handleEndSession}
                            className="btn btn-danger"
                            disabled={currentSession.status === 'ended'}
                        >
                            <VideoOff size={18} /> End Stream
                        </button>
                    ) : (
                        <>
                            {currentSession.status === 'active' && (
                                <button onClick={() => setIsModalOpen(true)} className="btn btn-primary" style={{ background: 'linear-gradient(135deg, var(--accent-secondary), #0284c7)' }}>
                                    <Gift size={18} /> Send Support
                                </button>
                            )}
                            <button onClick={handleLeaveSession} className="btn btn-secondary">
                                <LogOut size={18} /> Leave
                            </button>
                        </>
                    )}
                </div>
            </motion.header>

            <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 300px 350px', gap: '1.5rem', flex: 1, paddingBottom: '2rem' }}>
                <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#000', borderRadius: 'var(--radius-lg)', overflow: 'hidden', minHeight: '500px' }}>
                    {currentSession.status === 'active' ? (
                        <div style={{ textAlign: 'center' }}>
                            <div className="animate-pulse text-gradient" style={{ fontSize: '4rem', marginBottom: '1rem' }}>📹</div>
                            <p style={{ color: 'var(--text-secondary)' }}>Video stream placeholder</p>
                        </div>
                    ) : (
                        <div style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
                            <h2>Stream has ended</h2>
                            <p style={{ marginTop: '0.5rem' }}>Duration: {currentSession.duration} seconds</p>
                            <p>Total Credits Earned: {currentSession.totalCredits}</p>
                        </div>
                    )}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div className="glass-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                        <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 style={{ fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <Users size={20} color="var(--accent-primary)" /> Participants
                            </h3>
                            <span className="badge" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)' }}>
                                {currentSession.totalViewers} Total
                            </span>
                        </div>

                        <UserList viewers={activeViewers} />
                    </div>

                    <div className="glass-panel" style={{ padding: '1.5rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ color: 'var(--text-secondary)' }}>Credits Received</span>
                            <span className="text-gradient" style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>
                                {currentSession.totalCredits}
                            </span>
                        </div>
                    </div>
                </div>

                <ChatBox sessionId={id} />
            </motion.div>

            <TransactionModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                hostId={currentSession.host._id}
                sessionId={id}
            />
        </motion.div>
    );
}
