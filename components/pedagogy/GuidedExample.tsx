'use client';

import React from 'react';

interface GuidedExampleProps {
  title: string;
  description: string;
  onActivate: () => void;
  icon?: string;
}

export default function GuidedExample({
  title,
  description,
  onActivate,
  icon = "▶️"
}: GuidedExampleProps) {
  return (
    <button
      onClick={onActivate}
      className="w-full text-left p-3 bg-white border border-zinc-200 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-all group"
    >
      <div className="flex items-start gap-3">
        <span className="text-lg flex-shrink-0 group-hover:scale-110 transition-transform">
          {icon}
        </span>
        <div className="flex-1 min-w-0">
          <div className="text-xs font-bold text-zinc-900 mb-1">
            {title}
          </div>
          <div className="text-[10px] text-zinc-500 leading-relaxed">
            {description}
          </div>
        </div>
        <svg
          className="w-4 h-4 text-zinc-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all flex-shrink-0"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </div>
    </button>
  );
}
