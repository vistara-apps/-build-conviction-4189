import React, { useState } from 'react';
import { Plus, DollarSign, Clock, FileText, Target } from 'lucide-react';
import { useMarketStore } from '../store/marketStore';
import { usePaymentContext } from '../hooks/usePaymentContext';

interface CreateMarketFrameProps {
  onSuccess?: () => void;
}

export const CreateMarketFrame: React.FC<CreateMarketFrameProps> = ({ onSuccess }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [paid, setPaid] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const { addMarket } = useMarketStore();
  const { createSession } = usePaymentContext();

  const [formData, setFormData] = useState({
    question: '',
    description: '',
    outcomes: ['', ''],
    resolutionCriteria: '',
    resolutionSource: '',
    category: '',
    duration: '7', // days
    initialLiquidity: '100'
  });

  const handlePayment = async () => {
    try {
      setLoading(true);
      await createSession('$0.005'); // Market creation fee
      setPaid(true);
      setStep(2);
    } catch (error) {
      console.error('Payment failed:', error);
      alert('Payment failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const addOutcome = () => {
    if (formData.outcomes.length < 5) {
      setFormData(prev => ({
        ...prev,
        outcomes: [...prev.outcomes, '']
      }));
    }
  };

  const removeOutcome = (index: number) => {
    if (formData.outcomes.length > 2) {
      setFormData(prev => ({
        ...prev,
        outcomes: prev.outcomes.filter((_, i) => i !== index)
      }));
    }
  };

  const updateOutcome = (index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      outcomes: prev.outcomes.map((outcome, i) => i === index ? value : outcome)
    }));
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      
      const now = Date.now();
      const duration = parseInt(formData.duration) * 24 * 60 * 60 * 1000; // Convert days to milliseconds
      
      addMarket({
        creatorFid: 'current_user', // In real app, get from auth
        question: formData.question,
        description: formData.description,
        outcomes: formData.outcomes.filter(o => o.trim()),
        resolutionCriteria: formData.resolutionCriteria,
        resolutionSource: formData.resolutionSource,
        category: formData.category,
        marketOpenTimestamp: now,
        marketCloseTimestamp: now + duration,
        initialLiquidity: parseFloat(formData.initialLiquidity)
      });

      // Reset form
      setFormData({
        question: '',
        description: '',
        outcomes: ['', ''],
        resolutionCriteria: '',
        resolutionSource: '',
        category: '',
        duration: '7',
        initialLiquidity: '100'
      });
      
      setStep(1);
      setPaid(false);
      setIsOpen(false);
      onSuccess?.();
      
    } catch (error) {
      console.error('Failed to create market:', error);
      alert('Failed to create market. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const isFormValid = () => {
    return formData.question.trim() && 
           formData.resolutionCriteria.trim() &&
           formData.outcomes.filter(o => o.trim()).length >= 2;
  };

  if (!isOpen) {
    return (
      <div className="card p-6 text-center border-dashed border-2 hover:border-accent transition-colors">
        <div className="mb-4">
          <Plus className="w-12 h-12 mx-auto text-muted-foreground" />
        </div>
        <h3 className="font-semibold text-lg mb-2">Create New Market</h3>
        <p className="text-muted-foreground mb-4">
          Launch a prediction market on any topic. Powered by AI resolution.
        </p>
        <button 
          onClick={() => setIsOpen(true)}
          className="btn-primary"
        >
          Get Started
        </button>
      </div>
    );
  }

  return (
    <div className="card p-6 max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold">Create Prediction Market</h2>
        <button 
          onClick={() => setIsOpen(false)}
          className="btn-ghost px-2 py-1 text-sm"
        >
          Cancel
        </button>
      </div>

      {/* Progress indicator */}
      <div className="flex items-center mb-8">
        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
          step >= 1 ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
        }`}>
          {paid ? '✓' : '1'}
        </div>
        <div className={`flex-1 h-1 mx-2 ${step >= 2 ? 'bg-primary' : 'bg-muted'}`} />
        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
          step >= 2 ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
        }`}>
          2
        </div>
      </div>

      {step === 1 && (
        <div className="space-y-6">
          <div className="text-center">
            <DollarSign className="w-16 h-16 mx-auto text-accent mb-4" />
            <h3 className="text-lg font-semibold mb-2">Market Creation Fee</h3>
            <p className="text-muted-foreground mb-4">
              Pay a small fee to create your prediction market. This helps prevent spam and ensures quality markets.
            </p>
            <div className="bg-accent/10 border border-accent/20 rounded-lg p-4 mb-6">
              <p className="text-accent font-semibold">Fee: $0.005 USD</p>
              <p className="text-sm text-muted-foreground mt-1">
                Paid via crypto wallet • Covers AI resolution costs
              </p>
            </div>
          </div>
          
          <button 
            onClick={handlePayment}
            disabled={loading}
            className="btn-primary w-full py-3"
          >
            {loading ? 'Processing Payment...' : 'Pay & Continue'}
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-6">
          {/* Market Question */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium mb-2">
              <Target className="w-4 h-4" />
              Market Question
            </label>
            <input
              type="text"
              value={formData.question}
              onChange={(e) => setFormData(prev => ({ ...prev, question: e.target.value }))}
              placeholder="Will Bitcoin reach $100,000 by end of 2024?"
              className="input w-full"
            />
          </div>

          {/* Description */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium mb-2">
              <FileText className="w-4 h-4" />
              Description (Optional)
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Provide additional context about this market..."
              className="textarea w-full"
              rows={3}
            />
          </div>

          {/* Category */}
          <div>
            <label className="text-sm font-medium mb-2 block">Category</label>
            <select
              value={formData.category}
              onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
              className="input w-full"
            >
              <option value="">Select category</option>
              <option value="Cryptocurrency">Cryptocurrency</option>
              <option value="Technology">Technology</option>
              <option value="Politics">Politics</option>
              <option value="Sports">Sports</option>
              <option value="Entertainment">Entertainment</option>
              <option value="Science">Science</option>
              <option value="Business">Business</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {/* Outcomes */}
          <div>
            <label className="text-sm font-medium mb-2 block">Possible Outcomes</label>
            <div className="space-y-2">
              {formData.outcomes.map((outcome, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    type="text"
                    value={outcome}
                    onChange={(e) => updateOutcome(index, e.target.value)}
                    placeholder={`Outcome ${index + 1}`}
                    className="input flex-1"
                  />
                  {formData.outcomes.length > 2 && (
                    <button
                      onClick={() => removeOutcome(index)}
                      className="btn-ghost px-3"
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
              {formData.outcomes.length < 5 && (
                <button
                  onClick={addOutcome}
                  className="btn-ghost text-sm w-full"
                >
                  + Add Outcome
                </button>
              )}
            </div>
          </div>

          {/* Resolution Criteria */}
          <div>
            <label className="text-sm font-medium mb-2 block">Resolution Criteria</label>
            <textarea
              value={formData.resolutionCriteria}
              onChange={(e) => setFormData(prev => ({ ...prev, resolutionCriteria: e.target.value }))}
              placeholder="Describe exactly how this market will be resolved. Be specific and objective."
              className="textarea w-full"
              rows={3}
            />
          </div>

          {/* Resolution Source */}
          <div>
            <label className="text-sm font-medium mb-2 block">Resolution Source (Optional)</label>
            <input
              type="text"
              value={formData.resolutionSource}
              onChange={(e) => setFormData(prev => ({ ...prev, resolutionSource: e.target.value }))}
              placeholder="e.g., CoinGecko, Reuters, Official announcement"
              className="input w-full"
            />
          </div>

          {/* Duration and Liquidity */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-2 text-sm font-medium mb-2">
                <Clock className="w-4 h-4" />
                Duration (Days)
              </label>
              <select
                value={formData.duration}
                onChange={(e) => setFormData(prev => ({ ...prev, duration: e.target.value }))}
                className="input w-full"
              >
                <option value="1">1 Day</option>
                <option value="7">1 Week</option>
                <option value="30">1 Month</option>
                <option value="90">3 Months</option>
                <option value="180">6 Months</option>
                <option value="365">1 Year</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Initial Liquidity ($)</label>
              <input
                type="number"
                value={formData.initialLiquidity}
                onChange={(e) => setFormData(prev => ({ ...prev, initialLiquidity: e.target.value }))}
                min="10"
                max="10000"
                className="input w-full"
              />
            </div>
          </div>

          <button
            onClick={handleSubmit}
            disabled={!isFormValid() || loading}
            className="btn-primary w-full py-3"
          >
            {loading ? 'Creating Market...' : 'Create Market'}
          </button>
        </div>
      )}
    </div>
  );
};