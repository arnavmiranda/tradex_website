import axios from 'axios';
import useAuthStore from '../store/authStore';

const instance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor
instance.interceptors.request.use(
  (config) => {
    const rawStore = localStorage.getItem('tradex-auth');
    const fallbackToken = rawStore ? JSON.parse(rawStore).state?.token : null;
    const token = useAuthStore.getState().token || fallbackToken;

    console.log("Token attached:", token);
    
    if (token && token !== 'undefined' && token !== 'null') {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor
instance.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Globally catch 401 errors
    if (error.response && error.response.status === 401) {
      console.error("HTTP 401: Token Rejected!", error.response?.data);
      // const authStore = useAuthStore.getState();
      // Ensure we don't infinitely redirect if we are already logging out
      // if (authStore.isAuthenticated) {
      //   authStore.logout();
      //   // forcefully redirect to login
      //   window.location.href = '/login';
      // }
    }
    return Promise.reject(error);
  }
);

export default instance;
