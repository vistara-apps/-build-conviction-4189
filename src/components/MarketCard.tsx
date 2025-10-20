import React from 'react';
import { Market } from '../types/market';
import { Clock, Users, DollarSign, TrendingUp, Activity } from 'lucide-react';
import { formatDistance } from 'date-fns';

interface MarketCardProps {
  market: Market;
  onClick?: () => void;
  showPredictButton?: boolean;
  onPredict?: (outcome: string) => void;
}

export const MarketCard: React.FC<MarketCardProps> = ({ 
  market, 
  onClick, 
  showPredictButton = false,
  onPredict 
}) => {
  const timeRemaining = formatDistance(new Date(market.marketCloseTimestamp), new Date(), { addSuffix: true });
  const isActive = market.status === 'open' && Date.now() < market.marketCloseTimestamp;

  const getStatusColor = (status: Market['status']) => {
    switch (status) {
      case 'open': return 'text-success';
      case 'closed': return 'text-warning';
      case 'resolved': return 'text-accent';
      case 'resolving': return 'text-warning animate-pulse';
      case 'disputed': return 'text-destructive';
      default: return 'text-muted-foreground';
    }
  };

  const getTopOutcome = () => {
    if (!market.probabilityData) return null;
    return Object.entries(market.probabilityData)
      .sort(([,a], [,b]) => b - a)[0];
  };

  const topOutcome = getTopOutcome();

  return (
    <div 
      className={`card p-6 hover:shadow-lg transition-all duration-300 cursor-pointer ${
        isActive ? 'ring-1 ring-success/20' : ''
      }`}
      onClick={onClick}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(market.status)} bg-current/10`}>
            {market.status.toUpperCase()}
          </div>
          {market.category && (
            <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">
              {market.category}
            </span>
          )}
        </div>
        {isActive && <Activity className="w-4 h-4 text-success animate-pulse" />}
      </div>

      {/* Question */}
      <h3 className="font-semibold text-lg mb-3 line-clamp-2 leading-tight">
        {market.question}
      </h3>

      {/* Description */}
      {market.description && (
        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
          {market.description}
        </p>
      )}

      {/* Probability Data */}
      {market.probabilityData && (
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Market Odds</span>
            {topOutcome && (
              <span className="text-sm text-success">
                {topOutcome[0]}: {(topOutcome[1] * 100).toFixed(1)}%
              </span>
            )}
          </div>
          <div className="space-y-2">
            {Object.entries(market.probabilityData)
              .sort(([,a], [,b]) => b - a)
              .slice(0, 2)
              .map(([outcome, probability]) => (
                <div key={outcome} className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{outcome}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-20 h-2 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-accent transition-all duration-300"
                        style={{ width: `${probability * 100}%` }}
                      />
                    </div>
                    <span className="text-sm font-medium min-w-[3rem] text-right">
                      {(probability * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Market Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-4 text-sm">
        <div className="flex items-center gap-2">
          <DollarSign className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-muted-foreground">Volume</p>
            <p className="font-medium">${market.currentVolume.toLocaleString()}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-muted-foreground">Closes</p>
            <p className="font-medium text-xs">{timeRemaining}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 col-span-2 sm:col-span-1">
          <TrendingUp className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-muted-foreground">Liquidity</p>
            <p className="font-medium">${market.initialLiquidity}</p>
          </div>
        </div>
      </div>

      {/* Predict Buttons */}
      {showPredictButton && isActive && onPredict && (
        <div className="flex gap-2 flex-wrap">
          {market.outcomes.slice(0, 2).map((outcome) => (
            <button
              key={outcome}
              onClick={(e) => {
                e.stopPropagation();
                onPredict(outcome);
              }}
              className="btn-primary text-sm flex-1 min-w-0"
            >
              Predict: {outcome}
            </button>
          ))}
        </div>
      )}

      {/* View Details */}
      {!showPredictButton && (
        <button className="btn-ghost w-full text-sm">
          View Market Details
        </button>
      )}
    </div>
  );
};