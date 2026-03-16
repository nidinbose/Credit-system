import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../store/slices/authSlice';
import { LogOut, Coins, Video } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Navbar() {
    const { user, isAuthenticated } = useSelector((state) => state.auth);
    const dispatch = useDispatch();

    const handleLogout = () => {
        dispatch(logout());
    };

    return (
        <motion.nav
            initial={{ y: -50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="glass-panel"
            style={{
                position: 'sticky', top: 0, zIndex: 100,
                borderTop: 'none', borderLeft: 'none', borderRight: 'none', borderRadius: 0,
                padding: '1rem 0'
            }}
        >
            <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{ background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))', padding: '0.5rem', borderRadius: 'var(--radius-md)' }}>
                        <Video size={20} color="#fff" />
                    </div>
                    <span className="text-gradient" style={{ fontSize: '1.25rem', fontWeight: '700', letterSpacing: '-0.5px' }}>
                        LiveStream
                    </span>
                </Link>

                {isAuthenticated && user && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                                <span style={{ fontSize: '0.875rem', fontWeight: '600', color: 'var(--text-primary)' }}>{user.username}</span>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>{user.role}</span>
                            </div>
                            <div style={{
                                display: 'flex', alignItems: 'center', gap: '0.25rem',
                                background: 'rgba(245, 158, 11, 0.15)', padding: '0.35rem 0.75rem',
                                borderRadius: 'var(--radius-xl)', color: 'var(--accent-warning)',
                                border: '1px solid rgba(245, 158, 11, 0.3)'
                            }}>
                                <Coins size={14} />
                                <span style={{ fontWeight: '600', fontSize: '0.875rem' }}>{user.credits}</span>
                            </div>
                        </div>

                        <button onClick={handleLogout} className="btn btn-secondary" style={{ padding: '0.5rem 0.75rem' }}>
                            <LogOut size={16} />
                            <span style={{ display: 'none' }}>Logout</span>
                        </button>
                    </div>
                )}
            </div>
        </motion.nav>
    );
}
