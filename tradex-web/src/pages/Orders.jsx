import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import axios from '../lib/axios';
import useAuthStore from '../store/authStore';

const Orders = () => {
    const token = useAuthStore(state => state.token);

    const { data: orders = [], isLoading } = useQuery({
        queryKey: ['orders'],
        queryFn: async () => {
            const res = await axios.get('http://localhost:5000/api/v1/orders');
            return res.data;
        },
        enabled: !!token
    });

    return (
        <div className="p-8 h-full bg-base text-content">
            <h1 className="text-2xl font-bold mb-6 font-sans">Orders</h1>
            
            <div className="bg-[#0F1629] rounded border border-[#1F2937] overflow-hidden shadow-lg">
                <table className="w-full text-sm text-left">
                    <thead className="text-[11px] text-gray-400 uppercase bg-[#0a101d] border-b border-[#1F2937] font-sans tracking-widest">
                        <tr>
                            <th className="px-6 py-4 font-semibold">Time</th>
                            <th className="px-6 py-4 font-semibold">Symbol</th>
                            <th className="px-6 py-4 font-semibold">Type</th>
                            <th className="px-6 py-4 font-semibold">Status</th>
                            <th className="px-6 py-4 font-semibold text-right">Qty</th>
                            <th className="px-6 py-4 font-semibold text-right">Price</th>
                        </tr>
                    </thead>
                    <tbody>
                        {isLoading && <tr><td colSpan="6" className="text-center py-12 text-gray-500 font-mono">Fetching Orders...</td></tr>}
                        {!isLoading && orders.length === 0 && <tr><td colSpan="6" className="text-center py-12 text-gray-500 font-sans">No orders have been submitted yet.</td></tr>}
                        
                        {orders.map((o) => (
                            <tr key={o.id} className="border-b border-[#1F2937]/50 hover:bg-[#0a101d] transition-colors font-mono">
                                <td className="px-6 py-4 text-gray-400">{new Date(o.placed_at).toLocaleTimeString()}</td>
                                <td className="px-6 py-4 font-bold text-white font-sans text-base">
                                   <Link to={`/dashboard/market/${o.symbol}`} className="text-blue-400 hover:text-blue-300 hover:underline cursor-pointer transition-colors">{o.symbol}</Link>
                                </td>
                                <td className="px-6 py-4">
                                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold tracking-widest ${o.side === 'BUY' ? 'bg-emerald/20 text-emerald' : 'bg-red/20 text-red'}`}>{o.side}</span>
                                  <span className="ml-2 text-[11px] text-gray-500 font-bold">{o.order_type}</span>
                                </td>
                                <td className="px-6 py-4">
                                  <span className={`text-[11px] font-bold font-sans tracking-widest ${o.status === 'PENDING' ? 'text-yellow-500' : 'text-accent'}`}>{o.status}</span>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <span className="text-[#E2E8F0]">{o.target_qty || o.quantity} </span>  
                                    {o.filled_qty > 0 && <span className="text-gray-500">/ {o.filled_qty}</span>}
                                </td>
                                <td className="px-6 py-4 text-right">₹{Number(o.price).toFixed(2)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Orders;
