import React from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import useAppStore from '../store/useAppStore';
import PriceCell from '../components/common/PriceCell';

const HoldingRow = ({ holding }) => {
    // Isolated strict selector preventing array cascades by isolating render cycles explicitly
    const ltp = useAppStore(state => state.marketData[holding.symbol]?.ltp) || holding.initial_ltp;
    
    const qty = Number(holding.quantity);
    const avgCost = Number(holding.avg_price);
    const currentValue = qty * ltp;
    const invested = qty * avgCost;
    
    const pnl = currentValue - invested;
    const pnlPercent = invested > 0 ? (pnl / invested) * 100 : 0;
    const isPositive = pnl >= 0;

    return (
        <tr className="border-b border-[#1F2937]/50 hover:bg-[#0a101d] transition-colors font-mono group">
            <td className="px-6 py-4 font-bold text-[#E2E8F0] font-sans text-base">{holding.symbol}</td>
            <td className="px-6 py-4 text-right text-gray-300">{qty}</td>
            <td className="px-6 py-4 text-right">₹{avgCost.toFixed(2)}</td>
            <td className="px-6 py-4 text-right">
               <PriceCell value={ltp} formatter={(v) => `₹${v.toFixed(2)}`} className={isPositive ? "text-emerald" : "text-red"} />
            </td>
            <td className="px-6 py-4 text-right font-semibold">
               ₹<PriceCell value={currentValue} formatter={(v) => v.toFixed(2)} />
            </td>
            <td className={`px-6 py-4 text-right font-bold ${isPositive ? 'text-emerald' : 'text-red'}`}>
               <PriceCell value={pnl} formatter={(v) => `${v > 0 ? '+' : ''}${v.toFixed(2)}`} className="bg-transparent!" />
            </td>
            <td className={`px-6 py-4 text-right font-bold ${isPositive ? 'text-emerald' : 'text-red'}`}>
               <PriceCell value={pnlPercent} formatter={(v) => `${v > 0 ? '+' : ''}${v.toFixed(2)}%`} className="bg-transparent!" />
            </td>
        </tr>
    );
};

const Portfolio = () => {
    const { data: summary } = useQuery({
        queryKey: ['portfolio', 'summary'],
        queryFn: async () => (await axios.get('http://localhost:5000/api/v1/portfolio/summary')).data,
        refetchInterval: 10000 // Server poll fallback backing up socket invalidations
    });

    const { data: holdings = [], isLoading } = useQuery({
        queryKey: ['portfolio', 'holdings'],
        queryFn: async () => (await axios.get('http://localhost:5000/api/v1/portfolio/holdings')).data
    });

    const sumIsPositive = summary?.unrealisedPL >= 0;

    return (
        <div className="p-8 h-full bg-base text-content overflow-y-auto">
            <h1 className="text-2xl font-bold mb-6 font-sans">Portfolio</h1>
            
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
                    <p className={`text-2xl font-mono font-bold ${sumIsPositive ? 'text-emerald' : 'text-red'}`}>
                        {sumIsPositive ? '+' : ''}₹{summary?.unrealisedPL?.toFixed(2) || '0.00'}
                    </p>
                </div>
            </div>

            <div className="bg-[#0F1629] rounded border border-[#1F2937] overflow-hidden shadow-lg">
                <table className="w-full text-sm text-left">
                    <thead className="text-[10px] text-gray-400 uppercase bg-[#0a101d] border-b border-[#1F2937] font-sans tracking-widest font-bold">
                        <tr>
                            <th className="px-6 py-4">Symbol</th>
                            <th className="px-6 py-4 text-right">Qty</th>
                            <th className="px-6 py-4 text-right">Avg Cost</th>
                            <th className="px-6 py-4 text-right">LTP</th>
                            <th className="px-6 py-4 text-right">Current Value</th>
                            <th className="px-6 py-4 text-right">P&L (₹)</th>
                            <th className="px-6 py-4 text-right">P&L (%)</th>
                        </tr>
                    </thead>
                    <tbody>
                        {isLoading && <tr><td colSpan="7" className="text-center py-12 text-gray-500 font-mono">Fetching Holdings Map...</td></tr>}
                        {!isLoading && holdings.length === 0 && <tr><td colSpan="7" className="text-center py-12 text-gray-500 font-sans">No live holdings executed yet.</td></tr>}
                        
                        {holdings.map((h) => (
                            <HoldingRow key={h.id} holding={h} />
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Portfolio;
