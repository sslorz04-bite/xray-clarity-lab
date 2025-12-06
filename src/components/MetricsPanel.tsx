import React from 'react';
import type { MetricsResult } from '../utils/metrics';

interface MetricsPanelProps {
  metrics: MetricsResult | null;
}

const MetricsPanel: React.FC<MetricsPanelProps> = ({ metrics }) => {
  if (!metrics) {
    return (
      <div className="bg-white/5 p-6 rounded-2xl border border-dashed border-white/10 text-center">
        <div className="text-3xl mb-2 opacity-30">📊</div>
        <p className="text-gray-500 text-xs">Draw ROI boxes to calculate metrics</p>
      </div>
    );
  }

  return (
    <div className="space-y-3 animate-fade-in">
      <div className="grid grid-cols-2 gap-3">
        {/* SNR Card */}
        <div className="bg-green-500/10 border border-green-500/20 p-4 rounded-xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity">
              <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14H9v-2h2v2zm0-4H9V7h2v5z"/></svg>
          </div>
          <p className="text-green-400 text-[10px] uppercase font-bold tracking-widest mb-1">Signal / Noise</p>
          <p className="text-3xl font-mono text-white font-bold tracking-tighter shadow-green-500/50 drop-shadow-lg">
            {metrics.snr.toFixed(2)}
          </p>
          <div className="w-full bg-green-900/50 h-1 mt-3 rounded-full overflow-hidden">
              <div className="h-full bg-green-500 transition-all duration-500" style={{ width: `${Math.min(100, metrics.snr * 5)}%` }}></div>
          </div>
        </div>

        {/* CNR Card */}
        <div className="bg-blue-500/10 border border-blue-500/20 p-4 rounded-xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity">
             <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24"><path d="M3 3h18v18H3z"/></svg>
          </div>
          <p className="text-blue-400 text-[10px] uppercase font-bold tracking-widest mb-1">Contrast / Noise</p>
          <p className="text-3xl font-mono text-white font-bold tracking-tighter shadow-blue-500/50 drop-shadow-lg">
            {metrics.cnr.toFixed(2)}
          </p>
          <div className="w-full bg-blue-900/50 h-1 mt-3 rounded-full overflow-hidden">
              <div className="h-full bg-blue-500 transition-all duration-500" style={{ width: `${Math.min(100, metrics.cnr * 20)}%` }}></div>
          </div>
        </div>
      </div>

      <div className="bg-black/20 rounded-lg p-3 text-[10px] font-mono text-gray-500 flex justify-between">
         <div className="space-y-1">
            <span className="block text-gray-400">ROI μ: {metrics.meanRoi.toFixed(1)}</span>
            <span className="block text-gray-400">BG μ: {metrics.meanBg.toFixed(1)}</span>
         </div>
         <div className="space-y-1 text-right">
            <span className="block text-gray-600">σ: {metrics.stdRoi.toFixed(1)}</span>
            <span className="block text-gray-600">σ: {metrics.stdBg.toFixed(1)}</span>
         </div>
      </div>
    </div>
  );
};

export default MetricsPanel;
