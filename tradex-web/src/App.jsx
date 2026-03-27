import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import DashboardShell from './components/layout/DashboardShell';
import MarketView from './pages/MarketView';
import Orders from './pages/Orders';
import Portfolio from './pages/Portfolio';
import Overview from './pages/Overview';

const MarketRedirect = () => {
    const lastSymbol = localStorage.getItem('lastViewedSymbol') || 'RELIANCE';
    return <Navigate to={`/dashboard/market/${lastSymbol}`} replace />;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Force root directly into Overview Dashboard */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        
        <Route path="/dashboard" element={<DashboardShell />}>
          {/* Default dashboard route renders the Overview component */}
          <Route index element={<Overview />} />
          <Route path="market" element={<MarketRedirect />} />
          <Route path="market/:symbol" element={<MarketView />} />
          <Route path="orders" element={<Orders />} />
          <Route path="portfolio" element={<Portfolio />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
