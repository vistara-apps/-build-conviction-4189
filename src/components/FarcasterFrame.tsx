import React from 'react';
import { Zap, Users, Brain, DollarSign } from 'lucide-react';

export const FarcasterFrame: React.FC = () => {
  return (
    <div className="max-w-md mx-auto bg-gradient-to-br from-purple-900/20 to-blue-900/20 rounded-xl border border-purple-500/20 p-6 text-center">
      {/* Frame Header */}
      <div className="mb-6">
        <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center">
          <Zap className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-xl font-bold text-white mb-2">Conviction Markets</h2>
        <p className="text-purple-200 text-sm">
          Create & predict on any topic. AI-powered resolution.
        </p>
      </div>

      {/* Frame Image Placeholder */}
      <div className="bg-gradient-to-r from-purple-600/20 to-blue-600/20 rounded-lg p-8 mb-6 border border-purple-400/20">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex flex-col items-center gap-2">
            <Brain className="w-6 h-6 text-purple-300" />
            <span className="text-purple-200">AI Resolution</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <Users className="w-6 h-6 text-blue-300" />
            <span className="text-blue-200">Social Trading</span>
          </div>
          <div className="flex flex-col items-center gap-2 col-span-2">
            <DollarSign className="w-6 h-6 text-green-300" />
            <span className="text-green-200">Micro-transactions</span>
          </div>
        </div>
      </div>

      {/* Frame Buttons */}
      <div className="space-y-3">
        <button className="w-full bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-700 hover:to-purple-600 text-white font-medium py-3 px-4 rounded-lg transition-all duration-200 transform hover:scale-105">
          🚀 Create Market
        </button>
        
        <button className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white font-medium py-3 px-4 rounded-lg transition-all duration-200 transform hover:scale-105">
          📊 Browse Markets
        </button>
        
        <button className="w-full bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600 text-white font-medium py-3 px-4 rounded-lg transition-all duration-200 transform hover:scale-105">
          💰 Make Prediction
        </button>
      </div>

      {/* Frame Footer */}
      <div className="mt-6 pt-4 border-t border-purple-400/20">
        <p className="text-xs text-purple-300">
          Permissionless • Liquid • AI-Powered
        </p>
      </div>
    </div>
  );
};