import Link from 'next/link';

export default function PhysicsPage() {
  const branches = [
    { title: 'Mécanique Classique', href: '/physics/mechanics' },
    { title: 'Optique & Ondes', href: '/physics/optics' },
    { title: 'Thermodynamique', href: '/physics/thermodynamics' },
    { title: 'Électromagnétisme', href: '/physics/electromagnetism' },
    { title: 'Physique Quantique', href: '/physics/quantum' },
    { title: 'Relativité', href: '/physics/relativity' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16 md:py-24">
      {/* Page Header */}
      <div className="mb-20">
        <div className="flex items-center space-x-2 text-[11px] uppercase tracking-widest text-zinc-400 mb-8 font-bold">
          <Link href="/" className="hover:text-zinc-900 transition-colors">Yiri Science</Link>
          <span>/</span>
          <span className="text-zinc-900">Physique</span>
        </div>
        <h1 className="text-5xl md:text-7xl font-extralight text-zinc-900 tracking-tighter mb-10 italic uppercase">
          Physique
        </h1>
        <div className="w-16 h-1 bg-violet-600 mb-10"></div>
        <p className="max-w-2xl text-lg text-zinc-500 font-light leading-relaxed">
          L'étude des lois fondamentales de la nature. De l'infiniment petit aux structures cosmologiques de l'univers.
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
                Branche physique
              </span>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-zinc-200 group-hover:text-violet-600 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M13 10V3L4 14h7v7l9-11h-7z" />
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
          <h3 className="text-xs font-bold uppercase tracking-[0.3em] text-zinc-900 mb-4">Laboratoire Virtuel</h3>
          <p className="text-sm text-zinc-400 font-light leading-relaxed">
            Des environnements de simulation basés sur des moteurs physiques de haute précision pour reproduire les phénomènes naturels avec exactitude.
          </p>
        </div>
        <div className="max-w-xs text-right">
          <span className="text-[10px] font-bold text-zinc-300 uppercase tracking-widest block mb-2">Statut du module</span>
          <span className="text-sm font-mono text-zinc-900 underline decoration-zinc-200 underline-offset-4">alpha-build-v1</span>
        </div>
      </div>
    </div>
  );
}
