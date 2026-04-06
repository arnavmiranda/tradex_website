import React from 'react';
import OrderForm from './OrderForm';

const TradingPanel = ({ symbol }) => {
  return (
    <div className="w-80 lg:w-96 border-r border-[#1F2937] bg-[#0a101d] h-full flex flex-col z-40 overflow-hidden">
      <div className="px-6 py-4 border-b border-[#1F2937] bg-[#0a101d] flex justify-between items-center">
          <span className="text-xs font-bold text-gray-400 uppercase tracking-widest font-sans">Trading Panel</span>
      </div>
      
      <div className="flex-1 overflow-y-auto w-full flex flex-col scrollbar-thin">
          {symbol ? (
              <OrderForm symbol={symbol} />
          ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
                  <span className="text-gray-500 font-sans text-xs">Select an instrument to trade</span>
              </div>
          )}
      </div>
    </div>
  );
};

export default TradingPanel;
