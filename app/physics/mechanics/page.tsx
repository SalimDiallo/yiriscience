'use client';

import Link from 'next/link';

const experiences = [
  {
    id: 'free-fall',
    title: 'Chute Libre',
    description: 'Étudiez le mouvement d\'un corps sous l\'influence unique de la gravité. Comparez les résultats sur différentes planètes.',
    path: '/physics/mechanics/free-fall',
    code: 'M1',
  },
  {
    id: 'projectile',
    title: 'Mouvement Projectile',
    description: 'Analysez la trajectoire parabolique d\'un projectile lancé avec une vitesse initiale et un angle donné.',
    path: '/physics/mechanics/projectile',
    code: 'M2',
  },
  {
    id: 'pendulum',
    title: 'Pendule Simple',
    description: 'Explorez les oscillations harmoniques et l\'influence de la longueur du fil sur la période.',
    path: '/physics/mechanics/pendulum',
    code: 'M3',
  },
];

export default function MechanicsOverviewPage() {
  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-8 py-10 md:py-12 bg-transparent">
      {/* Header Section */}
      <div className="mb-10">
        <div className="flex items-center space-x-2 text-[10px] uppercase tracking-[0.3em] text-zinc-400 mb-4 font-bold">
          <Link href="/physics" className="hover:text-[#005088] transition-colors">Physique</Link>
          <span>/</span>
          <span className="text-[#005088]">Mécanique</span>
        </div>

        <h1 className="text-4xl md:text-6xl font-extralight text-zinc-900 tracking-tighter mb-5 italic uppercase">
          Mécanique
        </h1>
        <div className="w-12 h-px bg-[#005088] mb-5"></div>
        <p className="max-w-xl text-base text-zinc-500 font-light leading-relaxed">
          L'étude du mouvement et des forces. De la cinématique simple à la dynamique complexe des systèmes classiques.
        </p>
      </div>

      {/* Experience Selection Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-px bg-zinc-100 border border-zinc-100 overflow-hidden">
        {experiences.map((exp) => (
          <Link key={exp.id} href={exp.path} className="group relative bg-white p-7 transition-all duration-500 hover:bg-zinc-50">
            <div className="flex flex-col h-full">
              <div className="mb-6 flex justify-between items-start">
                <span className="text-[10px] font-mono text-zinc-300 uppercase tracking-widest group-hover:text-[#005088] transition-colors">
                  Module {exp.code}
                </span>
                <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-500 transform translate-x-2 group-hover:translate-x-0">
                  <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-[#005088]">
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
