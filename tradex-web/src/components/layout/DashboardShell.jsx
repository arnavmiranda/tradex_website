import React, { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import { io } from 'socket.io-client';
import useAppStore from '../../store/useAppStore';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

const DashboardShell = () => {
  const { setSocket, updateMarketData, updateMarketDepth } = useAppStore();
  const queryClient = useQueryClient();

  useEffect(() => {
    const socket = io('http://localhost:5000');
    
    socket.on('connect', () => {
      console.log('Connected to TradeX WS Engine');
      setSocket(socket);
    });

    socket.on('market:ltp', (data) => updateMarketData(data.symbol, data));
    socket.on('market:depth', (data) => updateMarketDepth(data.symbol, data));

    // Phase 5 Transaction Completion Events
    socket.on('order:update', (data) => {
       queryClient.invalidateQueries(['orders']);
       toast(`Order ${data.status}: ${data.symbol}`, {
           icon: '⚡',
       });
    });

    socket.on('portfolio:update', () => {
        // Wiring placeholder for next phase
    });

    return () => {
      socket.disconnect();
    };
  }, [setSocket, updateMarketData, updateMarketDepth, queryClient]);

  return (
    <div className="min-h-screen bg-base text-content">
      <Navbar />
      <Sidebar />
      <main className="pl-64 pt-14 min-h-screen h-screen">
        <div className="h-full w-full overflow-hidden">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default DashboardShell;
