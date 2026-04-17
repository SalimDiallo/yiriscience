'use client';

import React, { useState } from 'react';
import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import FormulaBox from '@/components/pedagogy/FormulaBox';

export default function InterferencePage() {
  const [wavelength, setWavelength] = useState(500); // nm
  const [distance, setDistance] = useState(2); // meters
  const [slitSeparation, setSlitSeparation] = useState(0.2); // mm

  // Position of fringes: y = (m * lambda * D) / d
  const fringeSpacing = (wavelength * 1e-9 * distance) / (slitSeparation * 1e-3); // meters

  return (
    <div className="flex h-full bg-white overflow-hidden text-zinc-900">
      <aside className="w-80 border-r border-zinc-200 flex flex-col z-20 bg-zinc-50/30">
        <div className="px-6 py-8 border-b border-zinc-100">
          <h1 className="text-xl font-light text-zinc-900 tracking-tight uppercase italic mb-1">Interférences</h1>
          <p className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold">Expérience O3</p>
        </div>
        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          <CollapsibleSection title="Fentes de Young" icon="🌈" defaultOpen={true}>
            <FormulaBox variant="highlight" title="Interfrange">i = λD / d</FormulaBox>
          </CollapsibleSection>
          <section className="space-y-4">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400">Paramètres</h3>
            <div className="space-y-6">
              <div>
                <label className="text-xs font-medium text-zinc-700 flex justify-between">Longueur d'onde λ <span className="text-[#005088]">{wavelength}nm</span></label>
                <input type="range" min="400" max="700" value={wavelength} onChange={e => setWavelength(Number(e.target.value))} className="w-full accent-[#005088]" />
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-700 flex justify-between">Écart fentes d <span className="text-[#005088]">{slitSeparation}mm</span></label>
                <input type="range" min="0.1" max="1" step="0.05" value={slitSeparation} onChange={e => setSlitSeparation(Number(e.target.value))} className="w-full accent-[#005088]" />
              </div>
            </div>
          </section>
        </div>
      </aside>
      <main className="flex-1 relative flex items-center justify-center bg-black overflow-hidden">
        <div className="w-full max-w-md h-64 relative flex items-center justify-center">
          {/* Simulate Fringes using CSS Gradient */}
          <div 
            className="w-full h-32"
            style={{
              background: `repeating-linear-gradient(90deg, 
                transparent, 
                transparent 5px, 
                hsl(${(700-wavelength)*2}, 100%, 50%) ${5 + (fringeSpacing*1000)}px, 
                transparent ${10 + (fringeSpacing*1000)}px
              )`,
              opacity: 0.8,
              boxShadow: '0 0 40px rgba(255,255,255,0.1)'
            }}
          />
        </div>
        <div className="absolute top-8 right-8 text-white/50 text-[10px] uppercase tracking-widest font-mono">
          Visualisation de l'écran d'observation
        </div>
      </main>
    </div>
  );
}
