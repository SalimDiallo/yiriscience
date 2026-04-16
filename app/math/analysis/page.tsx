'use client';

import Link from 'next/link';

const experiences = [
  {
    id: 'derivatives',
    title: 'Dérivées',
    description: 'Explorez visuellement comment la dérivée représente la pente de la tangente et le taux de variation instantané.',
    path: '/math/analysis/derivatives',
    code: 'D',
  },
  {
    id: 'integrals',
    title: 'Intégrales',
    description: 'Visualisez l\'intégrale comme l\'aire sous la courbe et découvrez la méthode des rectangles de Riemann.',
    path: '/math/analysis/integrals',
    code: 'I',
  },
  {
    id: 'limits',
    title: 'Limites',
    description: 'Découvrez la définition epsilon-delta et visualisez comment une fonction approche une valeur limite.',
    path: '/math/analysis/limits',
    code: 'L',
  },
  {
    id: 'series',
    title: 'Séries',
    description: 'Explorez la convergence des séries infinies et visualisez les sommes partielles qui s\'approchent d\'une limite.',
    path: '/math/analysis/series',
    code: 'S',
  },
];

export default function AnalysisOverviewPage() {
  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8 md:py-10 bg-transparent">
      {/* Header Section */}
      <div className="mb-10">
        <div className="flex items-center space-x-2 text-[10px] uppercase tracking-[0.3em] text-zinc-400 mb-4 font-bold">
          <Link href="/math" className="hover:text-zinc-900 transition-colors">Mathématiques</Link>
          <span>/</span>
          <span className="text-zinc-900">Analyse</span>
        </div>

        <h1 className="text-4xl md:text-6xl font-extralight text-zinc-900 tracking-tighter mb-4 italic uppercase">
          Analyse
        </h1>
        <div className="w-12 h-px bg-zinc-300 mb-4"></div>
        <p className="max-w-xl text-base text-zinc-500 font-light leading-relaxed">
          Étudier le changement et l'accumulation à travers les dérivées, les intégrales et les limites.
        </p>
      </div>

      {/* Experience Selection Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-2 gap-px bg-zinc-100 border border-zinc-100 overflow-hidden">
        {experiences.map((exp) => (
          <Link key={exp.id} href={exp.path} className="group relative bg-white p-7 transition-all duration-500 hover:bg-zinc-50">
            <div className="flex flex-col h-full">
              <div className="mb-6 flex justify-between items-start">
                <span className="text-[10px] font-mono text-zinc-300 uppercase tracking-widest group-hover:text-zinc-900 transition-colors">
                  Module {exp.code}
                </span>
                <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-500 transform translate-x-2 group-hover:translate-x-0">
                  <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-zinc-900">
                    <path d="M3.64645 11.3536L11.3536 3.64645M11.3536 3.64645H3.5V2.64645H12.3536V11.5H11.3536V3.64645Z" fill="currentColor" />
                  </svg>
                </div>
              </div>

              <h2 className="text-xl font-light text-zinc-900 uppercase tracking-tight mb-2 group-hover:pl-2 transition-all duration-500">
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
