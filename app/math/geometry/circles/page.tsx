'use client';

import { useState } from 'react';
import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import FormulaBox from '@/components/pedagogy/FormulaBox';
import { BookOpen, Circle, Calculator } from 'lucide-react';

export default function CirclesPage() {
  const [radius, setRadius] = useState(100);
  const [sides, setSides] = useState(6);

  const circumference = 2 * Math.PI * radius;
  const area = Math.PI * radius * radius;

  // Approximation de π par le périmètre d'un polygone régulier
  const polygonPerimeter = 2 * sides * radius * Math.sin(Math.PI / sides);
  const piApprox = polygonPerimeter / (2 * radius);

  // Points du polygone
  const polygonPoints = Array.from({ length: sides }, (_, i) => {
    const angle = (2 * Math.PI * i) / sides - Math.PI / 2;
    return {
      x: 300 + radius * Math.cos(angle),
      y: 300 + radius * Math.sin(angle),
    };
  });

  const polygonPath = polygonPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ') + ' Z';

  return (
    <div className="flex h-full bg-white overflow-hidden" style={{ color: 'var(--color-foreground)' }}>
      {/* Sidebar */}
      <aside className="w-80 flex flex-col z-20" style={{ borderRight: '1px solid var(--color-border)', backgroundColor: 'var(--color-muted)' }}>
        <div className="px-6 py-8" style={{ borderBottom: '1px solid var(--color-border)' }}>
          <h1 className="text-xl font-light tracking-tight uppercase italic mb-1" style={{ fontFamily: 'var(--font-fira-sans)' }}>Cercles & π</h1>
          <p className="text-[10px] uppercase tracking-widest font-bold" style={{ color: 'var(--color-primary)', opacity: 0.6 }}>Géométrie · Module C</p>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          <CollapsibleSection title="Le Cercle" icon={BookOpen} defaultOpen={true}>
            <p className="mb-3">
              Le cercle est l'ensemble des points équidistants d'un centre. Le nombre π (pi) est le rapport constant entre la circonférence et le diamètre.
            </p>
            <FormulaBox variant="highlight" title="Circonférence">
              C = 2πr
            </FormulaBox>
            <FormulaBox variant="highlight" title="Aire">
              A = πr²
            </FormulaBox>
          </CollapsibleSection>

          <section className="space-y-4">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: 'var(--color-primary)' }}>Paramètres</h3>
            <div className="space-y-6">
              <div>
                <label className="text-xs font-medium flex justify-between" style={{ color: 'var(--color-foreground)' }}>
                  Rayon r <span style={{ color: 'var(--color-accent)' }}>{radius} px</span>
                </label>
                <input
                  type="range"
                  min="50"
                  max="150"
                  step="5"
                  value={radius}
                  onChange={(e) => setRadius(Number(e.target.value))}
                  className="w-full"
                  style={{ accentColor: 'var(--color-accent)' }}
                />
              </div>
              <div>
                <label className="text-xs font-medium flex justify-between" style={{ color: 'var(--color-foreground)' }}>
                  Côtés du polygone <span style={{ color: 'var(--color-accent)' }}>{sides}</span>
                </label>
                <input
                  type="range"
                  min="3"
                  max="50"
                  step="1"
                  value={sides}
                  onChange={(e) => setSides(Number(e.target.value))}
                  className="w-full"
                  style={{ accentColor: 'var(--color-accent)' }}
                />
              </div>
            </div>
          </section>

          <CollapsibleSection title="Approximation de π" icon={Calculator} defaultOpen={true}>
            <div className="space-y-2 text-xs font-mono">
              <div className="flex justify-between">
                <span>Périmètre polygone</span>
                <span style={{ color: 'var(--color-secondary)' }}>{polygonPerimeter.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>π approximé</span>
                <span style={{ color: 'var(--color-accent)' }}>{piApprox.toFixed(6)}</span>
              </div>
              <div className="flex justify-between">
                <span>π réel</span>
                <span style={{ color: 'var(--color-accent)' }}>{Math.PI.toFixed(6)}</span>
              </div>
              <div className="flex justify-between pt-2" style={{ borderTop: '1px solid var(--color-border)' }}>
                <span>Erreur</span>
                <span style={{ color: 'var(--color-destructive)' }}>{Math.abs(piApprox - Math.PI).toFixed(6)}</span>
              </div>
            </div>
            <p className="text-[10px] mt-3" style={{ color: 'var(--color-foreground)', opacity: 0.7 }}>
              Plus le polygone a de côtés, plus l'approximation est précise.
            </p>
          </CollapsibleSection>

          <CollapsibleSection title="Calculs" icon={Circle} defaultOpen={false}>
            <div className="space-y-2 text-xs font-mono">
              <div className="flex justify-between">
                <span>Rayon</span>
                <span style={{ color: 'var(--color-secondary)' }}>{radius} px</span>
              </div>
              <div className="flex justify-between">
                <span>Diamètre</span>
                <span style={{ color: 'var(--color-secondary)' }}>{(2 * radius).toFixed(1)} px</span>
              </div>
              <div className="flex justify-between pt-2" style={{ borderTop: '1px solid var(--color-border)' }}>
                <span>Circonférence</span>
                <span style={{ color: 'var(--color-accent)' }}>{circumference.toFixed(2)} px</span>
              </div>
              <div className="flex justify-between">
                <span>Aire</span>
                <span style={{ color: 'var(--color-accent)' }}>{area.toFixed(2)} px²</span>
              </div>
            </div>
          </CollapsibleSection>
        </div>
      </aside>

      {/* Main Canvas */}
      <main className="flex-1 relative overflow-hidden flex items-center justify-center" style={{ backgroundColor: 'var(--color-background)' }}>
        <svg width="600" height="600" viewBox="0 0 600 600">
          {/* Grid background */}
          <defs>
            <pattern id="grid-circles" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(0,0,0,0.05)" strokeWidth="0.5"/>
            </pattern>
          </defs>
          <rect width="600" height="600" fill="url(#grid-circles)" />

          {/* Center point */}
          <circle cx="300" cy="300" r="3" fill="var(--color-foreground)" />
          <text x="300" y="320" textAnchor="middle" style={{ fill: 'var(--color-foreground)', fontSize: '12px', fontWeight: 'bold' }}>O</text>

          {/* Radius line */}
          <line
            x1="300"
            y1="300"
            x2={300 + radius}
            y2="300"
            stroke="var(--color-secondary)"
            strokeWidth="2"
            strokeDasharray="5,5"
          />
          <text
            x={300 + radius / 2}
            y="290"
            textAnchor="middle"
            style={{ fill: 'var(--color-secondary)', fontSize: '14px', fontWeight: 'bold', fontFamily: 'var(--font-fira-code)' }}
          >
            r = {radius}
          </text>

          {/* Inscribed polygon */}
          <path
            d={polygonPath}
            fill="rgba(37, 99, 235, 0.1)"
            stroke="var(--color-secondary)"
            strokeWidth="2"
          />

          {/* Circle */}
          <circle
            cx="300"
            cy="300"
            r={radius}
            fill="none"
            stroke="var(--color-accent)"
            strokeWidth="3"
          />

          {/* Polygon vertices */}
          {polygonPoints.map((point, i) => (
            <circle
              key={i}
              cx={point.x}
              cy={point.y}
              r="4"
              fill="var(--color-secondary)"
            />
          ))}
        </svg>

        {/* Info panel */}
        <div className="absolute top-6 right-6 bg-white rounded-lg p-4 max-w-xs" style={{ border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-md)' }}>
          <h3 className="text-sm font-bold mb-2" style={{ color: 'var(--color-accent)', fontFamily: 'var(--font-fira-code)' }}>Approximation de π</h3>
          <p className="text-xs mb-2" style={{ color: 'var(--color-foreground)', opacity: 0.8 }}>
            Un polygone régulier à {sides} côtés inscrit dans le cercle permet d'approximer π.
          </p>
          <div className="text-xs space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-4 h-0.5" style={{ backgroundColor: 'var(--color-accent)' }}></div>
              <span>Cercle (périmètre = 2πr)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-0.5" style={{ backgroundColor: 'var(--color-secondary)' }}></div>
              <span>Polygone inscrit</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
