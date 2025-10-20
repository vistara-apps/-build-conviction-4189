import React, { useState, useEffect } from 'react';
import { Market } from '../types/market';
import { useMarketStore } from '../store/marketStore';
import { aiResolutionEngine } from '../services/aiResolution';
import { ArrowLeft, Clock, DollarSign, Users, Brain, FileText, ExternalLink, TrendingUp } from 'lucide-react';
import { formatDistance } from 'date-fns';
import { PredictionModal } from './PredictionModal';

interface MarketDetailsProps {
  marketId: string;
  onBack: () => void;
}

export const MarketDetails: React.FC<MarketDetailsProps> = ({ marketId, onBack }) => {
  const { getMarketById, getPredictionsByMarket } = useMarketStore();
  const [showPredictionModal, setShowPredictionModal] = useState(false);
  const [selectedOutcome, setSelectedOutcome] = useState<string>('');
  const [aiInsight, setAiInsight] = useState<string>('');
  const [loadingInsight, setLoadingInsight] = useState(false);

  const market = getMarketById(marketId);
  const predictions = getPredictionsByMarket(marketId);

  useEffect(() => {
    if (market) {
      loadAiInsight();
    }
  }, [market]);

  const loadAiInsight = async () => {
    if (!market) return;
    
    try {
      setLoadingInsight(true);
      const insight = await aiResolutionEngine.getMarketInsights(market.question);
      setAiInsight(insight);
    } catch (error) {
      console.error('Failed to load AI insight:', error);
      setAiInsight('AI analysis temporarily unavailable.');
    } finally {
      setLoadingInsight(false);
    }
  };

  const handlePredict = (outcome: string) => {
    setSelectedOutcome(outcome);
    setShowPredictionModal(true);
  };

  if (!market) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Market not found</p>
        <button onClick={onBack} className="btn-primary mt-4">
          Go Back
        </button>
      </div>
    );
  }

  const timeRemaining = formatDistance(new Date(market.marketCloseTimestamp), new Date(), { addSuffix: true });
  const isActive = market.status === 'open' && Date.now() < market.marketCloseTimestamp;
  const totalPredictions = predictions.length;
  const totalVolume = predictions.reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <button onClick={onBack} className="btn-ghost p-2">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-2xl font-bold">Market Details</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Market Card */}
          <div className="card p-6">
            {/* Status and Category */}
            <div className="flex items-center gap-2 mb-4">
              <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                market.status === 'open' ? 'bg-success/10 text-success' : 
                market.status === 'resolved' ? 'bg-accent/10 text-accent' : 
                'bg-warning/10 text-warning'
              }`}>
                {market.status.toUpperCase()}
              </div>
              {market.category && (
                <span className="text-sm text-muted-foreground bg-muted px-2 py-1 rounded-full">
                  {market.category}
                </span>
              )}
            </div>

            {/* Question */}
            <h2 className="text-xl font-semibold mb-4">{market.question}</h2>

            {/* Description */}
            {market.description && (
              <p className="text-muted-foreground mb-6">{market.description}</p>
            )}

            {/* Outcomes with Probabilities */}
            <div className="mb-6">
              <h3 className="font-medium mb-4">Market Outcomes</h3>
              <div className="space-y-3">
                {market.outcomes.map((outcome) => {
                  const probability = market.probabilityData?.[outcome] || 0;
                  return (
                    <div key={outcome} className="bg-muted/50 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">{outcome}</span>
                        <span className="text-lg font-bold text-success">
                          {(probability * 100).toFixed(1)}%
                        </span>
                      </div>
                      <div className="w-full h-2 bg-background rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-success transition-all duration-300"
                          style={{ width: `${probability * 100}%` }}
                        />
                      </div>
                      {isActive && (
                        <button
                          onClick={() => handlePredict(outcome)}
                          className="btn-primary text-sm mt-3 w-full"
                        >
                          Predict: {outcome}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Resolution Criteria */}
            <div className="border-t pt-6">
              <h3 className="flex items-center gap-2 font-medium mb-3">
                <FileText className="w-4 h-4" />
                Resolution Criteria
              </h3>
              <p className="text-muted-foreground mb-4">{market.resolutionCriteria}</p>
              {market.resolutionSource && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <ExternalLink className="w-4 h-4" />
                  <span>Source: {market.resolutionSource}</span>
                </div>
              )}
            </div>
          </div>

          {/* AI Insights */}
          <div className="card p-6">
            <h3 className="flex items-center gap-2 font-medium mb-4">
              <Brain className="w-5 h-5 text-accent" />
              AI Market Analysis
            </h3>
            {loadingInsight ? (
              <div className="animate-pulse">
                <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-muted rounded w-1/2"></div>
              </div>
            ) : (
              <p className="text-muted-foreground">{aiInsight}</p>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Market Stats */}
          <div className="card p-6">
            <h3 className="font-medium mb-4">Market Statistics</h3>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <DollarSign className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Total Volume</p>
                  <p className="font-semibold">${market.currentVolume.toLocaleString()}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <Users className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Predictions</p>
                  <p className="font-semibold">{totalPredictions}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Closes</p>
                  <p className="font-semibold text-sm">{timeRemaining}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <TrendingUp className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Liquidity</p>
                  <p className="font-semibold">${market.initialLiquidity}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Predictions */}
          {predictions.length > 0 && (
            <div className="card p-6">
              <h3 className="font-medium mb-4">Recent Predictions</h3>
              <div className="space-y-3">
                {predictions.slice(-5).reverse().map((prediction) => (
                  <div key={prediction.predictionId} className="flex items-center justify-between text-sm">
                    <div>
                      <p className="font-medium">{prediction.chosenOutcome}</p>
                      <p className="text-muted-foreground">${prediction.amount}</p>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {formatDistance(new Date(prediction.timestamp), new Date(), { addSuffix: true })}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Prediction Modal */}
      <PredictionModal
        market={market}
        selectedOutcome={selectedOutcome}
        isOpen={showPredictionModal}
        onClose={() => setShowPredictionModal(false)}
      />
    </div>
  );
};