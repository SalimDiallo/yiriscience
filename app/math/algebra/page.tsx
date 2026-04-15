'use client';

import React from 'react';
import Link from 'next/link';

const experiences = [
  {
    id: 'complex-numbers',
    title: 'Nombres Complexes',
    description: 'Une étude interactive du plan complexe, de l\'addition et de la multiplication vectorielle.',
    path: '/math/algebra/complex-numbers',
    code: 'C',
  },
  {
    id: 'matrices',
    title: 'Matrices',
    description: 'Compréhension des transformations linéaires et du produit matriciel par la visualisation.',
    path: '/math/algebra/matrices',
    code: 'M',
  },
  {
    id: 'linear-transformations',
    title: 'Transformations Linéaires',
    description: 'Visualisez comment une matrice 2×2 transforme le plan entier avec des rotations, réflexions et cisaillements.',
    path: '/math/algebra/linear-transformations',
    code: 'T',
  },
  {
    id: 'eigenvalues',
    title: 'Valeurs Propres',
    description: 'Découvrez les vecteurs qui conservent leur direction lors d\'une transformation linéaire.',
    path: '/math/algebra/eigenvalues',
    code: 'E',
  },
  {
    id: 'determinants',
    title: 'Déterminants',
    description: 'Comprenez le déterminant comme un facteur de changement d\'aire sous transformation linéaire.',
    path: '/math/algebra/determinants',
    code: 'D',
  },
];

export default function AlgebraOverviewPage() {
  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16 md:py-20 bg-transparent">
      {/* Header Section */}
      <div className="mb-20">
        <div className="flex items-center space-x-2 text-[10px] uppercase tracking-[0.3em] text-zinc-400 mb-8 font-bold">
          <Link href="/math" className="hover:text-zinc-900 transition-colors">Mathématiques</Link>
          <span>/</span>
          <span className="text-zinc-900">Algèbre</span>
        </div>
        
        <h1 className="text-4xl md:text-6xl font-extralight text-zinc-900 tracking-tighter mb-8 italic uppercase">
          Algèbre
        </h1>
        <div className="w-12 h-px bg-zinc-300 mb-8"></div>
        <p className="max-w-xl text-base text-zinc-500 font-light leading-relaxed">
          Explorer les structures abstraites et les transformations qui définissent le langage des mathématiques modernes.
        </p>
      </div>

      {/* Experience Selection Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-px bg-zinc-100 border border-zinc-100 overflow-hidden">
        {experiences.map((exp) => (
          <Link key={exp.id} href={exp.path} className="group relative bg-white p-10 transition-all duration-500 hover:bg-zinc-50">
            <div className="flex flex-col h-full">
              <div className="mb-12 flex justify-between items-start">
                <span className="text-[10px] font-mono text-zinc-300 uppercase tracking-widest group-hover:text-zinc-900 transition-colors">
                  Module {exp.code}
                </span>
                <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-500 transform translate-x-2 group-hover:translate-x-0">
                  <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-zinc-900">
                    <path d="M3.64645 11.3536L11.3536 3.64645M11.3536 3.64645H3.5V2.64645H12.3536V11.5H11.3536V3.64645Z" fill="currentColor" />
                  </svg>
                </div>
              </div>

              <h2 className="text-xl font-light text-zinc-900 uppercase tracking-tight mb-4 group-hover:pl-2 transition-all duration-500">
                {exp.title}
              </h2>
              <p className="text-sm text-zinc-400 font-light leading-relaxed max-w-xs group-hover:text-zinc-500 transition-colors">
                {exp.description}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
