'use client';

import { useState } from 'react';
import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import FormulaBox from '@/components/pedagogy/FormulaBox';
import { BookOpen, Square, Play } from 'lucide-react';

export default function PythagoreanTheoremPage() {
  const [a, setA] = useState(3);
  const [b, setB] = useState(4);

  const c = Math.sqrt(a * a + b * b);
  const scale = 40; // pixels per unit

  return (
    <div className="flex h-full bg-white overflow-hidden" style={{ color: 'var(--color-foreground)' }}>
      {/* Sidebar */}
      <aside className="w-80 flex flex-col z-20" style={{ borderRight: '1px solid var(--color-border)', backgroundColor: 'var(--color-muted)' }}>
        <div className="px-6 py-8" style={{ borderBottom: '1px solid var(--color-border)' }}>
          <h1 className="text-xl font-light tracking-tight uppercase italic mb-1" style={{ fontFamily: 'var(--font-fira-sans)' }}>Pythagore</h1>
          <p className="text-[10px] uppercase tracking-widest font-bold" style={{ color: 'var(--color-primary)', opacity: 0.6 }}>Géométrie · Module P</p>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          <CollapsibleSection title="Le Théorème" icon={BookOpen} defaultOpen={true}>
            <p className="mb-3">
              Dans un triangle rectangle, le carré de l'hypoténuse est égal à la somme des carrés des deux autres côtés.
            </p>
            <FormulaBox variant="highlight" title="Théorème de Pythagore">
              a² + b² = c²
            </FormulaBox>
          </CollapsibleSection>

          <section className="space-y-4">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: 'var(--color-primary)' }}>Paramètres</h3>
            <div className="space-y-6">
              <div>
                <label className="text-xs font-medium flex justify-between" style={{ color: 'var(--color-foreground)' }}>
                  Côté a <span style={{ color: 'var(--color-accent)' }}>{a}</span>
                </label>
                <input
                  type="range"
                  min="1"
                  max="8"
                  step="0.5"
                  value={a}
                  onChange={(e) => setA(Number(e.target.value))}
                  className="w-full"
                  style={{ accentColor: 'var(--color-accent)' }}
                />
              </div>
              <div>
                <label className="text-xs font-medium flex justify-between" style={{ color: 'var(--color-foreground)' }}>
                  Côté b <span style={{ color: 'var(--color-accent)' }}>{b}</span>
                </label>
                <input
                  type="range"
                  min="1"
                  max="8"
                  step="0.5"
                  value={b}
                  onChange={(e) => setB(Number(e.target.value))}
                  className="w-full"
                  style={{ accentColor: 'var(--color-accent)' }}
                />
              </div>
            </div>
          </section>

          <CollapsibleSection title="Calculs" icon={Square} defaultOpen={true}>
            <div className="space-y-2 text-xs font-mono">
              <div className="flex justify-between">
                <span>a²</span>
                <span style={{ color: 'var(--color-secondary)' }}>{(a * a).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>b²</span>
                <span style={{ color: 'var(--color-secondary)' }}>{(b * b).toFixed(2)}</span>
              </div>
              <div className="flex justify-between pt-2" style={{ borderTop: '1px solid var(--color-border)' }}>
                <span>a² + b²</span>
                <span style={{ color: 'var(--color-accent)' }}>{(a * a + b * b).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>c²</span>
                <span style={{ color: 'var(--color-accent)' }}>{(c * c).toFixed(2)}</span>
              </div>
              <div className="flex justify-between pt-2" style={{ borderTop: '1px solid var(--color-border)' }}>
                <span>c = √(a² + b²)</span>
                <span style={{ color: 'var(--color-accent)', fontWeight: 'bold' }}>{c.toFixed(2)}</span>
              </div>
            </div>
          </CollapsibleSection>
        </div>
      </aside>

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
