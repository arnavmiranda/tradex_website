import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import useAuthStore from './store/authStore';

import DashboardShell from './components/layout/DashboardShell';
import MarketView from './pages/MarketView';
import Orders from './pages/Orders';
import Portfolio from './pages/Portfolio';
import Overview from './pages/Overview';
import Login from './pages/Login';
import Register from './pages/Register';

const ProtectedRoute = ({ children }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

const MarketRedirect = () => {
    const lastSymbol = localStorage.getItem('lastViewedSymbol') || 'RELIANCE';
    return <Navigate to={`/dashboard/market/${lastSymbol}`} replace />;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Force root directly into Overview Dashboard */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        
        {/* Protected Dashboard Container */}
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              <DashboardShell />
            </ProtectedRoute>
          }
        >
          <Route index element={<Overview />} />
          <Route path="market" element={<MarketRedirect />} />
          <Route path="market/:symbol" element={<MarketView />} />
          <Route path="orders" element={<Orders />} />
          <Route path="portfolio" element={<Portfolio />} />
        </Route>

        {/* Fallback to Dashboard (which redirects to Login if not authed) */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
