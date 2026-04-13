import Link from 'next/link';

export default function ChemistryPage() {
  const branches = [
    { title: 'Chimie Organique', href: '/chemistry/organic' },
    { title: 'Chimie Inorganique', href: '/chemistry/inorganic' },
    { title: 'Chimie Physique', href: '/chemistry/physical' },
    { title: 'Chimie Analytique', href: '/chemistry/analytical' },
    { title: 'Biochimie', href: '/chemistry/biochemistry' },
    { title: 'Science des Matériaux', href: '/chemistry/materials' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16 md:py-24">
      {/* Page Header */}
      <div className="mb-20">
        <div className="flex items-center space-x-2 text-[11px] uppercase tracking-widest text-zinc-400 mb-8 font-bold">
          <Link href="/" className="hover:text-zinc-900 transition-colors">Yiri Science</Link>
          <span>/</span>
          <span className="text-zinc-900">Chimie</span>
        </div>
        <h1 className="text-5xl md:text-7xl font-extralight text-zinc-900 tracking-tighter mb-10 italic uppercase">
          Chimie
        </h1>
        <div className="w-16 h-1 bg-emerald-600 mb-10"></div>
        <p className="max-w-2xl text-lg text-zinc-500 font-light leading-relaxed">
          L'étude de la matière, de ses propriétés et de ses transformations. Comprendre le monde au niveau moléculaire.
        </p>
      </div>

      {/* Grid of Branches */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-1">
        {branches.map((branch) => (
          <Link 
            key={branch.href} 
            href={branch.href}
            className="group block p-10 bg-white border border-zinc-100 transition-all duration-300 hover:bg-zinc-50 hover:border-zinc-200"
          >
            <div className="flex justify-between items-start mb-12">
              <span className="text-[10px] font-bold text-zinc-300 uppercase tracking-[0.2em] group-hover:text-zinc-500 transition-colors">
                Branche chimique
              </span>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-zinc-200 group-hover:text-emerald-600 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.628.285a2 2 0 01-1.963 0l-.63-.285a6 6 0 00-3.86-.517l-2.388.477a2 2 0 00-1.022.547V21a2 2 0 002 2h12a2 2 0 002-2v-5.572z" />
              </svg>
            </div>
            <h2 className="text-2xl font-light text-zinc-900 group-hover:pl-2 transition-all duration-300 tracking-tight uppercase">
              {branch.title}
            </h2>
          </Link>
        ))}
      </div>

      {/* Footer Info Section */}
      <div className="mt-32 border-t border-zinc-100 pt-16 flex flex-col md:flex-row justify-between items-start gap-12">
        <div className="max-w-md">
          <h3 className="text-xs font-bold uppercase tracking-[0.3em] text-zinc-900 mb-4">Modélisation Moléculaire</h3>
          <p className="text-sm text-zinc-400 font-light leading-relaxed">
            Visualisation 3D des orbitales atomiques et simulations cinétiques pour une compréhension approfondie des mécanismes réactionnels.
          </p>
        </div>
        <div className="max-w-xs text-right">
          <span className="text-[10px] font-bold text-zinc-300 uppercase tracking-widest block mb-2">Cycle de développement</span>
          <span className="text-sm font-mono text-zinc-900 underline decoration-zinc-200 underline-offset-4">stable-dev-v0</span>
        </div>
      </div>
    </div>
  );
}
