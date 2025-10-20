export interface Market {
  marketId: string;
  creatorFid: string;
  question: string;
  outcomes: string[];
  resolutionCriteria: string;
  resolutionSource?: string;
  marketOpenTimestamp: number;
  marketCloseTimestamp: number;
  resolvedTimestamp?: number;
  winningOutcome?: string;
  currentVolume: number;
  initialLiquidity: number;
  status: 'open' | 'closed' | 'resolving' | 'resolved' | 'disputed';
  creationTxHash?: string;
  description?: string;
  category?: string;
  probabilityData?: { [outcome: string]: number };
}

export interface Prediction {
  predictionId: string;
  marketId: string;
  userFid: string;
  chosenOutcome: string;
  amount: number;
  timestamp: number;
  predictionTxHash?: string;
  potentialPayout?: number;
}

export interface ResolutionEvidence {
  evidenceId: string;
  marketId: string;
  userFid: string;
  evidenceText: string;
  evidenceUrl?: string;
  timestamp: number;
}

export interface AIResolutionData {
  outcome: string;
  confidence: number;
  reasoning: string;
  sources: string[];
}