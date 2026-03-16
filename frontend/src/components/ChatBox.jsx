import { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { format } from 'date-fns';
import { Send, Gift } from 'lucide-react';
import { useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';

export default function ChatBox({ sessionId }) {
    const { user } = useSelector((state) => state.auth);
    const [socket, setSocket] = useState(null);
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const messagesEndRef = useRef(null);

    useEffect(() => {
        // Connect to socket
        const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';
        const newSocket = io(socketUrl);
        setSocket(newSocket);

        newSocket.emit('join_session', sessionId);

        newSocket.on('receive_message', (message) => {
            setMessages((prev) => [...prev, message]);
        });

        newSocket.on('credit_received', (data) => {
            setMessages((prev) => [...prev, {
                type: 'credit',
                senderUsername: data.senderUsername,
                amount: data.amount,
                timestamp: data.timestamp
            }]);
        });

        return () => newSocket.disconnect();
    }, [sessionId]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = (e) => {
        e.preventDefault();
        if (input.trim() && socket) {
            const messageData = {
                type: 'chat',
                sessionId,
                senderId: user._id,
                senderUsername: user.username,
                text: input.trim(),
                timestamp: new Date().toISOString()
            };
            socket.emit('send_message', messageData);
            setInput('');
        }
    };

    return (
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', height: '100%', maxHeight: '600px', overflow: 'hidden' }}>
            <div style={{ padding: '1rem', borderBottom: '1px solid var(--glass-border)', background: 'rgba(0,0,0,0.2)' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>Live Chat & Events</h3>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <AnimatePresence>
                    {messages.map((msg, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            style={{
                                padding: '0.75rem',
                                borderRadius: 'var(--radius-md)',
                                background: msg.type === 'credit' ? 'rgba(245, 158, 11, 0.15)' : 'var(--bg-tertiary)',
                                border: msg.type === 'credit' ? '1px solid rgba(245, 158, 11, 0.3)' : '1px solid var(--glass-border)',
                                alignSelf: msg.senderId === user._id ? 'flex-end' : 'flex-start',
                                maxWidth: '85%'
                            }}
                        >
                            {msg.type === 'credit' ? (
                                <div style={{ color: 'var(--accent-warning)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <Gift size={20} />
                                    <span><b>{msg.senderUsername}</b> sent {msg.amount} credits!</span>
                                </div>
                            ) : (
                                <div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem', gap: '1rem' }}>
                                        <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: msg.senderId === user._id ? 'var(--accent-primary)' : 'var(--text-secondary)' }}>
                                            {msg.senderUsername}
                                        </span>
                                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                                            {format(new Date(msg.timestamp), 'HH:mm')}
                                        </span>
                                    </div>
                                    <p style={{ fontSize: '0.9rem', wordBreak: 'break-word', color: 'var(--text-primary)' }}>{msg.text}</p>
                                </div>
                            )}
                        </motion.div>
                    ))}
                </AnimatePresence>
                <div ref={messagesEndRef} />
            </div>

            <form onSubmit={handleSend} style={{ display: 'flex', padding: '1rem', borderTop: '1px solid var(--glass-border)', gap: '0.5rem', background: 'rgba(0,0,0,0.2)' }}>
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Type a message..."
                    className="input-field"
                    style={{ flex: 1 }}
                />
                <button type="submit" className="btn btn-primary" style={{ padding: '0.5rem 1rem' }} disabled={!input.trim()}>
                    <Send size={18} />
                </button>
            </form>
        </div>
    );
}
