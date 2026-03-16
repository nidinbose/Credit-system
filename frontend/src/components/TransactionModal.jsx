import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { sendCredits, resetTransactionStatus } from '../store/slices/sessionSlice';
import { deductCredits } from '../store/slices/authSlice';
import { Gift, X } from 'lucide-react';

export default function TransactionModal({ isOpen, onClose, hostId, sessionId }) {
    const [amount, setAmount] = useState('');
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);
    const { transactionStatus, transactionError } = useSelector((state) => state.session);

    useEffect(() => {
        if (transactionStatus === 'succeeded') {
            dispatch(deductCredits(Number(amount)));
            setTimeout(() => {
                dispatch(resetTransactionStatus());
                onClose();
                setAmount('');
            }, 1500);
        }
    }, [transactionStatus, dispatch, onClose, amount]);

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        const numAmount = Number(amount);

        if (numAmount <= 0) return;
        if (numAmount > user.credits) {
            alert('Insufficient credits!');
            return;
        }

        dispatch(sendCredits({
            senderId: user._id,
            receiverId: hostId,
            sessionId,
            amount: numAmount
        }));
    };

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0, 0, 0, 0.7)', backdropFilter: 'blur(4px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }} className="animate-fade-in">
            <div className="glass-panel" style={{ padding: '2rem', width: '100%', maxWidth: '400px', position: 'relative' }}>
                <button
                    onClick={onClose}
                    style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
                >
                    <X size={24} />
                </button>

                <h3 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Gift size={24} color="var(--accent-primary)" /> Support the Host
                </h3>

                {transactionStatus === 'succeeded' ? (
                    <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--accent-success)' }}>
                        <div className="animate-pulse" style={{ fontSize: '3rem', marginBottom: '1rem' }}>🎉</div>
                        <h4 style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>Sent {amount} Credits!</h4>
                        <p style={{ color: 'var(--text-secondary)' }}>Thank you for supporting.</p>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                                Amount to send
                            </label>
                            <input
                                type="number"
                                min="1"
                                max={user.credits}
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                className="input-field"
                                placeholder="0"
                                required
                            />
                            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                                Available Balance: {user.credits} Credits
                            </p>
                        </div>

                        {transactionError && (
                            <div style={{ color: 'var(--accent-danger)', fontSize: '0.875rem' }}>
                                {transactionError}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={transactionStatus === 'loading'}
                        >
                            {transactionStatus === 'loading' ? 'Sending...' : 'Send Credits'}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}
