'use client';

import React, { useState } from 'react';
import { ChevronDown, LucideIcon } from 'lucide-react';

interface CollapsibleSectionProps {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
  icon?: LucideIcon;
}

export default function CollapsibleSection({
  title,
  children,
  defaultOpen = false,
  icon: Icon
}: CollapsibleSectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="border rounded-lg overflow-hidden bg-white" style={{ borderColor: 'var(--color-border)' }}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-3 flex items-center justify-between hover:bg-opacity-80 cursor-pointer"
        style={{
          backgroundColor: 'var(--color-muted)',
          transition: 'all var(--transition-base) ease'
        }}
      >
        <div className="flex items-center gap-2">
          {Icon && <Icon size={16} style={{ color: 'var(--color-primary)' }} />}
          <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--color-foreground)' }}>
            {title}
          </span>
        </div>
        <ChevronDown
          size={16}
          style={{
            color: 'var(--color-primary)',
            transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform var(--transition-base) ease'
          }}
        />
      </button>

      {isOpen && (
        <div className="px-4 py-3 text-xs leading-relaxed space-y-2" style={{ color: 'var(--color-foreground)' }}>
          {children}
        </div>
      )}
    </div>
  );
}
