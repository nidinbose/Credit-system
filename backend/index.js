require('dotenv').config();
require('express-async-errors');

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');

const helmet = require('helmet');
const mongoSanitize = require('express-mongo-sanitize');
const hpp = require('hpp');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');

const errorHandler = require('./middleware/errorMiddleware');
const AppError = require('./utils/AppError');
const User = require('./models/User');
const sessionRoutes = require('./routes/sessionRoutes');
const transactionRoutes = require('./routes/transactionRoutes');
const userRoutes = require('./routes/userRoutes');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: process.env.FRONTEND_URL || 'http://localhost:5173',
        methods: ['GET', 'POST']
    }
});

app.set('io', io);
app.use(cors());
app.use(express.json());
app.use(helmet());
app.use(mongoSanitize());
app.use(hpp());
const limiter = rateLimit({
    max: 100000000,
    windowMs: 15 * 60 * 1000,
    message: 'Too many requests from this IP, please try again in 15 minutes!'
});
app.use('/api', limiter);
if (process.env.NODE_ENV !== 'production') {
    app.use(morgan('dev'));
}
app.use('/api/sessions', sessionRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/users', userRoutes);
app.all('*', (req, res, next) => {
    next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

app.use(errorHandler);
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/live-session-platform';

io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    socket.on('join_session', (sessionId) => {
        socket.join(sessionId);
        console.log(`User ${socket.id} joined session room: ${sessionId}`);
    });

    socket.on('send_message', (data) => {
        io.to(data.sessionId).emit('receive_message', data);
    });

    socket.on('disconnect', () => {
        console.log(`User disconnected: ${socket.id}`);
    });
});

mongoose.connect(MONGODB_URI)
    .then(async () => {
        console.log('Connected to MongoDB');
        const MOCK_USERS = [
            { _id: '64a1b2c3d4e5f6a7b8c9d0e1', username: 'ProGamerHost', role: 'host', credits: 0 },
            { _id: '64a1b2c3d4e5f6a7b8c9d0e2', username: 'SuperFan99', role: 'viewer', credits: 500 },
            { _id: '64a1b2c3d4e5f6a7b8c9d0e3', username: 'MegaSupporter', role: 'viewer', credits: 1000 },
        ];

        try {
            const User = require('./models/User');
            for (const u of MOCK_USERS) {
                await User.findByIdAndUpdate(u._id, u, { upsert: true, new: true, setDefaultsOnInsert: true });
            }
            console.log('Mock users successfully seeded to database');
        } catch (err) {
            console.error('Failed to seed users:', err.message);
        }

        server.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });

        process.on('SIGTERM', () => {
            console.log('SIGTERM RECEIVED. Shutting down gracefully');
            server.close(() => {
                console.log('Process terminated!');
            });
        });

        process.on('unhandledRejection', err => {
            console.log('UNHANDLED REJECTION! 💥 Shutting down...');
            console.log(err.name, err.message);
            server.close(() => {
                process.exit(1);
            });
        });
    })
    .catch((error) => {
        console.error('Error connecting to MongoDB:', error);
    });
