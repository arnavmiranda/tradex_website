import React, { useState } from 'react';
import useAppStore from '../../store/useAppStore';
import toast from 'react-hot-toast';
import axios from '../../lib/axios';

const OrderForm = ({ symbol }) => {
  const [side, setSide] = useState('BUY');
  const [orderType, setOrderType] = useState('MARKET');
  const [qty, setQty] = useState(1);
  const [price, setPrice] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { marketData } = useAppStore();
  const currentPrice = marketData[symbol]?.ltp || 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axios.post('http://localhost:5000/api/v1/orders', {
        symbol,
        side,
        orderType,
        quantity: Number(qty),
        price: orderType === 'MARKET' ? currentPrice : Number(price)
      });
      toast.success(`${side} Order Submitted Successfully`);
    } catch (err) {
       console.error(err);
      toast.error(err.response?.data?.error || 'Order placement failed');
    } finally {
      setLoading(false);
    }
  };

  const requiredMargin = orderType === 'MARKET' 
    ? (currentPrice * qty).toFixed(2)
    : (Number(price) * qty).toFixed(2);

  return (
    <div className="flex flex-col bg-[#0a101d]">
      <div className="flex px-6 pt-5 space-x-6 border-b border-[#1F2937]">
        <button 
          onClick={() => setSide('BUY')} 
          className={`pb-3 text-sm font-bold tracking-widest transition-colors border-b-2 ${side === 'BUY' ? 'text-emerald border-emerald' : 'text-gray-500 border-transparent hover:text-gray-300'}`}
        >
          BUY
        </button>
        <button 
          onClick={() => setSide('SELL')} 
          className={`pb-3 text-sm font-bold tracking-widest transition-colors border-b-2 ${side === 'SELL' ? 'text-red border-red' : 'text-gray-500 border-transparent hover:text-gray-300'}`}
        >
          SELL
        </button>
      </div>

      <div className="p-6">
        <div className="flex bg-[#080D1A] rounded p-1 mb-6 border border-[#1F2937]">
          <button onClick={() => setOrderType('MARKET')} className={`flex-1 text-xs py-1.5 rounded font-bold tracking-widest transition-colors ${orderType === 'MARKET' ? 'bg-[#1F2937] text-white shadow' : 'text-gray-500 hover:text-gray-300'}`}>MARKET</button>
          <button onClick={() => setOrderType('LIMIT')} className={`flex-1 text-xs py-1.5 rounded font-bold tracking-widest transition-colors ${orderType === 'LIMIT' ? 'bg-[#1F2937] text-white shadow' : 'text-gray-500 hover:text-gray-300'}`}>LIMIT</button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col space-y-6">
          <div className="flex space-x-4">
            <div className="flex-1">
              <label className="text-[10px] text-gray-400 font-bold tracking-widest uppercase pl-1 mb-2 block">Qty</label>
              <input type="number" min="1" required className="w-full bg-[#080D1A] border border-[#1F2937] hover:border-accent/50 rounded px-3 py-2.5 text-sm text-content font-mono focus:border-accent focus:ring-1 focus:ring-accent outline-none transition-all" value={qty} onChange={e => setQty(e.target.value)} />
            </div>
            <div className="flex-1">
              <label className="text-[10px] text-gray-400 font-bold tracking-widest uppercase pl-1 mb-2 block">Price</label>
              <input type="number" step="0.05" disabled={orderType === 'MARKET'} required={orderType === 'LIMIT'} className="w-full bg-[#080D1A] border border-[#1F2937] hover:border-accent/50 rounded px-3 py-2.5 text-sm text-content font-mono focus:border-accent focus:ring-1 focus:ring-accent outline-none disabled:opacity-50 transition-all" value={orderType === 'MARKET' ? '' : price} onChange={e => setPrice(e.target.value)} placeholder="0.00" />
            </div>
          </div>

          <div className="flex justify-between items-end border-t border-[#1F2937] pt-5 mt-2">
             <div>
                <div className="text-[10px] text-gray-400 font-sans font-bold tracking-widest uppercase mb-1">Req. Margin</div>
                <div className="text-sm font-mono text-content font-semibold">₹{requiredMargin > 0 ? requiredMargin : '0.00'}</div>
             </div>
             <button disabled={loading} type="submit" className={`px-8 py-2.5 rounded text-sm font-bold tracking-widest shadow-lg transition-all active:scale-95 hover:brightness-110 disabled:opacity-50 ${side === 'BUY' ? 'bg-emerald text-[#080D1A]' : 'bg-red text-[#080D1A]'}`}>
                {loading ? '...' : side}
             </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default OrderForm;
