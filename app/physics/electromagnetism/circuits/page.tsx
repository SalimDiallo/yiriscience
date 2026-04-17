'use client';

import React, { useState } from 'react';
import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import FormulaBox from '@/components/pedagogy/FormulaBox';

export default function CircuitsPage() {
  const [voltage, setVoltage] = useState(12); // Volts
  const [resistance, setResistance] = useState(10); // Ohms

  const current = voltage / resistance;

  return (
    <div className="flex h-full bg-white overflow-hidden text-zinc-900">
      <aside className="w-80 border-r border-zinc-200 flex flex-col z-20 bg-zinc-50/30">
        <div className="px-6 py-8 border-b border-zinc-100">
          <h1 className="text-xl font-light text-zinc-900 tracking-tight uppercase italic mb-1">Circuits DC</h1>
          <p className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold">Expérience E3</p>
        </div>
        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          <CollapsibleSection title="Loi d'Ohm" icon="🔋" defaultOpen={true}>
            <FormulaBox variant="highlight" title="Équation">U = R ⋅ I</FormulaBox>
          </CollapsibleSection>
          <section className="space-y-4">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400">Paramètres</h3>
            <div className="space-y-6">
              <div>
                <label className="text-xs font-medium text-zinc-700 flex justify-between">Tension U <span className="text-[#005088]">{voltage}V</span></label>
                <input type="range" min="1" max="24" value={voltage} onChange={e => setVoltage(Number(e.target.value))} className="w-full accent-[#005088]" />
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-700 flex justify-between">Résistance R <span className="text-[#005088]">{resistance}Ω</span></label>
                <input type="range" min="1" max="100" value={resistance} onChange={e => setResistance(Number(e.target.value))} className="w-full accent-[#005088]" />
              </div>
            </div>
          </section>
        </div>
      </aside>
      <main className="flex-1 relative flex flex-col items-center justify-center bg-zinc-50/10">
        <svg width="400" height="300" viewBox="0 0 400 300">
          <rect x="100" y="100" width="200" height="100" fill="none" stroke="#333" strokeWidth="2" />
          {/* Battery */}
          <line x1="100" y1="140" x2="100" y2="160" stroke="#333" strokeWidth="4" />
          <line x1="90" y1="145" x2="110" y2="145" stroke="#333" strokeWidth="2" />
          {/* Resistor */}
          <path d="M 180 100 L 185 90 L 195 110 L 205 90 L 215 110 L 220 100" fill="none" stroke="#ef4444" strokeWidth="2" />
          
          <text x="100" y="180" textAnchor="middle" className="text-xs font-bold">{voltage}V</text>
          <text x="200" y="80" textAnchor="middle" className="text-xs font-bold">{resistance}Ω</text>
        </svg>
        <div className="mt-8 bg-white p-6 border border-zinc-100 shadow-sm rounded-sm text-center">
           <div className="text-[10px] font-bold text-zinc-400 uppercase mb-2 tracking-widest">Intensité du Courant (I)</div>
           <div className="text-4xl font-light text-[#005088] font-mono">{current.toFixed(3)} A</div>
        </div>
      </main>
    </div>
  );
}
