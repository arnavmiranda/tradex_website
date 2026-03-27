import React from 'react';
import { Home, PieChart, LayoutDashboard, Settings, LogOut } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import OrderForm from '../market/OrderForm';

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;
  
  // Attempt to parse symbol from URL if on Market View
  let activeSymbol = null;
  if (location.pathname.startsWith('/dashboard/market/')) {
      activeSymbol = location.pathname.split('/dashboard/market/')[1];
  } else {
      activeSymbol = localStorage.getItem('lastViewedSymbol');
  }

  return (
    <aside className="w-64 border-r border-[#1F2937] bg-base h-screen fixed left-0 top-14 flex flex-col z-40">
      
      {/* Navigation Links */}
      <div className="py-4 border-b border-[#1F2937]">
        <nav className="space-y-1">
          <button onClick={() => navigate('/dashboard')} className={`w-full flex items-center px-6 py-3 text-sm font-medium transition-colors ${isActive('/dashboard') ? 'text-accent bg-accent/10 border-r-2 border-accent' : 'text-gray-400 hover:text-gray-200 hover:bg-[#1F2937]/50'}`}>
            <Home className="mr-3 h-5 w-5" />
            Overview
          </button>
          <button onClick={() => navigate('/dashboard/market')} className={`w-full flex items-center px-6 py-3 text-sm font-medium transition-colors ${location.pathname.includes('/market') ? 'text-accent bg-accent/10 border-r-2 border-accent' : 'text-gray-400 hover:text-gray-200 hover:bg-[#1F2937]/50'}`}>
            <LayoutDashboard className="mr-3 h-5 w-5" />
            Terminal
          </button>
          <button onClick={() => navigate('/dashboard/portfolio')} className={`w-full flex items-center px-6 py-3 text-sm font-medium transition-colors ${isActive('/dashboard/portfolio') ? 'text-accent bg-accent/10 border-r-2 border-accent' : 'text-gray-400 hover:text-gray-200 hover:bg-[#1F2937]/50'}`}>
            <PieChart className="mr-3 h-5 w-5" />
            Portfolio
          </button>
        </nav>
      </div>

      {/* Trading Panel */}
      <div className="flex-1 overflow-hidden flex flex-col bg-[#0a101d]">
        <div className="px-6 py-4 border-b border-[#1F2937] bg-[#0a101d] flex justify-between items-center">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest font-sans">Trading Panel</span>
        </div>
        
        <div className="flex-1 overflow-y-auto w-full flex flex-col scrollbar-thin">
            {activeSymbol ? (
                <OrderForm symbol={activeSymbol} />
            ) : (
                <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
                    <span className="text-gray-500 font-sans text-xs">Select an instrument to trade</span>
                </div>
            )}
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="border-t border-[#1F2937] p-4 bg-base">
        <nav className="space-y-1">
          <button className="w-full flex items-center px-3 py-2.5 text-sm font-medium text-gray-400 hover:text-gray-200 transition-colors rounded hover:bg-[#1F2937]/50">
            <Settings className="mr-3 h-4 w-4" />
            Settings
          </button>
          <button className="w-full flex items-center px-3 py-2.5 text-sm font-medium text-gray-400 hover:text-red transition-colors rounded hover:bg-red/10">
            <LogOut className="mr-3 h-4 w-4" />
            Sign Out
          </button>
        </nav>
      </div>

    </aside>
  );
};

export default Sidebar;
