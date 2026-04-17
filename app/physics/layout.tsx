import Link from 'next/link';
import React from 'react';

export default function PhysicsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const sections = [
    { name: 'Vue d\'ensemble', path: '/physics' },
    { name: 'Mécanique', path: '/physics/mechanics' },
    { name: 'Optique', path: '/physics/optics' },
    { name: 'Électromagnétisme', path: '/physics/electromagnetism' },
  ];

  return (
    <div className="h-screen flex flex-col bg-zinc-50">
      {/* Top Navigation Bar */}
      <nav className="bg-white border-b border-zinc-200 px-6 py-3 flex items-center justify-between shadow-sm z-10">
        <div className="flex items-center space-x-6">
          <Link href="/" className="text-[10px] uppercase tracking-[0.2em] text-zinc-400 hover:text-[#005088] transition-colors font-bold">
            ← Yiri Science
          </Link>
          <div className="h-4 w-px bg-zinc-200"></div>
          <div className="flex items-center space-x-4">
            {sections.map((section) => (
              <Link
                key={section.path}
                href={section.path}
                className="text-xs text-zinc-500 hover:text-[#005088] transition-colors uppercase tracking-wider"
              >
                {section.name}
              </Link>
            ))}
          </div>
        </div>
        <div className="text-[10px] font-mono text-[#005088] uppercase tracking-[0.3em] font-bold">
          Physique
        </div>
      </nav>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        {children}
      </div>
    </div>
  );
}
