'use client';

import React, { useState } from 'react';
import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import FormulaBox from '@/components/pedagogy/FormulaBox';
import GuidedExample from '@/components/pedagogy/GuidedExample';

export default function CoulombPage() {
  const [q1, setQ1] = useState(1); // microCoulombs
  const [q2, setQ2] = useState(-1); // microCoulombs
  const [distance, setDistance] = useState(5); // cm
  
  const k = 8.9875517923e9;
  const r_m = distance / 100;
  const force = k * (Math.abs(q1 * 1e-6 * q2 * 1e-6)) / (r_m * r_m);
  const isAttractive = (q1 * q2) < 0;

  return (
    <div className="flex h-full bg-white overflow-hidden text-zinc-900">
      {/* Sidebar */}
      <aside className="w-80 border-r border-zinc-200 flex flex-col z-20 bg-zinc-50/30">
        <div className="px-6 py-8 border-b border-zinc-100">
          <h1 className="text-xl font-light text-zinc-900 tracking-tight uppercase italic mb-1">
            Loi de Coulomb
          </h1>
          <p className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold">
            Expérience E1
          </p>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          <CollapsibleSection title="Force Électrostatique" icon="⚡" defaultOpen={true}>
            <div className="space-y-4 text-sm font-light text-zinc-600 leading-relaxed">
              <p>
                L'intensité de la force entre deux charges électriques ponctuelles.
              </p>
              <FormulaBox variant="highlight" title="Loi de Coulomb">
                F = k ⋅ |q₁⋅q₂| / r²
              </FormulaBox>
            </div>
          </CollapsibleSection>

          <section className="space-y-4">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400">
              Paramètres
            </h3>
            
            <div className="space-y-6">
              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-xs font-medium text-zinc-700">Charge q₁ (μC)</label>
                  <span className={`text-xs font-mono font-bold ${q1 >= 0 ? 'text-red-500' : 'text-blue-500'}`}>{q1} μC</span>
                </div>
                <input 
                  type="range" min="-10" max="10" step="0.5" 
                  value={q1} 
                  onChange={(e) => setQ1(Number(e.target.value))}
                  className="w-full accent-[#005088]"
                />
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-xs font-medium text-zinc-700">Charge q₂ (μC)</label>
                  <span className={`text-xs font-mono font-bold ${q2 >= 0 ? 'text-red-500' : 'text-blue-500'}`}>{q2} μC</span>
                </div>
                <input 
                  type="range" min="-10" max="10" step="0.5" 
                  value={q2} 
                  onChange={(e) => setQ2(Number(e.target.value))}
                  className="w-full accent-[#005088]"
                />
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-xs font-medium text-zinc-700">Distance (cm)</label>
                  <span className="text-xs font-mono text-[#005088] font-bold">{distance} cm</span>
                </div>
                <input 
                  type="range" min="1" max="20" step="0.5" 
                  value={distance} 
                  onChange={(e) => setDistance(Number(e.target.value))}
                  className="w-full accent-[#005088]"
                />
              </div>
            </div>
          </section>

          <section className="space-y-2 pt-4 border-t border-zinc-100">
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-3">Expériences Guidées</h4>
            <GuidedExample 
              title="Attraction Forte"
              description="Charges opposées à faible distance. Observez l'intensité de la force."
              icon="🧲"
              onActivate={() => { setQ1(10); setQ2(-10); setDistance(2); }}
            />
            <GuidedExample 
              title="Répulsion Faible"
              description="Charges de même signe éloignées l'une de l'autre."
              icon="↔️"
              onActivate={() => { setQ1(2); setQ2(2); setDistance(15); }}
            />
          </section>
        </div>
      </aside>

      {/* Experience Area */}
      <main className="flex-1 relative flex flex-col bg-white">
        <div className="flex-1 relative overflow-hidden bg-zinc-50/20">
          <svg className="w-full h-full" viewBox="0 0 800 500">
             <line x1="200" y1="250" x2="600" y2="250" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="4,4" />
             <text x="400" y="270" textAnchor="middle" className="text-[10px] font-mono fill-zinc-400">r = {distance} cm</text>

             {(() => {
               const centerX = 400;
               const visualScale = 15;
               const x1 = centerX - (distance * visualScale) / 2;
               const x2 = centerX + (distance * visualScale) / 2;
               const y = 250;
               const forceScale = Math.min(Math.log10(force + 1) * 20, 150);
               const vectorDir = isAttractive ? 1 : -1;

               return (
                 <g>
                    <circle cx={x1} cy={y} r={12 + Math.abs(q1)} fill={q1 >= 0 ? '#ef4444' : '#3b82f6'} />
                    <text x={x1} y={y - 25} textAnchor="middle" className="text-[10px] font-bold font-mono">q₁</text>
                    
                    {force > 0.01 && (
                      <g>
                        <line x1={x1} y1={y} x2={x1 + forceScale * vectorDir} y2={y} stroke="#10b981" strokeWidth="2" />
                        <polygon points={`${x1 + forceScale * vectorDir},${y} ${x1 + (forceScale-10)*vectorDir},${y-5} ${x1 + (forceScale-10)*vectorDir},${y+5}`} fill="#10b981" />
                      </g>
                    )}

                    <circle cx={x2} cy={y} r={12 + Math.abs(q2)} fill={q2 >= 0 ? '#ef4444' : '#3b82f6'} />
                    <text x={x2} y={y - 25} textAnchor="middle" className="text-[10px] font-bold font-mono">q₂</text>

                    {force > 0.01 && (
                      <g>
                        <line x1={x2} y1={y} x2={x2 - forceScale * vectorDir} y2={y} stroke="#10b981" strokeWidth="2" />
                        <polygon points={`${x2 - forceScale * vectorDir},${y} ${x2 - (forceScale-10)*vectorDir},${y-5} ${x2 - (forceScale-10)*vectorDir},${y+5}`} fill="#10b981" />
                      </g>
                    )}
                 </g>
               );
             })()}
          </svg>

          <div className="absolute top-8 right-8">
            <div className="bg-white/90 backdrop-blur p-5 border border-zinc-100 shadow-sm rounded-sm min-w-[200px]">
              <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-4 border-b border-zinc-50 pb-2">Mesure Électrostatique</div>
              <div className="space-y-4">
                <div>
                  <div className="text-[9px] text-zinc-400 uppercase mb-1">Force (F)</div>
                  <div className="text-2xl font-light font-mono text-[#005088]">
                    {force.toExponential(2)} N
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
