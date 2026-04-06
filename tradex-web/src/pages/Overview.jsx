import React from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from '../lib/axios';
import useAppStore from '../store/useAppStore';
import useAuthStore from '../store/authStore';
import PriceCell from '../components/common/PriceCell';
import { useNavigate } from 'react-router-dom';

const SnapshotRow = ({ symbol, initialLtp, circuit_upper, circuit_lower, name }) => {
    const navigate = useNavigate();
    const ltp = useAppStore(state => state.marketData[symbol]?.ltp) || initialLtp || ((circuit_upper + circuit_lower) / 2);
    const change = useAppStore(state => state.marketData[symbol]?.change) || 0;
    const changePercent = useAppStore(state => state.marketData[symbol]?.changePercent) || 0;
    
    const isPositive = change >= 0;

    return (
        <tr onClick={() => navigate(`/dashboard/market/${symbol}`)} className="border-b border-[#1F2937]/50 hover:bg-[#0F1629] transition-colors font-mono cursor-pointer group">
            <td className="py-3 px-4">
                <div className="font-bold text-blue-400 font-sans group-hover:text-blue-300 group-hover:underline transition-colors">{symbol}</div>
                <div className="text-[10px] text-gray-500 font-sans truncate w-48">{name}</div>
            </td>
            <td className="py-3 px-4 text-right font-medium">₹<PriceCell value={ltp} formatter={(v) => v.toFixed(2)} /></td>
            <td className={`py-3 px-4 text-right font-medium ${isPositive ? 'text-emerald' : 'text-red'}`}>
               <span className="bg-base px-1.5 py-0.5 rounded">{isPositive ? '+' : ''}{changePercent.toFixed(2)}%</span>
            </td>
        </tr>
    );
};

const Overview = () => {
    const token = useAuthStore(state => state.token);

    const { data: summary } = useQuery({
        queryKey: ['portfolio', 'summary'],
        queryFn: async () => (await axios.get('http://localhost:5000/api/v1/portfolio/summary')).data,
        enabled: !!token
    });

    const { data: instruments = [] } = useQuery({
        queryKey: ['instruments'],
        queryFn: async () => (await axios.get('http://localhost:5000/api/v1/market/instruments')).data,
        enabled: !!token
    });

    const { data: orders = [] } = useQuery({
        queryKey: ['orders'],
        queryFn: async () => (await axios.get('http://localhost:5000/api/v1/orders')).data,
        enabled: !!token
    });

    const pnlVal = summary?.unrealisedPL || 0;
    const sumColorClass = pnlVal > 0 ? 'text-emerald-500' : pnlVal < 0 ? 'text-rose-500' : 'text-gray-300';
    const displayInstruments = instruments.slice(0, 15);
    const recentOrders = orders.slice(0, 5);

    return (
        <div className="p-8 h-full bg-base text-content overflow-y-auto">
            <h1 className="text-2xl font-bold mb-6 font-sans">Overview Dashboard</h1>
            
            {/* Top Stat Cards */}
            <div className="grid grid-cols-4 gap-4 mb-8">
                <div className="bg-[#0F1629] p-4 rounded border border-[#1F2937] shadow-lg">
                    <p className="text-[11px] text-gray-400 font-bold tracking-widest uppercase font-sans mb-1">Total Value</p>
                    <p className="text-2xl font-mono font-bold">₹{summary?.totalValue?.toFixed(2) || '0.00'}</p>
                </div>
                <div className="bg-[#0F1629] p-4 rounded border border-[#1F2937] shadow-lg">
                    <p className="text-[11px] text-gray-400 font-bold tracking-widest uppercase font-sans mb-1">Available Cash</p>
                    <p className="text-2xl font-mono font-bold text-accent">₹{summary?.availableCash?.toFixed(2) || '0.00'}</p>
                </div>
                <div className="bg-[#0F1629] p-4 rounded border border-[#1F2937] shadow-lg">
                    <p className="text-[11px] text-gray-400 font-bold tracking-widest uppercase font-sans mb-1">Invested Value</p>
                    <p className="text-2xl font-mono text-gray-300">₹{summary?.investedValue?.toFixed(2) || '0.00'}</p>
                </div>
                <div className="bg-[#0F1629] p-4 rounded border border-[#1F2937] shadow-lg">
                    <p className="text-[11px] text-gray-400 font-bold tracking-widest uppercase font-sans mb-1">Unrealised P&L</p>
                    <p className={`text-2xl font-mono font-bold ${sumColorClass}`}>
                        {pnlVal > 0 ? '+' : ''}₹{pnlVal.toFixed(2)}
                    </p>
                </div>
            </div>

            <div className="flex gap-6">
                {/* Left Col: Live Ticker Panel */}
                <div className="w-2/3 flex flex-col bg-[#0F1629] rounded border border-[#1F2937] shadow-lg overflow-hidden h-[500px]">
                    <div className="p-4 border-b border-[#1F2937] bg-[#0a101d] flex justify-between items-center">
                        <h3 className="text-sm font-bold font-sans">Market Snapshot</h3>
                        <span className="text-[10px] font-mono text-emerald border border-emerald/30 bg-emerald/10 px-2 py-0.5 rounded-full flex items-center shadow-[0_0_8px_rgba(16,185,129,0.2)]">
                            <span className="w-1.5 h-1.5 bg-emerald rounded-full mr-1.5 animate-pulse"></span> TICKING
                        </span>
                    </div>
                    <div className="flex-1 overflow-y-auto bg-[#0a101d]">
                        <table className="w-full text-sm text-left">
                            <thead className="text-[10px] text-gray-500 uppercase bg-[#0F1629] border-b border-[#1F2937]/50 font-sans tracking-widest sticky top-0 z-10 shadow">
                                <tr>
                                    <th className="py-2 px-4 font-bold">Instrument</th>
                                    <th className="py-2 px-4 font-bold text-right">LTP</th>
                                    <th className="py-2 px-4 font-bold text-right">Change</th>
                                </tr>
                            </thead>
                            <tbody>
                                {displayInstruments.map(inst => (
                                    <SnapshotRow key={inst.symbol} symbol={inst.symbol} name={inst.name} circuit_upper={Number(inst.circuit_upper)} circuit_lower={Number(inst.circuit_lower)} />
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Right Col: Activity Feed */}
                <div className="w-1/3 flex flex-col bg-[#0F1629] rounded border border-[#1F2937] shadow-lg overflow-hidden h-[500px]">
                    <div className="p-4 border-b border-[#1F2937] bg-[#0a101d]">
                        <h3 className="text-sm font-bold font-sans">Recent Activity</h3>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#0a101d]">
                        {recentOrders.length === 0 && <div className="text-gray-500 text-sm font-sans text-center mt-4">System idling - No active orders</div>}
                        {recentOrders.map(o => (
                            <div key={o.id} className="bg-[#0F1629] p-3 rounded border border-[#1F2937] flex flex-col shadow-sm">
                                <div className="flex justify-between items-center mb-1">
                                    <span className="font-bold text-[#E2E8F0] font-sans">{o.symbol}</span>
                                    <span className={`text-[10px] font-bold tracking-widest px-1.5 py-0.5 rounded ${o.status === 'FILLED' ? 'text-accent bg-accent/10' : 'text-yellow-500 bg-yellow-500/10'}`}>{o.status}</span>
                                </div>
                                <div className="flex justify-between items-center text-[11px] font-mono text-gray-400">
                                    <span>
                                        <span className={`font-bold mr-1 ${o.side === 'BUY' ? 'text-emerald' : 'text-red'}`}>{o.side}</span>
                                        {o.quantity} @ ₹{Number(o.price).toFixed(2)}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Overview;
