import React, { useState } from 'react';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { Search, TrendingUp, Clock, Filter, Brain, Zap } from 'lucide-react';
import { useMarketStore } from './store/marketStore';
import { MarketCard } from './components/MarketCard';
import { CreateMarketFrame } from './components/CreateMarketFrame';
import { MarketDetails } from './components/MarketDetails';
import { PredictionModal } from './components/PredictionModal';
import { FarcasterFrame } from './components/FarcasterFrame';

function App() {
  const { markets } = useMarketStore();
  const [currentView, setCurrentView] = useState<'home' | 'market-details' | 'create'>('home');
  const [selectedMarketId, setSelectedMarketId] = useState<string>('');
  const [showPredictionModal, setShowPredictionModal] = useState(false);
  const [predictionMarket, setPredictionMarket] = useState<any>(null);
  const [selectedOutcome, setSelectedOutcome] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('');
  const [sortBy, setSortBy] = useState<'volume' | 'recent' | 'closing'>('volume');

  const filteredMarkets = markets
    .filter(market => {
      const matchesSearch = market.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           market.description?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = !filterCategory || market.category === filterCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'volume':
          return b.currentVolume - a.currentVolume;
        case 'recent':
          return b.marketOpenTimestamp - a.marketOpenTimestamp;
        case 'closing':
          return a.marketCloseTimestamp - b.marketCloseTimestamp;
        default:
          return 0;
      }
    });

  const categories = ['Cryptocurrency', 'Technology', 'Politics', 'Sports', 'Entertainment', 'Science', 'Business'];

  const handleMarketClick = (marketId: string) => {
    setSelectedMarketId(marketId);
    setCurrentView('market-details');
  };

  const handlePredict = (market: any, outcome: string) => {
    setPredictionMarket(market);
    setSelectedOutcome(outcome);
    setShowPredictionModal(true);
  };

  const stats = {
    totalMarkets: markets.length,
    totalVolume: markets.reduce((sum, m) => sum + m.currentVolume, 0),
    activeMarkets: markets.filter(m => m.status === 'open').length,
  };

  if (currentView === 'market-details') {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-6">
          <MarketDetails
            marketId={selectedMarketId}
            onBack={() => setCurrentView('home')}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-500 rounded-lg flex items-center justify-center">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold">Conviction Markets</h1>
                <p className="text-xs text-muted-foreground">AI-Powered Predictions</p>
              </div>
            </div>
            <ConnectButton />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {currentView === 'home' && (
          <>
            {/* Hero Section */}
            <div className="text-center mb-12">
              <div className="flex items-center justify-center gap-2 mb-4">
                <Zap className="w-8 h-8 text-accent" />
                <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
                  Predict the Future
                </h1>
              </div>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
                Permissionless prediction markets powered by AI resolution and Farcaster social engagement. 
                Create markets on any topic, place predictions, and shape the narrative.
              </p>
              
              {/* Stats */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-2xl mx-auto mb-8">
                <div className="bg-card/50 rounded-lg p-4">
                  <div className="text-2xl font-bold text-success">{stats.totalMarkets}</div>
                  <div className="text-sm text-muted-foreground">Total Markets</div>
                </div>
                <div className="bg-card/50 rounded-lg p-4">
                  <div className="text-2xl font-bold text-accent">${stats.totalVolume.toLocaleString()}</div>
                  <div className="text-sm text-muted-foreground">Total Volume</div>
                </div>
                <div className="bg-card/50 rounded-lg p-4">
                  <div className="text-2xl font-bold text-primary">{stats.activeMarkets}</div>
                  <div className="text-sm text-muted-foreground">Active Markets</div>
                </div>
              </div>

              <button
                onClick={() => setCurrentView('create')}
                className="btn-primary text-lg px-8 py-3"
              >
                Create Your First Market
              </button>
            </div>

            {/* Farcaster Frame Demo */}
            <div className="mb-12">
              <h2 className="text-2xl font-bold text-center mb-6">Farcaster Integration</h2>
              <div className="flex justify-center">
                <FarcasterFrame />
              </div>
            </div>

            {/* Search and Filters */}
            <div className="mb-8">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="Search markets..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="input pl-10 w-full"
                  />
                </div>
                
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="input w-full sm:w-48"
                >
                  <option value="">All Categories</option>
                  {categories.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
                
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="input w-full sm:w-40"
                >
                  <option value="volume">By Volume</option>
                  <option value="recent">Most Recent</option>
                  <option value="closing">Closing Soon</option>
                </select>
              </div>
            </div>

            {/* Markets Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mb-12">
              {/* Create Market Card */}
              <CreateMarketFrame onSuccess={() => {/* Optional refresh */}} />
              
              {/* Market Cards */}
              {filteredMarkets.map((market) => (
                <MarketCard
                  key={market.marketId}
                  market={market}
                  onClick={() => handleMarketClick(market.marketId)}
                  showPredictButton={true}
                  onPredict={(outcome) => handlePredict(market, outcome)}
                />
              ))}
            </div>

            {filteredMarkets.length === 0 && searchQuery && (
              <div className="text-center py-12">
                <p className="text-muted-foreground mb-4">No markets found matching your search.</p>
                <button
                  onClick={() => setSearchQuery('')}
                  className="btn-ghost"
                >
                  Clear Search
                </button>
              </div>
            )}
          </>
        )}

        {currentView === 'create' && (
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <h1 className="text-3xl font-bold">Create Prediction Market</h1>
              <button
                onClick={() => setCurrentView('home')}
                className="btn-ghost"
              >
                Back to Markets
              </button>
            </div>
            <CreateMarketFrame onSuccess={() => setCurrentView('home')} />
          </div>
        )}
      </main>

      {/* Prediction Modal */}
      {showPredictionModal && predictionMarket && (
        <PredictionModal
          market={predictionMarket}
          selectedOutcome={selectedOutcome}
          isOpen={showPredictionModal}
          onClose={() => setShowPredictionModal(false)}
        />
      )}

      {/* Footer */}
      <footer className="border-t border-border mt-20">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center text-muted-foreground">
            <p className="mb-2">Conviction Markets - Predict the Future, Shape the Narrative</p>
            <p className="text-sm">Powered by AI Resolution • Built on Base • Integrated with Farcaster</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;