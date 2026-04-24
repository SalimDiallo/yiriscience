'use client';

import React from 'react';
import { Play, LucideIcon } from 'lucide-react';

interface GuidedExampleProps {
  title: string;
  description: string;
  onActivate: () => void;
  icon?: LucideIcon | string;
}

export default function GuidedExample({
  title,
  description,
  onActivate,
  icon = Play
}: GuidedExampleProps) {
  const isStringIcon = typeof icon === 'string';
  const Icon = !isStringIcon ? icon : null;
  return (
    <button
      onClick={onActivate}
      className="w-full text-left p-3 bg-white rounded-lg cursor-pointer group"
      style={{
        border: '1px solid var(--color-border)',
        transition: 'all var(--transition-base) ease'
      }}
    >
      <div className="flex items-start gap-3">
        <span className="flex-shrink-0 group-hover:scale-110" style={{ transition: 'transform var(--transition-base) ease' }}>
          {isStringIcon ? (
            <span className="text-base" style={{ color: 'var(--color-accent)' }}>{icon}</span>
          ) : (
            Icon && <Icon size={18} style={{ color: 'var(--color-accent)' }} />
          )}
        </span>
        <div className="flex-1 min-w-0">
          <div className="text-xs font-bold mb-1" style={{ color: 'var(--color-foreground)' }}>
            {title}
          </div>
          <div className="text-[10px] leading-relaxed" style={{ color: 'var(--color-foreground)', opacity: 0.6 }}>
            {description}
          </div>
        </div>
        <svg
          className="w-4 h-4 flex-shrink-0 group-hover:translate-x-1"
          style={{
            color: 'var(--color-primary)',
            transition: 'all var(--transition-base) ease'
          }}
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
