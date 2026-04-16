import Link from 'next/link';

export default function MathPage() {
  const branches = [
    { title: 'Algèbre', href: '/math/algebra' },
    { title: 'Analyse', href: '/math/analysis' },
    { title: 'Géométrie', href: '/math/geometry' },
    { title: 'Probabilités & Statistiques', href: '/math/stats' },
    { title: 'Arithmétique', href: '/math/arithmetic' },
    { title: 'Logique mathématique', href: '/math/logic' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-8 py-10 md:py-14">
      {/* Page Header */}
      <div className="mb-10">
        <div className="flex items-center space-x-2 text-[11px] uppercase tracking-widest text-zinc-400 mb-5 font-bold">
          <Link href="/" className="hover:text-zinc-900 transition-colors">Yiri Science</Link>
          <span>/</span>
          <span className="text-zinc-900">Mathématiques</span>
        </div>
        <h1 className="text-5xl md:text-7xl font-extralight text-zinc-900 tracking-tighter mb-6 italic uppercase">
          Mathématiques
        </h1>
        <div className="w-16 h-1 bg-zinc-900 mb-6"></div>
        <p className="max-w-2xl text-lg text-zinc-500 font-light leading-relaxed">
          Le fondement logique de toute science expérimentale. Explorez les structures abstraites qui modélisent notre réalité.
        </p>
      </div>

      {/* Grid of Branches */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-1 mb-12">
        {branches.map((branch) => (
          <Link 
            key={branch.href} 
            href={branch.href}
            className="group block p-7 bg-white border border-zinc-100 transition-all duration-300 hover:bg-zinc-50 hover:border-zinc-200"
          >
            <div className="flex justify-between items-start mb-8">
              <span className="text-[10px] font-bold text-zinc-300 uppercase tracking-[0.2em] group-hover:text-zinc-500 transition-colors">
                Branche mathématique
              </span>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-zinc-200 group-hover:text-blue-600 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 4v16m8-8H4" />
              </svg>
            </div>
            <h2 className="text-2xl font-light text-zinc-900 group-hover:pl-2 transition-all duration-300 tracking-tight uppercase">
              {branch.title}
            </h2>
          </Link>
        ))}
      </div>

      {/* Footer Info Section */}
      <div className="mt-16 border-t border-zinc-100 pt-8 flex flex-col md:flex-row justify-between items-start gap-8">
        <div className="max-w-md">
          <h3 className="text-xs font-bold uppercase tracking-[0.3em] text-zinc-900 mb-2">Objectif pédagogique</h3>
          <p className="text-sm text-zinc-400 font-light leading-relaxed">
            Fournir des outils de visualisation interactive pour aider à la compréhension intuitive des théorèmes et des structures les plus complexes.
          </p>
        </div>
        <div className="max-w-xs text-right">
          <span className="text-[10px] font-bold text-zinc-300 uppercase tracking-widest block mb-2">Version du module</span>
          <span className="text-sm font-mono text-zinc-900 underline decoration-zinc-200 underline-offset-4">v0.1.0-alpha</span>
        </div>
      </div>
    </div>
  );
}
