'use client';

import Link from 'next/link';

const experiences = [
  {
    id: 'pythagorean',
    title: 'Théorème de Pythagore',
    description: 'Visualisez la relation a² + b² = c² à travers une preuve géométrique interactive.',
    path: '/math/geometry/pythagorean',
    code: 'P',
  },
  {
    id: 'circles',
    title: 'Cercles et π',
    description: 'Explorez la circonférence, l\'aire et découvrez π par approximation polygonale.',
    path: '/math/geometry/circles',
    code: 'C',
  },
  {
    id: 'triangles',
    title: 'Triangles',
    description: 'Découvrez les propriétés des triangles: angles, médiatrices, hauteurs et cercle circonscrit.',
    path: '/math/geometry/triangles',
    code: 'T',
  },
  {
    id: 'transformations',
    title: 'Transformations Géométriques',
    description: 'Translations, rotations, symétries et homothéties dans le plan.',
    path: '/math/geometry/transformations',
    code: 'G',
  },
  {
    id: 'polygons',
    title: 'Polygones Réguliers',
    description: 'Propriétés des polygones réguliers : angles, périmètre, aire et cercles associés.',
    path: '/math/geometry/polygons',
    code: 'R',
  },
  {
    id: 'fractals',
    title: 'Géométrie Fractale',
    description: 'Auto-similarité et dimension fractale : Sierpiński, Koch et arbres fractals.',
    path: '/math/geometry/fractals',
    code: 'F',
  },
];

export default function GeometryOverviewPage() {
  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8 md:py-10 bg-transparent">
      {/* Header Section */}
      <div className="mb-10">
        <div className="flex items-center space-x-2 text-[10px] uppercase tracking-[0.3em] mb-4 font-bold" style={{ color: 'var(--color-primary)', opacity: 0.6 }}>
          <Link href="/math" className="transition-colors cursor-pointer" style={{ transition: 'all var(--transition-base) ease' }}>Mathématiques</Link>
          <span>/</span>
          <span style={{ opacity: 1 }}>Géométrie</span>
        </div>

        <h1 className="text-4xl md:text-6xl font-extralight tracking-tighter mb-4 italic uppercase" style={{ color: 'var(--color-foreground)', fontFamily: 'var(--font-fira-sans)' }}>
          Géométrie
        </h1>
        <div className="w-12 h-px mb-4" style={{ backgroundColor: 'var(--color-accent)' }}></div>
        <p className="max-w-xl text-base font-light leading-relaxed" style={{ color: 'var(--color-foreground)', opacity: 0.7 }}>
          Explorer les formes, les distances et les relations spatiales à travers des constructions et des preuves visuelles.
        </p>
      </div>

      {/* Experience Selection Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-2 gap-px overflow-hidden" style={{ backgroundColor: 'var(--color-border)', border: '1px solid var(--color-border)' }}>
        {experiences.map((exp) => (
          <Link
            key={exp.id}
            href={exp.path}
            className="group relative bg-white p-7 cursor-pointer"
            style={{ transition: 'all var(--transition-base) ease' }}
          >
            <div className="flex flex-col h-full">
              <div className="mb-6 flex justify-between items-start">
                <span className="text-[10px] font-mono uppercase tracking-widest group-hover:opacity-100" style={{ color: 'var(--color-primary)', opacity: 0.3, transition: 'all var(--transition-base) ease', fontFamily: 'var(--font-fira-code)' }}>
                  Module {exp.code}
                </span>
                <div className="opacity-0 group-hover:opacity-100" style={{ transition: 'all var(--transition-base) ease' }}>
                  <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ color: 'var(--color-accent)' }}>
                    <path d="M3.64645 11.3536L11.3536 3.64645M11.3536 3.64645H3.5V2.64645H12.3536V11.5H11.3536V3.64645Z" fill="currentColor" />
                  </svg>
                </div>
              </div>

              <h2 className="text-xl font-light uppercase tracking-tight mb-2" style={{ color: 'var(--color-foreground)', fontFamily: 'var(--font-fira-sans)', transition: 'all var(--transition-base) ease' }}>
                {exp.title}
              </h2>
              <p className="text-sm font-light leading-relaxed max-w-xs" style={{ color: 'var(--color-foreground)', opacity: 0.6, transition: 'all var(--transition-base) ease' }}>
                {exp.description}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
