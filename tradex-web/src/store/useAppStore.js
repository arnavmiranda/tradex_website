import { create } from 'zustand';

const useAppStore = create((set) => ({
  socket: null,
  setSocket: (socket) => set({ socket }),
  
  marketData: {}, // { RELIANCE: { ltp, change, changePercent, volume } }
  marketDepth: {}, // { RELIANCE: { bids: [], asks: [] } }
  
  updateMarketData: (symbol, data) => set((state) => ({
    marketData: {
      ...state.marketData,
      [symbol]: { ...state.marketData[symbol], ...data }
    }
  })),

  updateMarketDepth: (symbol, data) => set((state) => ({
    marketDepth: {
      ...state.marketDepth,
      [symbol]: data
    }
  }))
}));

export default useAppStore;
