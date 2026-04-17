'use client';

import Link from 'next/link';

const sections = [
  {
    id: 'mechanics',
    title: 'Mécanique Classique',
    description: 'Explorez les lois du mouvement, la cinématique et la dynamique des corps sous l\'influence des forces.',
    path: '/physics/mechanics',
    code: 'MEC',
  },
  {
    id: 'optics',
    title: 'Optique & Ondes',
    description: 'Visualisez la réflexion, la réfraction et la nature ondulatoire de la lumière à travers des simulations.',
    path: '/physics/optics',
    code: 'OPT',
  },
  {
    id: 'electromagnetism',
    title: 'Électromagnétisme',
    description: 'Découvrez les champs électriques, magnétiques et leurs interactions fondamentales.',
    path: '/physics/electromagnetism',
    code: 'ELM',
  },
];

export default function PhysicsOverviewPage() {
  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8 md:py-10 bg-transparent">
      {/* Header Section */}
      <div className="mb-10">
        <div className="flex items-center space-x-2 text-[10px] uppercase tracking-[0.3em] text-zinc-400 mb-4 font-bold">
          <Link href="/" className="hover:text-[#005088] transition-colors">Yiri Science</Link>
          <span>/</span>
          <span className="text-[#005088]">Physique</span>
        </div>

        <h1 className="text-4xl md:text-6xl font-extralight text-zinc-900 tracking-tighter mb-4 italic uppercase">
          Physique
        </h1>
        <div className="w-12 h-px bg-[#005088] mb-4"></div>
        <p className="max-w-xl text-base text-zinc-500 font-light leading-relaxed">
          L'étude des lois fondamentales de la nature. De l'infiniment petit aux structures cosmologiques de l'univers.
        </p>
      </div>

      {/* Experience Selection Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-px bg-zinc-200 border border-zinc-200 overflow-hidden rounded-sm">
        {sections.map((section) => (
          <Link key={section.id} href={section.path} className="group relative bg-white p-7 transition-all duration-500 hover:bg-zinc-50">
            <div className="flex flex-col h-full">
              <div className="mb-6 flex justify-between items-start">
                <span className="text-[10px] font-mono text-zinc-300 uppercase tracking-widest group-hover:text-[#005088] transition-colors">
                  Module {section.code}
                </span>
                <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-500 transform translate-x-2 group-hover:translate-x-0">
                  <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-[#005088]">
                    <path d="M3.64645 11.3536L11.3536 3.64645M11.3536 3.64645H3.5V2.64645H12.3536V11.5H11.3536V3.64645Z" fill="currentColor" />
                  </svg>
                </div>
              </div>

              <h2 className="text-xl font-light text-zinc-900 uppercase tracking-tight mb-2 group-hover:pl-2 transition-all duration-500">
                {section.title}
              </h2>
              <p className="text-sm text-zinc-400 font-light leading-relaxed max-w-xs group-hover:text-zinc-500 transition-colors">
                {section.description}
              </p>
            </div>
          </Link>
        ))}
      </div>

      {/* Lab Info */}
      <div className="mt-16 border-t border-zinc-100 pt-8">
        <div className="max-w-md">
          <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#005088] mb-2">Laboratoire Virtuel</h3>
          <p className="text-xs text-zinc-400 font-light leading-relaxed uppercase tracking-wider">
            Simulations interactives basées sur des modèles mathématiques rigoureux.
          </p>
        </div>
      </div>
    </div>
  );
}
