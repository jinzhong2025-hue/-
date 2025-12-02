import React, { useState } from 'react';
import { InfoIcon } from './Icons';

interface TooltipProps {
  content: string;
}

const Tooltip: React.FC<TooltipProps> = ({ content }) => {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="relative inline-block ml-2">
      <div 
        onMouseEnter={() => setIsVisible(true)}
        onMouseLeave={() => setIsVisible(false)}
        className="text-slate-400 hover:text-blue-500 cursor-help transition-colors"
      >
        <InfoIcon className="w-4 h-4" />
      </div>
      {isVisible && (
        <div className="absolute z-50 w-64 p-3 mt-2 -ml-32 left-1/2 text-xs text-white bg-slate-800 rounded-lg shadow-xl animate-fade-in pointer-events-none">
          {content}
          <div className="absolute -top-1 left-1/2 -ml-1 w-2 h-2 bg-slate-800 transform rotate-45"></div>
        </div>
      )}
    </div>
  );
};

export default Tooltip;