import Link from 'next/link';

export default function Home() {
  const domains = [
    {
      title: 'Mathématiques',
      description: 'L\'art des structures abstraites et du raisonnement pur, des fondements aux applications modernes.',
      href: '/math',
      accent: 'border-blue-600',
    },
    {
      title: 'Physique',
      description: 'L\'exploration des lois fondamentales régissant la matière, l\'énergie et l\'univers à toutes ses échelles.',
      href: '/physics',
      accent: 'border-violet-600',
    },
    {
      title: 'Chimie',
      description: 'L\'étude de la structure, des propriétés et des transformations de la matière à l\'échelle moléculaire.',
      href: '/chemistry',
      accent: 'border-emerald-600',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-8 py-20 md:py-32">
      {/* Hero Section */}
      <div className="mb-24 md:mb-32">
        <h1 className="text-4xl md:text-6xl font-light text-zinc-900 tracking-tight leading-tight mb-8">
          Exploration <span className="font-semibold">Scientifique</span> <br />
          Interactive & Rigoureuse
        </h1>
        <p className="max-w-xl text-lg text-zinc-500 leading-relaxed font-light">
          Une plateforme dédiée à la visualisation des concepts fondamentaux. 
          Un outil conçu pour la précision et l'analyse.
        </p>
      </div>

      {/* Domain Cards Grid */}
      <div className="grid md:grid-cols-3 gap-0 border-t border-l border-zinc-100">
        {domains.map((domain) => (
          <Link 
            key={domain.href} 
            href={domain.href}
            className="group block p-12 bg-white border-r border-b border-zinc-100 transition-all duration-300 hover:bg-zinc-50"
          >
            <div className={`w-10 h-[2px] ${domain.accent.replace('border-', 'bg-')} mb-10`}></div>
            <h2 className="text-xl font-medium text-zinc-900 mb-6 tracking-tight uppercase">{domain.title}</h2>
            <p className="text-zinc-500 font-light leading-relaxed mb-12">
              {domain.description}
            </p>
            <div className="flex items-center text-xs font-bold tracking-widest uppercase text-zinc-900 group-hover:gap-4 transition-all">
              Explorer le domaine
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                className="h-4 w-4 ml-2 transition-transform group-hover:translate-x-1" 
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2" 
                strokeLinecap="round" 
                strokeLinejoin="round"
              >
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
