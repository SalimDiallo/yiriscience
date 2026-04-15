'use client';

import React, { useState } from 'react';

interface InfoTooltipProps {
  title: string;
  children: React.ReactNode;
}

export default function InfoTooltip({ title, children }: InfoTooltipProps) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="relative inline-block">
      <button
        onMouseEnter={() => setIsVisible(true)}
        onMouseLeave={() => setIsVisible(false)}
        className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-zinc-200 hover:bg-zinc-300 transition-colors"
      >
        <span className="text-[10px] font-bold text-zinc-600">?</span>
      </button>

      {isVisible && (
        <div className="absolute z-50 bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-48">
          <div className="bg-zinc-900 text-white text-xs rounded-lg p-3 shadow-xl">
            <div className="font-bold mb-1">{title}</div>
            <div className="text-zinc-300 leading-relaxed">{children}</div>
          </div>
          {/* Arrow */}
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-px">
            <div className="w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-zinc-900"></div>
          </div>
        </div>
      )}
    </div>
  );
}
