'use client';

import Link from 'next/link';

type Experience = {
  id: string;
  title: string;
  description: string;
  path: string;
  code: string;
  concepts: string[];
  disabled?: boolean;
};

const experiences: Experience[] = [
  {
    id: 'refraction',
    title: 'Réfraction — Snell-Descartes',
    description: 'Comportement d\'un rayon lumineux à l\'interface de deux milieux. Angle critique et réflexion totale.',
    path: '/physics/optics/refraction',
    code: 'OPT·01',
    concepts: ['n₁·sin(θ₁) = n₂·sin(θ₂)', 'Angle critique', 'Réflexion totale'],
  },
  {
    id: 'lenses',
    title: 'Lentilles Minces',
    description: 'Formation d\'images par lentilles convergentes et divergentes. Image réelle/virtuelle, grandissement.',
    path: '/physics/optics/lenses',
    code: 'OPT·02',
    concepts: ['1/f = 1/p + 1/p\'', 'γ = p\'/p', 'Focale f'],
  },
];

export default function OpticsOverviewPage() {
  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8 md:py-10">
      <div className="mb-10">
        <div className="flex items-center space-x-2 text-[10px] uppercase tracking-[0.3em] mb-4 font-bold" style={{ color: 'var(--color-primary)', opacity: 0.6 }}>
          <Link href="/" className="transition-colors cursor-pointer">Yiri Science</Link>
          <span>/</span>
          <Link href="/physics" className="transition-colors cursor-pointer">Physique</Link>
          <span>/</span>
          <span style={{ opacity: 1 }}>Optique</span>
        </div>

        <h1 className="text-4xl md:text-6xl font-extralight tracking-tighter mb-4 italic uppercase" style={{ color: 'var(--color-foreground)', fontFamily: 'var(--font-fira-sans)' }}>
          Optique &amp; Ondes
        </h1>
        <div className="w-12 h-px mb-4" style={{ backgroundColor: 'var(--color-accent)' }}></div>
        <p className="max-w-xl text-base font-light leading-relaxed" style={{ color: 'var(--color-foreground)', opacity: 0.7 }}>
          Comportement de la lumière : réfraction, réflexion, formation d'images. Manipulez les rayons et observez les lois.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-px overflow-hidden rounded-sm" style={{ backgroundColor: 'var(--color-border)', border: '1px solid var(--color-border)' }}>
        {experiences.map((exp) => (
          <Link
            key={exp.id}
            href={exp.path}
            className="group relative bg-white p-7 cursor-pointer hover:bg-zinc-50"
            style={{ transition: 'all var(--transition-base) ease' }}
          >
            <div className="flex flex-col h-full">
              <div className="mb-6 flex justify-between items-start">
                <span className="text-[10px] font-mono uppercase tracking-widest" style={{ color: 'var(--color-primary)', opacity: 0.3, fontFamily: 'var(--font-fira-code)' }}>
                  Module {exp.code}
                </span>
                <div className="opacity-0 group-hover:opacity-100" style={{ transition: 'all var(--transition-base) ease' }}>
                  <svg width="15" height="15" viewBox="0 0 15 15" fill="none" style={{ color: 'var(--color-accent)' }}>
                    <path d="M3.64645 11.3536L11.3536 3.64645M11.3536 3.64645H3.5V2.64645H12.3536V11.5H11.3536V3.64645Z" fill="currentColor" />
                  </svg>
                </div>
              </div>
              <h2 className="text-xl font-light uppercase tracking-tight mb-2" style={{ color: 'var(--color-foreground)', fontFamily: 'var(--font-fira-sans)' }}>
                {exp.title}
              </h2>
              <p className="text-sm font-light leading-relaxed max-w-xs mb-4" style={{ color: 'var(--color-foreground)', opacity: 0.6 }}>
                {exp.description}
              </p>
              <div className="mt-auto flex flex-wrap gap-1">
                {exp.concepts.map((c) => (
                  <span key={c} className="text-[9px] font-mono px-2 py-0.5 rounded" style={{ color: 'var(--color-primary)', backgroundColor: 'var(--color-muted)' }}>
                    {c}
                  </span>
                ))}
              </div>
            </div>
          </Link>
        ))}
      </div>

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
