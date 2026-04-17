import Link from 'next/link';

export default function MathPage() {
  const branches = [
    { title: 'Algèbre', href: '/math/algebra' },
    { title: 'Analyse', href: '/math/analysis' },
    { title: 'Géométrie', href: '/math/geometry' },
    { title: 'Probabilités & Statistiques', href: '/math/probability' },
    { title: 'Arithmétique & Logique', href: '/math/arithmetic' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-8 py-10 md:py-14">
      {/* Page Header */}
      <div className="mb-10">
        <div className="flex items-center space-x-2 text-[11px] uppercase tracking-widest mb-5 font-bold" style={{ color: 'var(--color-primary)', opacity: 0.6 }}>
          <Link href="/" className="cursor-pointer" style={{ transition: 'all var(--transition-base) ease' }}>Yiri Science</Link>
          <span>/</span>
          <span style={{ opacity: 1 }}>Mathématiques</span>
        </div>
        <h1 className="text-5xl md:text-7xl font-extralight tracking-tighter mb-6 italic uppercase" style={{ color: 'var(--color-foreground)', fontFamily: 'var(--font-fira-sans)' }}>
          Mathématiques
        </h1>
        <div className="w-16 h-1 mb-6" style={{ backgroundColor: 'var(--color-accent)' }}></div>
        <p className="max-w-2xl text-lg font-light leading-relaxed" style={{ color: 'var(--color-foreground)', opacity: 0.7 }}>
          Le fondement logique de toute science expérimentale. Explorez les structures abstraites qui modélisent notre réalité.
        </p>
      </div>

      {/* Grid of Branches */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-1 mb-12">
        {branches.map((branch) => (
          <Link
            key={branch.href}
            href={branch.href}
            className="group block p-7 bg-white cursor-pointer"
            style={{
              border: '1px solid var(--color-border)',
              transition: 'all var(--transition-slow) ease'
            }}
          >
            <div className="flex justify-between items-start mb-8">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] group-hover:opacity-100" style={{ color: 'var(--color-primary)', opacity: 0.3, transition: 'all var(--transition-base) ease', fontFamily: 'var(--font-fira-code)' }}>
                Branche mathématique
              </span>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 group-hover:opacity-100" style={{ color: 'var(--color-accent)', opacity: 0.3, transition: 'all var(--transition-base) ease' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 4v16m8-8H4" />
              </svg>
            </div>
            <h2 className="text-2xl font-light group-hover:pl-2 tracking-tight uppercase" style={{ color: 'var(--color-foreground)', fontFamily: 'var(--font-fira-sans)', transition: 'all var(--transition-slow) ease' }}>
              {branch.title}
            </h2>
          </Link>
        ))}
      </div>

      {/* Footer Info Section */}
      <div className="mt-16 pt-8 flex flex-col md:flex-row justify-between items-start gap-8" style={{ borderTop: '1px solid var(--color-border)' }}>
        <div className="max-w-md">
          <h3 className="text-xs font-bold uppercase tracking-[0.3em] mb-2" style={{ color: 'var(--color-accent)', fontFamily: 'var(--font-fira-code)' }}>Objectif pédagogique</h3>
          <p className="text-sm font-light leading-relaxed" style={{ color: 'var(--color-foreground)', opacity: 0.6 }}>
            Fournir des outils de visualisation interactive pour aider à la compréhension intuitive des théorèmes et des structures les plus complexes.
          </p>
        </div>
        <div className="max-w-xs text-right">
          <span className="text-[10px] font-bold uppercase tracking-widest block mb-2" style={{ color: 'var(--color-primary)', opacity: 0.4, fontFamily: 'var(--font-fira-code)' }}>Version du module</span>
          <span className="text-sm font-mono underline underline-offset-4" style={{ color: 'var(--color-foreground)', textDecorationColor: 'var(--color-border)' }}>v0.1.0-alpha</span>
        </div>
      </div>
    </div>
  );
}
