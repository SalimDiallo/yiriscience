import Link from 'next/link';
import React from 'react';

export default function ChemistryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const sections = [
    { name: 'Vue d\'ensemble', path: '/chemistry' },
    { name: 'Organique', path: '/chemistry/organic' },
    { name: 'Inorganique', path: '/chemistry/inorganic' },
    { name: 'Physique', path: '/chemistry/physical' },
    { name: 'Analytique', path: '/chemistry/analytical' },
    { name: 'Biochimie', path: '/chemistry/biochemistry' },
    { name: 'Matériaux', path: '/chemistry/materials' },
  ];

  return (
    <div className="h-full flex flex-col bg-zinc-50">
      {/* Top Navigation Bar */}
      <nav className="bg-white border-b border-zinc-200 px-6 py-3 flex items-center justify-between shadow-sm z-10">
        <div className="flex items-center space-x-6">
          <Link href="/" className="text-[10px] uppercase tracking-[0.2em] text-zinc-400 hover:text-emerald-700 transition-colors font-bold">
            ← Yiri Science
          </Link>
          <div className="h-4 w-px bg-zinc-200"></div>
          <div className="flex items-center space-x-4 overflow-x-auto">
            {sections.map((section) => (
              <Link
                key={section.path}
                href={section.path}
                className="text-xs text-zinc-500 hover:text-emerald-700 transition-colors uppercase tracking-wider whitespace-nowrap"
              >
                {section.name}
              </Link>
            ))}
          </div>
        </div>
        <div className="text-[10px] font-mono text-emerald-700 uppercase tracking-[0.3em] font-bold">
          Chimie
        </div>
      </nav>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        {children}
      </div>
    </div>
  );
}
