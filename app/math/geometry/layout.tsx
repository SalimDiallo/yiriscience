import Link from 'next/link';
import React from 'react';

export default function GeometryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const experiences = [
    { name: 'Vue d\'ensemble', path: '/math/geometry' },
    { name: 'Théorème de Pythagore', path: '/math/geometry/pythagorean' },
    { name: 'Cercles et π', path: '/math/geometry/circles' },
    { name: 'Triangles', path: '/math/geometry/triangles' },
    { name: 'Transformations Géométriques', path: '/math/geometry/transformations' },
    { name: 'Polygones Réguliers', path: '/math/geometry/polygons' },
    { name: 'Géométrie Fractale', path: '/math/geometry/fractals' },
  ];

  return (
    <div className="h-screen flex flex-col bg-zinc-50">
      {/* Top Navigation Bar */}
      <nav className="bg-white border-b border-zinc-200 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-6">
          <Link href="/math" className="text-xs uppercase tracking-[0.2em] text-zinc-400 hover:text-zinc-900 transition-colors font-bold">
            ← Mathématiques
          </Link>
          <div className="h-4 w-px bg-zinc-200"></div>
          <div className="flex items-center space-x-4">
            {experiences.map((exp) => (
              <Link
                key={exp.path}
                href={exp.path}
                className="text-xs text-zinc-500 hover:text-zinc-900 transition-colors"
              >
                {exp.name}
              </Link>
            ))}
          </div>
        </div>
        <div className="text-[10px] font-mono text-zinc-300 uppercase tracking-widest">
          Géométrie
        </div>
      </nav>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        {children}
      </div>
    </div>
  );
}
