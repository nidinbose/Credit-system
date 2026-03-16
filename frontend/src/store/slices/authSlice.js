import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/api';

export const loginUser = createAsyncThunk(
    'auth/login',
    async (userId, { rejectWithValue }) => {
        try {
            const response = await api.get(`/users/${userId}`);
            return response.data.user;
        } catch (error) {
            return rejectWithValue(error.message || 'Failed to login');
        }
    }
);

const initialState = {
    user: null, // { _id, username, role, credits }
    isAuthenticated: false,
    loading: false,
    error: null,
};

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        setUser: (state, action) => {
            state.user = action.payload;
            state.isAuthenticated = true;
            state.error = null;
        },
        logout: (state) => {
            state.user = null;
            state.isAuthenticated = false;
        },
        updateCredits: (state, action) => {
            if (state.user) {
                state.user.credits = action.payload;
            }
        },
        deductCredits: (state, action) => {
            if (state.user && state.user.credits >= action.payload) {
                state.user.credits -= action.payload;
            }
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(loginUser.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(loginUser.fulfilled, (state, action) => {
                state.loading = false;
                state.user = action.payload; // Contains latest DB credits
                state.isAuthenticated = true;
            })
            .addCase(loginUser.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    }
});

export const { setUser, logout, updateCredits, deductCredits } = authSlice.actions;
export default authSlice.reducer;
