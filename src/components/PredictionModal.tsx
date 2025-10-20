import React, { useState } from 'react';
import { Market } from '../types/market';
import { DollarSign, TrendingUp, X } from 'lucide-react';
import { useMarketStore } from '../store/marketStore';
import { usePaymentContext } from '../hooks/usePaymentContext';

interface PredictionModalProps {
  market: Market;
  selectedOutcome?: string;
  isOpen: boolean;
  onClose: () => void;
}

export const PredictionModal: React.FC<PredictionModalProps> = ({
  market,
  selectedOutcome,
  isOpen,
  onClose
}) => {
  const [outcome, setOutcome] = useState(selectedOutcome || market.outcomes[0]);
  const [amount, setAmount] = useState('10');
  const [loading, setLoading] = useState(false);
  const [paid, setPaid] = useState(false);

  const { addPrediction } = useMarketStore();
  const { createSession } = usePaymentContext();

  const calculatePayout = () => {
    const probability = market.probabilityData?.[outcome] || 0.5;
    const betAmount = parseFloat(amount) || 0;
    const impliedOdds = 1 / probability;
    return betAmount * impliedOdds;
  };

  const handlePredict = async () => {
    try {
      setLoading(true);
      
      // Payment for prediction
      await createSession(`$${(parseFloat(amount) * 0.01).toFixed(3)}`); // 1% fee
      setPaid(true);
      
      // Add prediction
      addPrediction({
        marketId: market.marketId,
        userFid: 'current_user', // In real app, get from auth
        chosenOutcome: outcome,
        amount: parseFloat(amount),
        potentialPayout: calculatePayout()
      });

      onClose();
      
    } catch (error) {
      console.error('Prediction failed:', error);
      alert('Prediction failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="card p-6 w-full max-w-md animate-slide-up">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold">Place Prediction</h2>
          <button onClick={onClose} className="btn-ghost p-2">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Market Question */}
        <div className="mb-6">
          <h3 className="font-medium mb-2 line-clamp-2">{market.question}</h3>
          <div className="text-sm text-muted-foreground">
            Volume: ${market.currentVolume.toLocaleString()}
          </div>
        </div>

        {/* Outcome Selection */}
        <div className="mb-6">
          <label className="text-sm font-medium mb-2 block">Select Outcome</label>
          <div className="space-y-2">
            {market.outcomes.map((outcomeOption) => {
              const probability = market.probabilityData?.[outcomeOption] || 0;
              return (
                <label key={outcomeOption} className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-muted/50">
                  <input
                    type="radio"
                    name="outcome"
                    value={outcomeOption}
                    checked={outcome === outcomeOption}
                    onChange={(e) => setOutcome(e.target.value)}
                    className="text-primary"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{outcomeOption}</span>
                      <span className="text-sm text-success">
                        {(probability * 100).toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </label>
              );
            })}
          </div>
        </div>

        {/* Amount Input */}
        <div className="mb-6">
          <label className="flex items-center gap-2 text-sm font-medium mb-2">
            <DollarSign className="w-4 h-4" />
            Prediction Amount
          </label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            min="1"
            max="10000"
            step="1"
            className="input w-full"
            placeholder="Enter amount"
          />
          
          {/* Quick amounts */}
          <div className="flex gap-2 mt-2">
            {['10', '25', '50', '100'].map((quickAmount) => (
              <button
                key={quickAmount}
                onClick={() => setAmount(quickAmount)}
                className="btn-ghost text-xs px-3 py-1"
              >
                ${quickAmount}
              </button>
            ))}
          </div>
        </div>

        {/* Payout Calculation */}
        <div className="bg-muted/50 rounded-lg p-4 mb-6">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-success" />
            <span className="text-sm font-medium">Potential Payout</span>
          </div>
          <div className="text-2xl font-bold text-success">
            ${calculatePayout().toFixed(2)}
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            Profit: ${(calculatePayout() - parseFloat(amount || '0')).toFixed(2)}
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={handlePredict}
          disabled={!amount || parseFloat(amount) < 1 || loading}
          className="btn-primary w-full py-3"
        >
          {loading ? 'Processing...' : `Predict: ${outcome}`}
        </button>

        {/* Disclaimer */}
        <p className="text-xs text-muted-foreground mt-4 text-center">
          Predictions are subject to platform fees and market resolution by AI.
        </p>
      </div>
    </div>
  );
};