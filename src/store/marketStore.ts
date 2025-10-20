import { create } from 'zustand';
import { Market, Prediction, ResolutionEvidence } from '../types/market';
import { v4 as uuidv4 } from 'uuid';

interface MarketStore {
  markets: Market[];
  predictions: Prediction[];
  resolutionEvidence: ResolutionEvidence[];
  loading: boolean;
  error: string | null;
  
  // Actions
  addMarket: (market: Omit<Market, 'marketId' | 'currentVolume' | 'status'>) => void;
  updateMarket: (marketId: string, updates: Partial<Market>) => void;
  addPrediction: (prediction: Omit<Prediction, 'predictionId' | 'timestamp'>) => void;
  addEvidence: (evidence: Omit<ResolutionEvidence, 'evidenceId' | 'timestamp'>) => void;
  getMarketById: (marketId: string) => Market | undefined;
  getMarketsByCategory: (category: string) => Market[];
  getPredictionsByMarket: (marketId: string) => Prediction[];
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

// Mock data for demonstration
const mockMarkets: Market[] = [
  {
    marketId: '1',
    creatorFid: 'user123',
    question: 'Will Bitcoin reach $100,000 by end of 2024?',
    outcomes: ['Yes', 'No'],
    resolutionCriteria: 'Bitcoin price must reach or exceed $100,000 USD on any major exchange by December 31, 2024',
    resolutionSource: 'CoinGecko, CoinMarketCap',
    marketOpenTimestamp: Date.now() - 86400000, // 1 day ago
    marketCloseTimestamp: Date.now() + 86400000 * 30, // 30 days from now
    currentVolume: 15420.50,
    initialLiquidity: 1000,
    status: 'open',
    description: 'A prediction on whether Bitcoin will reach the psychological milestone of $100,000 by the end of 2024.',
    category: 'Cryptocurrency',
    probabilityData: { 'Yes': 0.35, 'No': 0.65 }
  },
  {
    marketId: '2',
    creatorFid: 'user456',
    question: 'Will AI achieve AGI by 2030?',
    outcomes: ['Yes', 'No', 'Unclear/Disputed'],
    resolutionCriteria: 'AGI defined as AI system passing comprehensive Turing test and demonstrating human-level performance across diverse cognitive tasks',
    marketOpenTimestamp: Date.now() - 172800000, // 2 days ago
    marketCloseTimestamp: Date.now() + 86400000 * 60, // 60 days from now
    currentVolume: 8950.75,
    initialLiquidity: 500,
    status: 'open',
    description: 'Will artificial general intelligence be achieved by 2030?',
    category: 'Technology',
    probabilityData: { 'Yes': 0.25, 'No': 0.60, 'Unclear/Disputed': 0.15 }
  },
  {
    marketId: '3',
    creatorFid: 'user789',
    question: 'Who will win the 2024 US Presidential Election?',
    outcomes: ['Democrat', 'Republican', 'Third Party/Independent'],
    resolutionCriteria: 'Winner determined by Electoral College results certified by Congress',
    marketOpenTimestamp: Date.now() - 259200000, // 3 days ago
    marketCloseTimestamp: Date.now() + 86400000 * 90, // 90 days from now
    currentVolume: 25600.25,
    initialLiquidity: 2000,
    status: 'open',
    description: 'Prediction market for the 2024 United States Presidential Election outcome.',
    category: 'Politics',
    probabilityData: { 'Democrat': 0.48, 'Republican': 0.47, 'Third Party/Independent': 0.05 }
  }
];

export const useMarketStore = create<MarketStore>((set, get) => ({
  markets: mockMarkets,
  predictions: [],
  resolutionEvidence: [],
  loading: false,
  error: null,

  addMarket: (marketData) => {
    const newMarket: Market = {
      ...marketData,
      marketId: uuidv4(),
      currentVolume: 0,
      status: 'open',
      probabilityData: marketData.outcomes.reduce((acc, outcome) => {
        acc[outcome] = 1 / marketData.outcomes.length;
        return acc;
      }, {} as { [outcome: string]: number })
    };
    
    set((state) => ({
      markets: [...state.markets, newMarket]
    }));
  },

  updateMarket: (marketId, updates) => {
    set((state) => ({
      markets: state.markets.map(market =>
        market.marketId === marketId ? { ...market, ...updates } : market
      )
    }));
  },

  addPrediction: (predictionData) => {
    const newPrediction: Prediction = {
      ...predictionData,
      predictionId: uuidv4(),
      timestamp: Date.now()
    };
    
    set((state) => ({
      predictions: [...state.predictions, newPrediction]
    }));
    
    // Update market volume
    const { updateMarket } = get();
    const market = get().getMarketById(predictionData.marketId);
    if (market) {
      updateMarket(predictionData.marketId, {
        currentVolume: market.currentVolume + predictionData.amount
      });
    }
  },

  addEvidence: (evidenceData) => {
    const newEvidence: ResolutionEvidence = {
      ...evidenceData,
      evidenceId: uuidv4(),
      timestamp: Date.now()
    };
    
    set((state) => ({
      resolutionEvidence: [...state.resolutionEvidence, newEvidence]
    }));
  },

  getMarketById: (marketId) => {
    return get().markets.find(market => market.marketId === marketId);
  },

  getMarketsByCategory: (category) => {
    return get().markets.filter(market => market.category === category);
  },

  getPredictionsByMarket: (marketId) => {
    return get().predictions.filter(prediction => prediction.marketId === marketId);
  },

  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error })
}));