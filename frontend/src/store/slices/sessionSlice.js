import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/api';

// Thunks
export const startSession = createAsyncThunk(
    'session/start',
    async (hostId, { rejectWithValue }) => {
        try {
            const response = await api.post(`/sessions/start`, { hostId });
            return response.data.session;
        } catch (error) {
            return rejectWithValue(error.message || 'Failed to start session');
        }
    }
);

export const endSession = createAsyncThunk(
    'session/end',
    async (sessionId, { rejectWithValue }) => {
        try {
            const response = await api.post(`/sessions/${sessionId}/end`);
            return response.data.session;
        } catch (error) {
            return rejectWithValue(error.message || 'Failed to end session');
        }
    }
);

export const fetchHostActiveSession = createAsyncThunk(
    'session/fetchHostActive',
    async (hostId, { rejectWithValue }) => {
        try {
            const response = await api.get(`/sessions/host/${hostId}/active`);
            return response.data.session;
        } catch (error) {
            return rejectWithValue(error.message || 'Failed to fetch host active session');
        }
    }
);

export const getSessionStats = createAsyncThunk(
    'session/stats',
    async (sessionId, { rejectWithValue }) => {
        try {
            const response = await api.get(`/sessions/${sessionId}/stats`);
            return response.data.session;
        } catch (error) {
            return rejectWithValue(error.message || 'Failed to fetch stats');
        }
    }
);

export const joinSession = createAsyncThunk(
    'session/join',
    async ({ sessionId, userId }, { rejectWithValue }) => {
        try {
            const response = await api.post(`/sessions/${sessionId}/join`, { userId });
            return response.data.session;
        } catch (error) {
            return rejectWithValue(error.message || 'Failed to join session');
        }
    }
);

export const leaveSession = createAsyncThunk(
    'session/leave',
    async ({ sessionId, userId }, { rejectWithValue }) => {
        try {
            await api.post(`/sessions/${sessionId}/leave`, { userId });
            return null;
        } catch (error) {
            return rejectWithValue(error.message || 'Failed to leave session');
        }
    }
);

export const getActiveViewers = createAsyncThunk(
    'session/viewers',
    async (sessionId, { rejectWithValue }) => {
        try {
            const response = await api.get(`/sessions/${sessionId}/active-viewers`);
            return response.data.activeViewers;
        } catch (error) {
            return rejectWithValue(error.message || 'Failed to fetch viewers');
        }
    }
);

export const sendCredits = createAsyncThunk(
    'session/sendCredits',
    async ({ senderId, receiverId, sessionId, amount }, { rejectWithValue }) => {
        try {
            const response = await api.post(`/transactions/send`, {
                senderId, receiverId, sessionId, amount
            });
            return {
                amount,
                transaction: response.data.transaction
            };
        } catch (error) {
            return rejectWithValue(error.message || 'Failed to send credits');
        }
    }
);


const initialState = {
    currentSession: null,
    activeViewers: [],
    loading: false,
    error: null,
    transactionStatus: 'idle', // idle | loading | succeeded | failed
    transactionError: null,
};

const sessionSlice = createSlice({
    name: 'session',
    initialState,
    reducers: {
        clearSessionState: (state) => {
            state.currentSession = null;
            state.activeViewers = [];
            state.error = null;
            state.transactionStatus = 'idle';
            state.transactionError = null;
        },
        resetTransactionStatus: (state) => {
            state.transactionStatus = 'idle';
            state.transactionError = null;
        }
    },
    extraReducers: (builder) => {
        builder
            // Start Session
            .addCase(startSession.pending, (state) => { state.loading = true; state.error = null; })
            .addCase(startSession.fulfilled, (state, action) => {
                state.loading = false;
                state.currentSession = action.payload;
            })
            .addCase(startSession.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // End Session
            .addCase(endSession.fulfilled, (state, action) => {
                state.currentSession = action.payload;
            })
            // Get Stats
            .addCase(getSessionStats.fulfilled, (state, action) => {
                // To avoid React Strict Mode / WebSocket polling overwriting live UI updates,
                // we only update currentSession if it's vastly different or handle it smartly.
                if (state.currentSession && state.currentSession._id === action.payload._id) {
                    // Preserve local totalCredits if the server returns a lower amount due to caching/latency
                    if (action.payload.totalCredits < state.currentSession.totalCredits) {
                        action.payload.totalCredits = state.currentSession.totalCredits;
                    }
                }
                state.currentSession = action.payload;
            })
            // Fetch Host Active Session
            .addCase(fetchHostActiveSession.fulfilled, (state, action) => {
                state.currentSession = action.payload; // might be null if none exists
            })
            // Join Session
            .addCase(joinSession.fulfilled, (state, action) => {
                state.currentSession = action.payload;
            })
            // Leave Session
            .addCase(leaveSession.fulfilled, (state) => {
                // We don't nullify currentSession so we can show "left session" UI, 
                // but maybe we just redirect away. handled in component.
            })
            // Get Viewers
            .addCase(getActiveViewers.fulfilled, (state, action) => {
                state.activeViewers = action.payload;
            })
            // Send Credits
            .addCase(sendCredits.pending, (state) => {
                state.transactionStatus = 'loading';
                state.transactionError = null;
            })
            .addCase(sendCredits.fulfilled, (state, action) => {
                state.transactionStatus = 'succeeded';
                if (state.currentSession) {
                    state.currentSession.totalCredits += action.payload.amount;
                }
            })
            .addCase(sendCredits.rejected, (state, action) => {
                state.transactionStatus = 'failed';
                state.transactionError = action.payload;
            });
    },
});

export const { clearSessionState, resetTransactionStatus } = sessionSlice.actions;
export default sessionSlice.reducer;
