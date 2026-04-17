import Link from 'next/link';
import React from 'react';

export default function MechanicsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const experiences = [
    { name: 'Vue d\'ensemble', path: '/physics/mechanics' },
    { name: 'Chute Libre', path: '/physics/mechanics/free-fall' },
    { name: 'Mouvement Projectile', path: '/physics/mechanics/projectile' },
    { name: 'Pendule Simple', path: '/physics/mechanics/pendulum' },

  ];

  return (
    <div className="h-full flex flex-col bg-zinc-50">
      {/* Sub-Navigation Bar */}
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

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {children}
      </div>
    </div>
  );
}
