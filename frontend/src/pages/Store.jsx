import { motion } from 'framer-motion';

export default function Store() {
    return (
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: '2rem' }}>
            <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', maxWidth: '500px' }}>
                <h2 className="text-gradient" style={{ fontSize: '2rem', marginBottom: '1rem' }}>Credit Store</h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
                    This is a mock store. In a real application, you would integrate a payment gateway like Stripe here to let users buy more credits to support their favorite hosts.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <button className="btn btn-secondary" style={{ justifyContent: 'space-between' }}>
                        <span>500 Credits</span>
                        <span style={{ color: 'var(--accent-primary)', fontWeight: 'bold' }}>$4.99</span>
                    </button>
                    <button className="btn btn-secondary" style={{ justifyContent: 'space-between' }}>
                        <span>1200 Credits</span>
                        <span style={{ color: 'var(--accent-primary)', fontWeight: 'bold' }}>$9.99</span>
                    </button>
                    <button className="btn btn-primary" style={{ justifyContent: 'space-between', padding: '1rem' }}>
                        <span>3000 Credits (Best Value)</span>
                        <span style={{ fontWeight: 'bold' }}>$19.99</span>
                    </button>
                </div>

                <p style={{ marginTop: '2rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                    *Purchases are disabled in this demo.
                </p>
            </div>
        </motion.div>
    );
}
