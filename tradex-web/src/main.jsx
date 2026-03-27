import React from 'react'
import ReactDOM from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'
import axios from 'axios'
import App from './App.jsx'
import './index.css'

axios.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

const queryClient = new QueryClient();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
      <Toaster 
        position="bottom-right" 
        toastOptions={{ 
            style: { background: '#0F1629', color: '#E2E8F0', border: '1px solid #1F2937' },
            success: { iconTheme: { primary: '#10B981', secondary: '#0F1629' } },
            error: { iconTheme: { primary: '#EF4444', secondary: '#0F1629' } }
        }} 
      />
    </QueryClientProvider>
  </React.StrictMode>,
)
