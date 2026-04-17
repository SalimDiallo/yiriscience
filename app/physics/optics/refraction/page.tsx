'use client';

import React, { useState } from 'react';
import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import FormulaBox from '@/components/pedagogy/FormulaBox';
import GuidedExample from '@/components/pedagogy/GuidedExample';

export default function RefractionPage() {
  const [n1, setN1] = useState(1.0); // Air
  const [n2, setN2] = useState(1.5); // Glass
  const [incidentAngle, setIncidentAngle] = useState(45); // degrees
  
  const incidentAngleRad = (incidentAngle * Math.PI) / 180;
  const sinTheta2 = (n1 / n2) * Math.sin(incidentAngleRad);
  const isTotalInternalReflection = Math.abs(sinTheta2) > 1;
  const refractionAngleRad = isTotalInternalReflection ? null : Math.asin(sinTheta2);
  const refractionAngle = refractionAngleRad !== null ? (refractionAngleRad * 180) / Math.PI : null;

  return (
    <div className="flex h-full bg-white overflow-hidden text-zinc-900">
      {/* Sidebar */}
      <aside className="w-80 border-r border-zinc-200 flex flex-col z-20 bg-zinc-50/30">
        <div className="px-6 py-8 border-b border-zinc-100">
          <h1 className="text-xl font-light text-zinc-900 tracking-tight uppercase italic mb-1">
            Réfraction
          </h1>
          <p className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold">
            Expérience O1
          </p>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          <CollapsibleSection title="Loi de Snell-Descartes" icon="🔦" defaultOpen={true}>
            <div className="space-y-4 text-sm font-light text-zinc-600 leading-relaxed">
              <p>
                La lumière dévie lorsqu'elle change de milieu d'indice de réfraction.
              </p>
              <FormulaBox variant="highlight" title="Équation">
                n₁ ⋅ sin(θ₁) = n₂ ⋅ sin(θ₂)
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
                  <label className="text-xs font-medium text-zinc-700">Angle d'incidence (θ₁)</label>
                  <span className="text-xs font-mono text-[#005088] font-bold">{incidentAngle}°</span>
                </div>
                <input 
                  type="range" min="0" max="90" step="1" 
                  value={incidentAngle} 
                  onChange={(e) => setIncidentAngle(Number(e.target.value))}
                  className="w-full accent-[#005088]"
                />
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-xs font-medium text-zinc-700">Milieu 1 (n₁)</label>
                  <span className="text-xs font-mono text-[#005088] font-bold">{n1.toFixed(2)}</span>
                </div>
                <input 
                  type="range" min="1" max="2.5" step="0.01" 
                  value={n1} 
                  onChange={(e) => setN1(Number(e.target.value))}
                  className="w-full accent-[#005088]"
                />
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-xs font-medium text-zinc-700">Milieu 2 (n₂)</label>
                  <span className="text-xs font-mono text-[#005088] font-bold">{n2.toFixed(2)}</span>
                </div>
                <input 
                  type="range" min="1" max="2.5" step="0.01" 
                  value={n2} 
                  onChange={(e) => setN2(Number(e.target.value))}
                  className="w-full accent-[#005088]"
                />
              </div>
            </div>
          </section>

          <section className="space-y-2 pt-4 border-t border-zinc-100">
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-3">Expériences Guidées</h4>
            <GuidedExample 
              title="Air → Eau"
              description="n₁=1.0, n₂=1.33. Observez le rayon se rapprocher de la normale."
              icon="💧"
              onActivate={() => { setN1(1.0); setN2(1.33); setIncidentAngle(45); }}
            />
            <GuidedExample 
              title="Réflexion Totale"
              description="Eau → Air avec un angle important (θ₁ > 48.6°)."
              icon="🔄"
              onActivate={() => { setN1(1.33); setN2(1.0); setIncidentAngle(55); }}
            />
            <GuidedExample 
              title="Diamant"
              description="n₂=2.42. Une déviation extrême de la lumière."
              icon="💎"
              onActivate={() => { setN1(1.0); setN2(2.42); setIncidentAngle(45); }}
            />
          </section>
        </div>
      </aside>

      {/* Experience Area */}
      <main className="flex-1 relative flex flex-col bg-white">
        <div className="flex-1 relative overflow-hidden">
          <svg className="w-full h-full" viewBox="0 0 800 600">
            <rect x="0" y="0" width="800" height="300" fill="#f8fafc" />
            <rect x="0" y="300" width="800" height="300" fill="#f1f5f9" />
            <line x1="0" y1="300" x2="800" y2="300" stroke="#94a3b8" strokeWidth="2" />
            <line x1="400" y1="100" x2="400" y2="500" stroke="#94a3b8" strokeWidth="1" strokeDasharray="5,5" />
            
            {/* Incident Ray */}
            {(() => {
              const length = 250;
              const xStart = 400 - length * Math.sin(incidentAngleRad);
              const yStart = 300 - length * Math.cos(incidentAngleRad);
              return (
                <g>
                   <line x1={xStart} y1={yStart} x2="400" y2="300" stroke="#ef4444" strokeWidth="3" />
                   <circle cx={xStart} cy={yStart} r="4" fill="#ef4444" />
                </g>
              );
            })()}

            {/* Refracted Ray */}
            {!isTotalInternalReflection && refractionAngleRad !== null && (
               <line 
                x1="400" y1="300" 
                x2={400 + 250 * Math.sin(refractionAngleRad)} 
                y2={300 + 250 * Math.cos(refractionAngleRad)} 
                stroke="#3b82f6" strokeWidth="3" 
              />
            )}

            {/* Reflection Ray */}
            <line 
              x1="400" y1="300" 
              x2={400 + 250 * Math.sin(incidentAngleRad)} 
              y2={300 - 250 * Math.cos(incidentAngleRad)} 
              stroke="#ef4444" strokeWidth="1" opacity={isTotalInternalReflection ? 1 : 0.3}
            />

            {isTotalInternalReflection && (
              <text x="450" y="250" className="text-sm font-bold fill-red-600 uppercase tracking-widest">Réflexion Totale</text>
            )}

            <text x="50" y="150" className="text-[10px] font-bold fill-zinc-400 uppercase tracking-widest">Milieu 1 (n={n1.toFixed(2)})</text>
            <text x="50" y="450" className="text-[10px] font-bold fill-zinc-400 uppercase tracking-widest">Milieu 2 (n={n2.toFixed(2)})</text>
          </svg>

          {/* Results */}
          <div className="absolute top-8 right-8">
            <div className="bg-white/90 backdrop-blur p-5 border border-zinc-100 shadow-sm rounded-sm min-w-[200px]">
              <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-4 border-b border-zinc-50 pb-2">Données Optiques</div>
              <div className="space-y-4">
                <div>
                  <div className="text-[9px] text-zinc-400 uppercase mb-1">Angle θ₂</div>
                  <div className={`text-xl font-light font-mono ${isTotalInternalReflection ? 'text-red-500' : 'text-[#005088]'}`}>
                    {isTotalInternalReflection ? 'Bloqué' : `${refractionAngle?.toFixed(2)}°`}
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
