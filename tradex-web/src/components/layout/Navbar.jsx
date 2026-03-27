import React, { useState } from 'react';
import { Search, Bell, User } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import useDebounce from '../../hooks/useDebounce';

const Navbar = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  const navigate = useNavigate();

  const { data: searchResults = [], isLoading } = useQuery({
    queryKey: ['search', debouncedSearchTerm],
    queryFn: async () => {
      if (!debouncedSearchTerm) return [];
      const res = await axios.get(`http://localhost:5000/api/v1/market/search?q=${debouncedSearchTerm}`);
      return res.data;
    },
    enabled: debouncedSearchTerm.length > 0
  });

  const handleSelect = (symbol) => {
      setSearchTerm('');
      setIsFocused(false);
      navigate(`/dashboard/market/${symbol}`);
  };

  return (
    <nav className="h-14 border-b border-[#0F1629] bg-base flex items-center justify-between px-4 fixed top-0 w-full z-50">
      <div className="flex items-center space-x-6">
        <Link to="/dashboard" className="text-xl font-bold tracking-tight">
          Trade<span className="text-accent">X</span>
        </Link>
        
        <div className="hidden md:flex items-center space-x-6 pl-4 font-sans text-sm font-semibold tracking-wide text-gray-400">
          <Link to="/dashboard/orders" className="hover:text-accent transition-colors">Orders</Link>
          <Link to="/dashboard/portfolio" className="hover:text-accent transition-colors">Portfolio</Link>
        </div>

        <div className="relative w-64 hidden lg:block ml-4">
          <Search className="absolute left-2.5 top-2 h-4 w-4 text-gray-500" />
          <input 
            type="text" 
            placeholder="Search instruments..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setTimeout(() => setIsFocused(false), 200)}
            className="w-full bg-surface border border-[#0F1629] rounded-md py-1.5 pl-9 pr-3 text-sm focus:outline-none focus:border-accent text-content placeholder-gray-500 transition-colors"
          />
          {isFocused && searchTerm.length > 0 && (
              <div className="absolute top-full left-0 w-full mt-2 bg-[#0F1629] border border-[#1F2937] rounded-md shadow-2xl overflow-hidden z-50">
                  {isLoading ? (
                      <div className="p-4 text-xs text-center text-gray-500 font-mono">Searching Market...</div>
                  ) : searchResults.length > 0 ? (
                      searchResults.map((res) => (
                          <div 
                              key={res.symbol} 
                              onClick={() => handleSelect(res.symbol)}
                              className="px-4 py-3 hover:bg-[#1F2937] cursor-pointer flex flex-col border-b border-[#1F2937]/50 last:border-0 transition-colors"
                          >
                              <span className="font-bold text-sm text-[#E2E8F0] font-sans">{res.symbol}</span>
                              <span className="text-[10px] text-gray-500 font-sans truncate">{res.name}</span>
                          </div>
                      ))
                  ) : (
                      <div className="p-4 text-xs text-center text-gray-500 font-sans">No instruments found matching "{debouncedSearchTerm}"</div>
                  )}
              </div>
          )}
        </div>
      </div>
      
      <div className="flex items-center space-x-6">
        <div className="text-sm border-r border-[#0F1629] pr-6 hidden sm:flex items-center">
          <span className="text-gray-400 mr-2">Available funds:</span>
          <span className="font-mono text-emerald">₹1,00,000.00</span>
        </div>
        <button className="text-gray-400 hover:text-content transition-colors">
          <Bell className="h-5 w-5" />
        </button>
        <button className="h-8 w-8 bg-surface rounded-full flex items-center justify-center hover:border border-accent transition-colors">
          <User className="h-4 w-4 text-gray-300" />
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
