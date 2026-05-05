'use client';

import ExperimentSidebar from '@/components/ExperimentSidebar';
import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import FormulaBox from '@/components/pedagogy/FormulaBox';
import { BookOpen } from 'lucide-react';
import { useState } from 'react';

export default function PythagoreanTheoremPage() {
  const [a, setA] = useState(3);
  const [b, setB] = useState(4);

  const c = Math.sqrt(a * a + b * b);
  const scale = 40; // pixels per unit

  return (
    <div className="flex h-full bg-white overflow-hidden" style={{ color: 'var(--color-foreground)' }}>
      {/* Sidebar sobre, redimensionnable et masquable */}
      <ExperimentSidebar title="Pythagore" storageKey="pythagorean" defaultWidth={340} minWidth={280} maxWidth={520}>
        <ExperimentSidebar.Section title="Le théorème">
          <CollapsibleSection title="Énoncé" icon={BookOpen} defaultOpen={true}>
            <p className="mb-2 text-xs">
              Dans un triangle rectangle, le carré de l'hypoténuse est égal à la somme des carrés des deux autres côtés.
            </p>
            <FormulaBox variant="highlight" title="Théorème de Pythagore">a² + b² = c²</FormulaBox>
          </CollapsibleSection>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Paramètres">
          <div className="space-y-4">
            <div>
              <label className="text-xs flex justify-between mb-1">Côté a <span className="font-mono">{a}</span></label>
              <input type="range" min="1" max="8" step="0.5" value={a}
                onChange={(e) => setA(Number(e.target.value))}
                className="w-full accent-[var(--color-primary)]" />
            </div>
            <div>
              <label className="text-xs flex justify-between mb-1">Côté b <span className="font-mono">{b}</span></label>
              <input type="range" min="1" max="8" step="0.5" value={b}
                onChange={(e) => setB(Number(e.target.value))}
                className="w-full accent-[var(--color-primary)]" />
            </div>
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Calculs" noDivider>
          <div className="space-y-1 text-xs font-mono">
            <div className="flex justify-between"><span className="opacity-70">a²</span><span>{(a * a).toFixed(2)}</span></div>
            <div className="flex justify-between"><span className="opacity-70">b²</span><span>{(b * b).toFixed(2)}</span></div>
            <div className="flex justify-between pt-1.5 mt-1 border-t border-dashed border-[rgba(30,58,95,0.25)]">
              <span className="opacity-70">a² + b²</span><span style={{ fontWeight: 700 }}>{(a * a + b * b).toFixed(2)}</span>
            </div>
            <div className="flex justify-between"><span className="opacity-70">c²</span><span style={{ fontWeight: 700 }}>{(c * c).toFixed(2)}</span></div>
            <div className="flex justify-between pt-1.5 mt-1 border-t border-dashed border-[rgba(30,58,95,0.25)]">
              <span className="opacity-70">c = √(a² + b²)</span><span style={{ fontWeight: 700 }}>{c.toFixed(2)}</span>
            </div>
          </div>
        </ExperimentSidebar.Section>
      </ExperimentSidebar>

      {/* Main Canvas */}
      <main className="flex-1 relative overflow-hidden flex items-center justify-center" style={{ backgroundColor: 'var(--color-background)' }}>
        <svg width="700" height="600" viewBox="0 0 700 600">
          {/* Grid background */}
          <defs>
            <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(0,0,0,0.05)" strokeWidth="0.5"/>
            </pattern>
          </defs>
          <rect width="700" height="600" fill="url(#grid)" />

          <g transform="translate(100, 400)">
            {/* Triangle */}
            <polygon
              points={`0,0 ${a * scale},0 ${a * scale},${-b * scale}`}
              fill="none"
              stroke="var(--color-foreground)"
              strokeWidth="2"
            />

            {/* Right angle marker */}
            <path
              d={`M ${a * scale - 15},0 L ${a * scale - 15},-15 L ${a * scale},-15`}
              fill="none"
              stroke="var(--color-foreground)"
              strokeWidth="1"
            />

            {/* Square on side a (horizontal) */}
            <rect
              x="0"
              y="20"
              width={a * scale}
              height={a * scale}
              fill="rgba(37, 99, 235, 0.2)"
              stroke="var(--color-secondary)"
              strokeWidth="2"
            />
            <text
              x={a * scale / 2}
              y={20 + a * scale / 2}
              textAnchor="middle"
              dominantBaseline="middle"
              style={{ fill: 'var(--color-secondary)', fontSize: '16px', fontWeight: 'bold', fontFamily: 'var(--font-fira-code)' }}
            >
              a² = {(a * a).toFixed(1)}
            </text>

            {/* Square on side b (vertical) */}
            <rect
              x={a * scale + 20}
              y={-b * scale}
              width={b * scale}
              height={b * scale}
              fill="rgba(168, 85, 247, 0.2)"
              stroke="var(--color-secondary)"
              strokeWidth="2"
            />
            <text
              x={a * scale + 20 + b * scale / 2}
              y={-b * scale + b * scale / 2}
              textAnchor="middle"
              dominantBaseline="middle"
              style={{ fill: 'var(--color-secondary)', fontSize: '16px', fontWeight: 'bold', fontFamily: 'var(--font-fira-code)' }}
            >
              b² = {(b * b).toFixed(1)}
            </text>

            {/* Square on hypotenuse c */}
            {(() => {
              const angle = Math.atan2(-b, a);
              const cx = a * scale / 2;
              const cy = -b * scale / 2;
              const offset = c * scale / 2;

              return (
                <g transform={`translate(${cx}, ${cy}) rotate(${angle * 180 / Math.PI})`}>
                  <rect
                    x={-offset}
                    y={20}
                    width={c * scale}
                    height={c * scale}
                    fill="rgba(5, 150, 105, 0.2)"
                    stroke="var(--color-accent)"
                    strokeWidth="3"
                  />
                  <text
                    x="0"
                    y={20 + c * scale / 2}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    style={{ fill: 'var(--color-accent)', fontSize: '18px', fontWeight: 'bold', fontFamily: 'var(--font-fira-code)' }}
                  >
                    c² = {(c * c).toFixed(1)}
                  </text>
                </g>
              );
            })()}

            {/* Labels on triangle sides */}
            <text x={a * scale / 2} y="15" textAnchor="middle" style={{ fill: 'var(--color-foreground)', fontSize: '14px', fontWeight: 'bold' }}>a = {a}</text>
            <text x={a * scale + 15} y={-b * scale / 2} textAnchor="start" style={{ fill: 'var(--color-foreground)', fontSize: '14px', fontWeight: 'bold' }}>b = {b}</text>
            <text x={a * scale / 2 - 20} y={-b * scale / 2 - 15} textAnchor="middle" style={{ fill: 'var(--color-accent)', fontSize: '14px', fontWeight: 'bold' }}>c = {c.toFixed(2)}</text>
          </g>
        </svg>

        {/* Info panel */}
        <div className="absolute top-6 right-6 bg-white rounded-lg p-4" style={{ border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-md)' }}>
          <div className="text-xs space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4" style={{ backgroundColor: 'rgba(37, 99, 235, 0.3)', border: '2px solid var(--color-secondary)' }}></div>
              <span>Carré du côté a</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4" style={{ backgroundColor: 'rgba(168, 85, 247, 0.3)', border: '2px solid var(--color-secondary)' }}></div>
              <span>Carré du côté b</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4" style={{ backgroundColor: 'rgba(5, 150, 105, 0.3)', border: '3px solid var(--color-accent)' }}></div>
              <span>Carré de l'hypoténuse c</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
