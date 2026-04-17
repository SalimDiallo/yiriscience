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
        <div className="flex items-center space-x-2 text-[10px] uppercase tracking-[0.3em] mb-4 font-bold" style={{ color: 'var(--color-primary)', opacity: 0.6 }}>
          <Link href="/" className="transition-colors cursor-pointer" style={{ transition: 'all var(--transition-base) ease' }}>Yiri Science</Link>
          <span>/</span>
          <span style={{ opacity: 1 }}>Physique</span>
        </div>

        <h1 className="text-4xl md:text-6xl font-extralight tracking-tighter mb-4 italic uppercase" style={{ color: 'var(--color-foreground)', fontFamily: 'var(--font-fira-sans)' }}>
          Physique
        </h1>
        <div className="w-12 h-px mb-4" style={{ backgroundColor: 'var(--color-accent)' }}></div>
        <p className="max-w-xl text-base font-light leading-relaxed" style={{ color: 'var(--color-foreground)', opacity: 0.7 }}>
          L'étude des lois fondamentales de la nature. De l'infiniment petit aux structures cosmologiques de l'univers.
        </p>
      </div>

      {/* Experience Selection Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-px overflow-hidden rounded-sm" style={{ backgroundColor: 'var(--color-border)', border: '1px solid var(--color-border)' }}>
        {sections.map((section) => (
          <Link
            key={section.id}
            href={section.path}
            className="group relative bg-white p-7 cursor-pointer"
            style={{ transition: 'all var(--transition-base) ease' }}
          >
            <div className="flex flex-col h-full">
              <div className="mb-6 flex justify-between items-start">
                <span className="text-[10px] font-mono uppercase tracking-widest group-hover:opacity-100" style={{ color: 'var(--color-primary)', opacity: 0.3, transition: 'all var(--transition-base) ease', fontFamily: 'var(--font-fira-code)' }}>
                  Module {section.code}
                </span>
                <div className="opacity-0 group-hover:opacity-100" style={{ transition: 'all var(--transition-base) ease' }}>
                  <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ color: 'var(--color-accent)' }}>
                    <path d="M3.64645 11.3536L11.3536 3.64645M11.3536 3.64645H3.5V2.64645H12.3536V11.5H11.3536V3.64645Z" fill="currentColor" />
                  </svg>
                </div>
              </div>

              <h2 className="text-xl font-light uppercase tracking-tight mb-2" style={{ color: 'var(--color-foreground)', fontFamily: 'var(--font-fira-sans)', transition: 'all var(--transition-base) ease' }}>
                {section.title}
              </h2>
              <p className="text-sm font-light leading-relaxed max-w-xs" style={{ color: 'var(--color-foreground)', opacity: 0.6, transition: 'all var(--transition-base) ease' }}>
                {section.description}
              </p>
            </div>
          </Link>
        ))}
      </div>

      {/* Lab Info */}
      <div className="mt-16 pt-8" style={{ borderTop: '1px solid var(--color-border)' }}>
        <div className="max-w-md">
          <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] mb-2" style={{ color: 'var(--color-accent)', fontFamily: 'var(--font-fira-code)' }}>Laboratoire Virtuel</h3>
          <p className="text-xs font-light leading-relaxed uppercase tracking-wider" style={{ color: 'var(--color-foreground)', opacity: 0.6 }}>
            Simulations interactives basées sur des modèles mathématiques rigoureux.
          </p>
        </div>
      </div>
    </div>
  );
}
