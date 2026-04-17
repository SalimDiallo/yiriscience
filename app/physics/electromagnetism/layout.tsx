import Link from 'next/link';
import React from 'react';

export default function ElectromagnetismLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const experiences = [
    { name: 'Vue d\'ensemble', path: '/physics/electromagnetism' },
    { name: 'Loi de Coulomb', path: '/physics/electromagnetism/coulomb' },
    { name: 'Champ Électrique', path: '/physics/electromagnetism/field' },
  ];

  return (
    <div className="h-full flex flex-col bg-zinc-50">
      <nav className="bg-white border-b border-zinc-200 px-6 py-2 flex items-center justify-between z-10">
        <div className="flex items-center space-x-6">
          <Link href="/physics" className="text-[10px] uppercase tracking-widest text-zinc-400 hover:text-[#005088] transition-colors font-bold">
            ← Physique
          </Link>
          <div className="h-3 w-px bg-zinc-200"></div>
          <div className="flex items-center space-x-4">
            {experiences.map((exp) => (
              <Link
                key={exp.path}
                href={exp.path}
                className="text-[10px] text-zinc-500 hover:text-[#005088] transition-colors uppercase tracking-wider font-medium"
              >
                {exp.name}
              </Link>
            ))}
          </div>
        </div>
      </nav>
      <div className="flex-1 overflow-hidden">
        {children}
      </div>
    </div>
  );
}
