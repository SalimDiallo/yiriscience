'use client';

import React, { useState } from 'react';
import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import FormulaBox from '@/components/pedagogy/FormulaBox';

export default function ElectricFieldPage() {
  const [q1, setQ1] = useState(5);
  const [q2, setQ2] = useState(-5);

  return (
    <div className="flex h-full bg-white overflow-hidden text-zinc-900">
      <aside className="w-80 border-r border-zinc-200 flex flex-col z-20 bg-zinc-50/30">
        <div className="px-6 py-8 border-b border-zinc-100">
          <h1 className="text-xl font-light text-zinc-900 tracking-tight uppercase italic mb-1">Champ Électrique</h1>
          <p className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold">Expérience E2</p>
        </div>
        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          <CollapsibleSection title="Lignes de Champ" icon="🌫️" defaultOpen={true}>
            <p className="text-xs font-light text-zinc-600 leading-relaxed">Le champ électrique est tangent aux lignes de champ en tout point.</p>
          </CollapsibleSection>
          <section className="space-y-4">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400">Paramètres</h3>
            <div className="space-y-6">
              <div>
                <label className="text-xs font-medium text-zinc-700 flex justify-between">Charge q₁ <span className="text-[#005088]">{q1}μC</span></label>
                <input type="range" min="-10" max="10" value={q1} onChange={e => setQ1(Number(e.target.value))} className="w-full accent-[#005088]" />
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-700 flex justify-between">Charge q₂ <span className="text-[#005088]">{q2}μC</span></label>
                <input type="range" min="-10" max="10" value={q2} onChange={e => setQ2(Number(e.target.value))} className="w-full accent-[#005088]" />
              </div>
            </div>
          </section>
        </div>
      </aside>
      <main className="flex-1 relative flex items-center justify-center bg-zinc-50/10">
        <svg width="600" height="400" viewBox="0 0 600 400">
          {/* Visualizing Charges */}
          <circle cx="200" cy="200" r="15" fill={q1 >= 0 ? '#ef4444' : '#3b82f6'} />
          <text x="200" y="235" textAnchor="middle" className="text-xs font-bold font-mono">q₁</text>
          
          <circle cx="400" cy="200" r="15" fill={q2 >= 0 ? '#ef4444' : '#3b82f6'} />
          <text x="400" y="235" textAnchor="middle" className="text-xs font-bold font-mono">q₂</text>

          {/* Dummy Field Lines for Visualization */}
          {[...Array(12)].map((_, i) => (
             <path 
               key={i}
               d={`M 200 200 Q 300 ${100 + i * 20} 400 200`} 
               fill="none" 
               stroke="#94a3b8" 
               strokeWidth="0.5" 
               opacity="0.5"
             />
          ))}
        </svg>
      </main>
    </div>
  );
}
