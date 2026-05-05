'use client';

import ExperimentSidebar from '@/components/ExperimentSidebar';
import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import FormulaBox from '@/components/pedagogy/FormulaBox';
import { BookOpen } from 'lucide-react';
import { useState } from 'react';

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
      {/* Sidebar sobre, redimensionnable et masquable */}
      <ExperimentSidebar title="Cercles & π" storageKey="circles" defaultWidth={340} minWidth={280} maxWidth={520}>
        <ExperimentSidebar.Section title="Le cercle">
          <CollapsibleSection title="Définition" icon={BookOpen} defaultOpen={true}>
            <p className="mb-2 text-xs">
              Le cercle est l'ensemble des points équidistants d'un centre. Le nombre <strong>π</strong> est le rapport constant entre la circonférence et le diamètre.
            </p>
            <FormulaBox variant="highlight" title="Circonférence">C = 2πr</FormulaBox>
            <div className="mt-2"><FormulaBox variant="highlight" title="Aire">A = πr²</FormulaBox></div>
          </CollapsibleSection>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Paramètres">
          <div className="space-y-4">
            <div>
              <label className="text-xs flex justify-between mb-1">
                Rayon r <span className="font-mono">{radius} px</span>
              </label>
              <input
                type="range" min="50" max="150" step="5" value={radius}
                onChange={(e) => setRadius(Number(e.target.value))}
                className="w-full accent-[var(--color-primary)]"
              />
            </div>
            <div>
              <label className="text-xs flex justify-between mb-1">
                Côtés du polygone <span className="font-mono">{sides}</span>
              </label>
              <input
                type="range" min="3" max="50" step="1" value={sides}
                onChange={(e) => setSides(Number(e.target.value))}
                className="w-full accent-[var(--color-primary)]"
              />
            </div>
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Approximation de π">
          <div className="space-y-1 text-xs font-mono">
            <div className="flex justify-between"><span className="opacity-70">Périmètre polygone</span><span style={{ fontWeight: 700 }}>{polygonPerimeter.toFixed(2)}</span></div>
            <div className="flex justify-between"><span className="opacity-70">π approximé</span><span style={{ fontWeight: 700 }}>{piApprox.toFixed(6)}</span></div>
            <div className="flex justify-between"><span className="opacity-70">π réel</span><span style={{ fontWeight: 700 }}>{Math.PI.toFixed(6)}</span></div>
            <div className="flex justify-between pt-1.5 mt-1 border-t border-dashed border-[rgba(30,58,95,0.25)]">
              <span className="opacity-70">Erreur</span>
              <span className="text-red-700" style={{ fontWeight: 700 }}>{Math.abs(piApprox - Math.PI).toFixed(6)}</span>
            </div>
          </div>
          <p className="text-[11px] opacity-70 mt-2">
            Plus le polygone a de côtés, plus l'approximation est précise.
          </p>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Calculs" noDivider>
          <div className="space-y-1 text-xs font-mono">
            <div className="flex justify-between"><span className="opacity-70">Rayon</span><span>{radius} px</span></div>
            <div className="flex justify-between"><span className="opacity-70">Diamètre</span><span>{(2 * radius).toFixed(1)} px</span></div>
            <div className="flex justify-between pt-1.5 mt-1 border-t border-dashed border-[rgba(30,58,95,0.25)]">
              <span className="opacity-70">Circonférence</span><span style={{ fontWeight: 700 }}>{circumference.toFixed(2)} px</span>
            </div>
            <div className="flex justify-between"><span className="opacity-70">Aire</span><span style={{ fontWeight: 700 }}>{area.toFixed(2)} px²</span></div>
          </div>
        </ExperimentSidebar.Section>
      </ExperimentSidebar>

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
