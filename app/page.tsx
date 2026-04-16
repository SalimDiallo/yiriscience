import Link from 'next/link';

type Domain = {
  key: 'math' | 'physics' | 'chemistry';
  title: string;
  description: string;
  href: string;
  accent: string;
  symbol: React.ReactNode;
};

const domains: Domain[] = [
  {
    key: 'math',
    title: 'Mathématiques',
    description: 'Logique, abstraction, équations : découvrez la structure profonde des phénomènes.',
    href: '/math',
    accent: 'border-[#173955]',
    symbol: (
      <span className="font-mono font-bold text-5xl select-none leading-none">π</span>
    ),
  },
  {
    key: 'physics',
    title: 'Physique',
    description: 'Lois universelles, ondes, énergie : pénétrez les secrets de la matière et de l’univers.',
    href: '/physics',
    accent: 'border-violet-600',
    symbol: (
      <svg className="h-14 w-14 md:h-16 md:w-16 text-zinc-700" fill="none" viewBox="0 0 48 48" stroke="currentColor" strokeWidth={2.2}>
        <ellipse cx="24" cy="24" rx="16" ry="6.8" />
        <ellipse cx="24" cy="24" rx="6.8" ry="16" transform="rotate(27 24 24)" />
        <ellipse cx="24" cy="24" rx="6.8" ry="16" transform="rotate(-27 24 24)" />
        <circle cx="24" cy="24" r="2.6" fill="currentColor" />
      </svg>
    ),
  },
  {
    key: 'chemistry',
    title: 'Chimie',
    description: 'Molécules, réactions, transformation : percez l’alchimie de la matière.',
    href: '/chemistry',
    accent: 'border-emerald-600',
    symbol: (
      <svg className="h-14 w-14 md:h-16 md:w-16 text-zinc-700" fill="none" viewBox="0 0 48 48" stroke="currentColor" strokeWidth={1.8}>
        <polygon points="24,8 40,17 40,35 24,44 8,35 8,17" />
        <circle cx="24" cy="29" r="2.6" fill="currentColor" />
      </svg>
    ),
  },
];

export default function Home() {
  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-8 py-14 md:py-20">
      {/* Hero Section */}
      <div className="mb-14 md:mb-20">
        <h1
          className="text-[2.5rem] md:text-6xl font-light tracking-tight leading-tight mb-6 uppercase italic"
          style={{ fontFamily: '"Museo", ui-sans-serif, system-ui', color: '#173955' }}
        >
          Science, Méthode, Savoir
        </h1>
        <p className="max-w-2xl text-lg md:text-xl text-zinc-500 leading-relaxed font-light mt-1">
          Une approche rigoureuse et visuelle des sciences fondamentales : explorez, analysez, comprenez.
        </p>
      </div>

      {/* Domain Links Grid */}
      <div className="grid md:grid-cols-3 gap-0 border-t border-l border-zinc-100">
        {domains.map((domain) => (
          <Link
            key={domain.key}
            href={domain.href}
            className="group block p-8 bg-white border-r border-b border-zinc-100 transition-all duration-300 hover:bg-zinc-50 relative overflow-visible text-center"
            aria-label={`Explorer les ${domain.title}`}
          >
            {/* Accent Bar */}
            <div className={`w-12 h-[2.5px] ${domain.accent.replace('border-', 'bg-')} mb-6 mx-auto`} />
            {/* Symbol, simple and prominent, not inside a badge/card, no color accent */}
            <div className="flex justify-center items-center mb-8 mt-0">
              {domain.symbol}
            </div>
            {/* Title */}
            <h2 className="text-xl font-medium text-zinc-900 mb-3 tracking-tight uppercase flex items-center justify-center">
              {domain.title}
            </h2>
            {/* Description */}
            <p className="text-zinc-500 font-light leading-relaxed mb-6 text-center">
              {domain.description}
            </p>
            {/* Call to action */}
            <div className="flex items-center justify-center text-xs font-bold tracking-widest uppercase text-[#173955] group-hover:gap-4 transition-all">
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
                style={{ color: '#173955' }}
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
