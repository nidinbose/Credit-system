import { User } from 'lucide-react';

export default function UserList({ viewers }) {
    if (!viewers || viewers.length === 0) {
        return (
            <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                No viewers have joined yet.
            </div>
        );
    }

    return (
        <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
            {viewers.map((viewer) => (
                <div
                    key={viewer._id}
                    style={{
                        display: 'flex', alignItems: 'center', gap: '1rem',
                        padding: '1rem', borderBottom: '1px solid var(--glass-border)'
                    }}
                >
                    <div style={{
                        width: '40px', height: '40px', borderRadius: '50%',
                        background: 'var(--bg-tertiary)', display: 'flex',
                        alignItems: 'center', justifyContent: 'center'
                    }}>
                        <User size={20} color="var(--accent-secondary)" />
                    </div>
                    <div>
                        <div style={{ fontWeight: '600' }}>{viewer.username}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Viewer</div>
                    </div>
                </div>
            ))}
        </div>
    );
}
