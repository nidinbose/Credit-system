import axios from 'axios';
import toast from 'react-hot-toast';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Response Interceptor for Global Error Handling
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const customError = {
            message: 'An unexpected error occurred',
            status: 500,
        };

        if (error.response) {
            customError.status = error.response.status;
            customError.message = error.response.data.message || error.response.data.error || 'Server Error';

            // Example of handling specific errors globally
            if (customError.status === 401) {
                toast.error('Session expired. Please log in again.');
            } else if (customError.status === 429) {
                toast.error('Too many requests. Please slow down.');
            } else {
                toast.error(customError.message);
            }
        } else if (error.request) {
            customError.message = 'Network error. Please check your connection.';
            toast.error(customError.message);
        } else {
            toast.error(customError.message);
        }

        return Promise.reject(customError);
    }
);

export default api;
