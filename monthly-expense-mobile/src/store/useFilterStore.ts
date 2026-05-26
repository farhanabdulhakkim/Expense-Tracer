import { create } from 'zustand';

export type Timeframe = 'today' | 'week' | 'month' | 'year' | 'all';

interface FilterState {
  timeframe: Timeframe;
  setTimeframe: (timeframe: Timeframe) => void;
}

export const useFilterStore = create<FilterState>((set) => ({
  timeframe: 'month', // Default is current month
  setTimeframe: (timeframe) => set({ timeframe }),
}));
