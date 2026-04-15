'use client';

import React from 'react';

interface FormulaBoxProps {
  children: React.ReactNode;
  title?: string;
  variant?: 'default' | 'highlight' | 'subtle';
}

export default function FormulaBox({
  children,
  title,
  variant = 'default'
}: FormulaBoxProps) {
  const variants = {
    default: 'bg-blue-50 border-blue-200 text-blue-900',
    highlight: 'bg-amber-50 border-amber-300 text-amber-900',
    subtle: 'bg-zinc-50 border-zinc-200 text-zinc-900',
  };

  return (
    <div className={`p-3 rounded-lg border ${variants[variant]}`}>
      {title && (
        <div className="text-[9px] font-bold uppercase tracking-wider mb-2 opacity-70">
          {title}
        </div>
      )}
      <div className="font-mono text-sm font-medium text-center">
        {children}
      </div>
    </div>
  );
}
