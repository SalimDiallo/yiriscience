'use client';

import React, { useState } from 'react';
import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import FormulaBox from '@/components/pedagogy/FormulaBox';
import GuidedExample from '@/components/pedagogy/GuidedExample';

export default function LensesPage() {
  const [focalLength, setFocalLength] = useState(100); // px
  const [objectDist, setObjectDist] = useState(200); // px
  const [objectHeight, setObjectHeight] = useState(50); // px

  // Lens equation: 1/f = 1/do + 1/di => di = (f * do) / (do - f)
  const imageDist = (focalLength * objectDist) / (objectDist - focalLength);
  const magnification = -imageDist / objectDist;
  const imageHeight = objectHeight * magnification;

  return (
    <div className="flex h-full bg-white overflow-hidden text-zinc-900">
      <aside className="w-80 border-r border-zinc-200 flex flex-col z-20 bg-zinc-50/30">
        <div className="px-6 py-8 border-b border-zinc-100">
          <h1 className="text-xl font-light text-zinc-900 tracking-tight uppercase italic mb-1">Lentilles</h1>
          <p className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold">Expérience O2</p>
        </div>
        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          <CollapsibleSection title="Optique Géométrique" icon="👓" defaultOpen={true}>
            <FormulaBox variant="highlight" title="Relation de Conjugaison">1/f' = 1/p' - 1/p</FormulaBox>
          </CollapsibleSection>
          <section className="space-y-4">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400">Paramètres</h3>
            <div className="space-y-6">
              <div>
                <label className="text-xs font-medium text-zinc-700 flex justify-between">Distance Focale f' <span className="text-[#005088]">{focalLength}px</span></label>
                <input type="range" min="20" max="200" value={focalLength} onChange={e => setFocalLength(Number(e.target.value))} className="w-full accent-[#005088]" />
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-700 flex justify-between">Position Objet p <span className="text-[#005088]">{objectDist}px</span></label>
                <input type="range" min="10" max="400" value={objectDist} onChange={e => setObjectDist(Number(e.target.value))} className="w-full accent-[#005088]" />
              </div>
            </div>
          </section>
        </div>
      </aside>
      <main className="flex-1 relative overflow-hidden flex items-center justify-center bg-zinc-50/10">
        <svg width="800" height="400" viewBox="0 0 800 400">
          <line x1="0" y1="200" x2="800" y2="200" stroke="#94a3b8" strokeWidth="1" />
          <line x1="400" y1="100" x2="400" y2="300" stroke="#005088" strokeWidth="3" /> {/* Lens */}
          
          {/* Object */}
          <line x1={400 - objectDist} y1="200" x2={400 - objectDist} y2={200 - objectHeight} stroke="#ef4444" strokeWidth="3" />
          <text x={400 - objectDist} y={200 + 20} textAnchor="middle" className="text-[10px] fill-red-500 font-bold">OBJET</text>
          
          {/* Image */}
          {Math.abs(objectDist - focalLength) > 1 && (
            <g>
              <line x1={400 + imageDist} y1="200" x2={400 + imageDist} y2={200 - imageHeight} stroke="#3b82f6" strokeWidth="3" strokeDasharray="4,2" />
              <text x={400 + imageDist} y={200 + 20} textAnchor="middle" className="text-[10px] fill-blue-500 font-bold">IMAGE</text>
            </g>
          )}

          {/* Rays */}
          <line x1={400 - objectDist} y1={200 - objectHeight} x2="400" y2={200 - objectHeight} stroke="#fbbf24" strokeWidth="1" opacity="0.5" />
          <line x1="400" y1={200 - objectHeight} x2={400 + 400} y2={200 - objectHeight + (objectHeight/focalLength)*400} stroke="#fbbf24" strokeWidth="1" opacity="0.5" />
        </svg>
      </main>
    </div>
  );
}
