import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser } from '../store/slices/authSlice';
import { motion } from 'framer-motion';

// Hardcoded mock users for testing
const MOCK_USERS = [
    { _id: '64a1b2c3d4e5f6a7b8c9d0e1', username: 'ProGamerHost', role: 'host', credits: 0 },
    { _id: '64a1b2c3d4e5f6a7b8c9d0e2', username: 'SuperFan99', role: 'viewer', credits: 500 },
    { _id: '64a1b2c3d4e5f6a7b8c9d0e3', username: 'MegaSupporter', role: 'viewer', credits: 1000 },
];

export default function Home() {
    const dispatch = useDispatch();
    const [selectedUser, setSelectedUser] = useState(MOCK_USERS[0]);

    const handleLogin = (e) => {
        e.preventDefault();
        dispatch(loginUser(selectedUser._id));
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
            <motion.div
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.4 }}
                className="glass-panel"
                style={{ padding: '2.5rem', width: '100%', maxWidth: '400px', textAlign: 'center' }}
            >
                <h1 className="text-gradient" style={{ fontSize: '2rem', marginBottom: '1rem', fontWeight: '700' }}>
                    Welcome Back
                </h1>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
                    Select a mock user to continue.
                </p>

                <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div style={{ textAlign: 'left' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                            Select User Profile
                        </label>
                        <select
                            className="input-field"
                            value={selectedUser._id}
                            onChange={(e) => setSelectedUser(MOCK_USERS.find(u => u._id === e.target.value))}
                        >
                            {MOCK_USERS.map(user => (
                                <option key={user._id} value={user._id}>
                                    {user.username} ({user.role}) - 🪙 {user.credits}
                                </option>
                            ))}
                        </select>
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                        Enter Platform
                    </button>
                </form>
            </motion.div>
        </div>
    );
}
