
import React from 'react';
import { EARTH_LAND_AREA } from '../constants';
import { Globe, Shield, Map as MapIcon, Target } from 'lucide-react';

interface StatsPanelProps {
  conqueredCount: number;
  totalArea: number;
}

const StatsPanel: React.FC<StatsPanelProps> = ({ conqueredCount, totalArea }) => {
  // Real percentage of Earth's land area
  const areaPercentage = (totalArea / EARTH_LAND_AREA * 100);
  const formattedPercentage = areaPercentage.toFixed(4);

  return (
    <div className="flex flex-col gap-4 p-5 glass rounded-2xl border border-white/10 shadow-2xl w-72">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-red-500/20 rounded-lg shrink-0">
          <Globe className="w-5 h-5 text-red-500" />
        </div>
        <div className="min-w-0">
          <p className="text-gray-400 text-[9px] uppercase tracking-widest font-bold truncate">已占领国家 (累加)</p>
          <div className="flex items-baseline gap-2">
            <p className="text-2xl font-orbitron font-bold text-white">{conqueredCount}</p>
            <span className="text-gray-600 text-[10px]">/ 全球</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="p-2 bg-blue-500/20 rounded-lg shrink-0">
          <MapIcon className="w-5 h-5 text-blue-500" />
        </div>
        <div className="min-w-0">
          <p className="text-gray-400 text-[9px] uppercase tracking-widest font-bold truncate">疆域总面积 (km²)</p>
          <p className="text-xl font-orbitron font-bold text-white tabular-nums truncate">
            {totalArea.toLocaleString()}
          </p>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-white/5 space-y-2">
        <div className="flex justify-between items-center text-[10px] font-bold text-gray-400 uppercase tracking-wider px-1">
          <div className="flex items-center gap-1">
            <Target className="w-3 h-3 text-red-500" />
            <span>全球占领进度</span>
          </div>
          <span className="text-red-500 font-orbitron">{formattedPercentage}%</span>
        </div>
        
        {/* Progress Bar - Real Percentage Scale */}
        <div className="w-full h-2.5 bg-white/5 rounded-full overflow-hidden border border-white/10 p-[2px]">
          <div 
            className="h-full bg-gradient-to-r from-red-600 via-red-500 to-orange-400 rounded-full transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(239,68,68,0.5)]" 
            style={{ width: `${Math.max(areaPercentage, 0.5)}%` }} // Minimum width for visibility
          />
        </div>
        <p className="text-[9px] text-gray-600 text-center italic">
          目标：148,940,000 km² 的绝对统治
        </p>
      </div>
    </div>
  );
};

export default StatsPanel;
