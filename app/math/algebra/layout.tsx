'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { name: 'Vue d\'ensemble', path: '/math/algebra' },
  { name: 'Nombres Complexes', path: '/math/algebra/complex-numbers' },
  { name: 'Matrices', path: '/math/algebra/matrices' },
  { name: 'Transformations', path: '/math/algebra/linear-transformations' },
  { name: 'Valeurs Propres', path: '/math/algebra/eigenvalues' },
  { name: 'Déterminants', path: '/math/algebra/determinants' },
];

export default function AlgebraLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const isOverview = pathname === '/math/algebra';

  return (
    <div className={`flex flex-col ${isOverview ? 'min-h-[calc(100vh-6rem)]' : 'h-[calc(100vh-6rem)]'} overflow-hidden`}>
      {/* Top Algebra Navigation Bar - Hidden on Overview */}
      {!isOverview && (
        <nav className="h-12 border-b border-gray-100 bg-white flex items-center px-6 z-30 shrink-0">
          <div className="flex items-center space-x-8 h-full">
            <div className="flex items-center pr-4 border-r border-gray-100">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Algèbre</span>
            </div>
            <div className="flex items-center space-x-6 h-full">
              {navItems.map((item) => {
                const isActive = pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    href={item.path}
                    className={`relative h-full flex items-center text-[11px] font-medium uppercase tracking-wider transition-colors duration-200 ${
                      isActive ? 'text-gray-900' : 'text-gray-400 hover:text-gray-600'
                    }`}
                  >
                    {item.name}
                    {isActive && (
                      <span className="absolute bottom-0 left-0 w-full h-0.5 bg-gray-900 rounded-t-full"></span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        </nav>
      )}

      {/* Main Content Area */}
      <div className={`flex-1 relative ${isOverview ? 'overflow-y-auto' : 'overflow-hidden'}`}>
        {children}
      </div>
    </div>
  );
}
