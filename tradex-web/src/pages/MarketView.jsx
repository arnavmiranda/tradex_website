import React, { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { createChart, CandlestickSeries } from 'lightweight-charts';
import useAppStore from '../store/useAppStore';
import PriceCell from '../components/common/PriceCell';
import TradingPanel from '../components/market/TradingPanel';

const MarketView = () => {
  const { symbol } = useParams();
  const navigate = useNavigate();
  const chartContainerRef = useRef();
  const chartRef = useRef(null);
  const candlestickSeriesRef = useRef(null);
  const { socket, marketData, marketDepth } = useAppStore();
  
  const [loading, setLoading] = useState(true);

  const data = marketData[symbol] || { ltp: 0, change: 0, changePercent: 0, volume: 0 };
  const depth = marketDepth[symbol] || { bids: [], asks: [] };
  const isPositive = data.change >= 0;

  useEffect(() => {
     if (symbol) {
         localStorage.setItem('lastViewedSymbol', symbol);
     } else {
         const lastViewed = localStorage.getItem('lastViewedSymbol') || 'RELIANCE';
         navigate(`/dashboard/market/${lastViewed}`, { replace: true });
     }
  }, [symbol, navigate]);

  useEffect(() => {
    if (socket && symbol) {
      socket.emit('subscribe:symbol', { symbol });
      return () => socket.emit('unsubscribe:symbol', { symbol });
    }
  }, [socket, symbol]);

  useEffect(() => {
    if (!chartContainerRef.current || !symbol) return;

    const handleResize = () => {
      if (chartContainerRef.current && chartRef.current) {
         chartRef.current.applyOptions({ width: chartContainerRef.current.clientWidth });
      }
    };

    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { type: 'solid', color: '#080D1A' },
        textColor: '#9CA3AF',
        fontFamily: 'IBM Plex Mono',
      },
      grid: {
        vertLines: { color: '#1F2937', style: 1 },
        horzLines: { color: '#1F2937', style: 1 },
      },
      width: chartContainerRef.current.clientWidth,
      height: chartContainerRef.current.clientHeight,
      timeScale: {
        timeVisible: true,
        secondsVisible: false,
      },
      crosshair: {
        mode: 0,
      }
    });

    const candlestickSeries = chart.addSeries(CandlestickSeries, {
      upColor: '#10B981',
      downColor: '#EF4444', 
      borderVisible: false,
      wickUpColor: '#10B981',
      wickDownColor: '#EF4444'
    });

    chartRef.current = chart;
    candlestickSeriesRef.current = candlestickSeries;

    fetch(`http://localhost:5000/api/v1/market/ohlc/${symbol}?interval=5m`)
      .then(async res => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.json();
      })
      .then(ohlc => {
        if (Array.isArray(ohlc) && ohlc.length > 0) {
            candlestickSeries.setData(ohlc);
        }
        setLoading(false);
      })
      .catch(err => {
          console.error("Chart data injection blocked safely:", err);
          setLoading(false);
      });

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      chart.remove();
    };
  }, [symbol]);

  if (!symbol) return null;

  return (
    <div className="flex h-full w-full">
      {/* LEFT ZONE: Trading Panel */}
      <TradingPanel symbol={symbol} />

      {/* CENTER ZONE: Chart */}
      <div className="flex-1 flex flex-col border-r border-[#1F2937]">
        
        {/* Ribbon Header */}
        <div className="h-16 border-b border-[#1F2937] flex items-center px-6 bg-base justify-between">
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-3">
              <h1 className="text-xl font-bold font-sans tracking-tight">{symbol}</h1>
            </div>
            <div>
              <span className="text-xs text-gray-400 font-sans tracking-widest font-medium uppercase">NSE EQ</span>
            </div>
            
            <div className="flex items-baseline space-x-3 ml-4">
              <PriceCell 
                value={data.ltp} 
                className="text-2xl font-semibold tracking-tight" 
                formatter={(v) => `₹${v.toFixed(2)}`} 
              />
              <span className={`text-sm font-mono font-medium ${isPositive ? 'text-emerald' : 'text-red'}`}>
                {isPositive ? '+' : ''}{data.change.toFixed(2)} ({data.changePercent.toFixed(2)}%)
              </span>
            </div>
          </div>
          
          <div className="hidden lg:flex space-x-8 text-xs">
            <div>
              <div className="text-gray-400 mb-1 font-sans tracking-widest uppercase font-bold text-[10px]">Vol</div>
              <PriceCell value={data.volume} className="font-mono text-gray-200" formatter={(v) => v.toLocaleString()} />
            </div>
          </div>
        </div>

        {/* Dynamic Chart Injector */}
        <div className="flex-1 relative bg-[#080D1A]" ref={chartContainerRef}>
          {loading && (
            <div className="absolute inset-0 flex items-center justify-center text-gray-500 font-mono text-sm z-10 bg-[#080D1A]/80">
              Loading historic tick data...
            </div>
          )}
        </div>
      </div>

      {/* RIGHT ZONE: Order Book (Full Height) */}
      <div className="w-80 lg:w-96 flex flex-col bg-[#0a101d] overflow-hidden border-l border-[#1F2937]">
        {/* Order Book Panel */}
        <div className="flex-1 flex flex-col overflow-hidden min-h-0">
          <div className="p-4 border-b border-[#1F2937] bg-[#0a101d]">
            <h3 className="text-xs uppercase text-gray-400 font-bold tracking-widest font-sans">Depth / Order Book</h3>
          </div>
          
          <div className="flex justify-between px-6 py-3 text-[10px] text-gray-400 border-b border-[#1F2937] font-sans tracking-widest font-bold">
            <div className="w-1/3 text-left">BID QTY</div>
            <div className="w-1/3 text-center">PRICE</div>
            <div className="w-1/3 text-right">ASK QTY</div>
          </div>

          <div className="flex-1 overflow-y-auto overflow-x-hidden flex flex-col justify-start">
            <div className="flex flex-col justify-end">
               {depth.asks.slice().reverse().map((ask, i) => (
                  <div key={`ask-${i}`} className="flex justify-between text-[11px] font-mono relative py-1.5 px-6 group hover:bg-[#1F2937]/40 cursor-pointer transition-colors">
                    <div className="absolute inset-y-0 right-0 bg-red/10 group-hover:bg-red/20 transition-colors" style={{ width: `${Math.min((ask.qty/500)*100, 100)}%` }}></div>
                    <div className="w-1/3 text-left text-gray-500 z-10">-</div>
                    <div className="w-1/3 text-center text-red font-semibold z-10">{ask.price.toFixed(2)}</div>
                    <div className="w-1/3 text-right text-gray-200 z-10"><PriceCell value={ask.qty} className="bg-transparent!"/></div>
                  </div>
               ))}
            </div>

            <div className="flex justify-center items-center py-3 my-1 border-y border-[#1F2937] bg-[#080D1A] text-[10px] tracking-widest text-gray-400 font-sans font-bold shadow-inner flex-shrink-0">
               SPREAD: <span className="font-mono ml-3 text-gray-300">{depth.asks.length > 0 ? (depth.asks[0].price - depth.bids[0].price).toFixed(2) : '0.00'}</span>
            </div>

            <div className="flex flex-col justify-start">
               {depth.bids.map((bid, i) => (
                  <div key={`bid-${i}`} className="flex justify-between text-[11px] font-mono relative py-1.5 px-6 group hover:bg-[#1F2937]/40 cursor-pointer transition-colors">
                    <div className="absolute inset-y-0 left-0 bg-emerald/10 group-hover:bg-emerald/20 transition-colors" style={{ width: `${Math.min((bid.qty/500)*100, 100)}%` }}></div>
                    <div className="w-1/3 text-left text-gray-200 z-10"><PriceCell value={bid.qty} className="bg-transparent!"/></div>
                    <div className="w-1/3 text-center text-emerald font-semibold z-10">{bid.price.toFixed(2)}</div>
                    <div className="w-1/3 text-right text-gray-500 z-10">-</div>
                  </div>
               ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MarketView;
