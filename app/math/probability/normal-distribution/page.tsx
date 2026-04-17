'use client';

import { useState, useMemo } from 'react';
import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import FormulaBox from '@/components/pedagogy/FormulaBox';
import { BookOpen, TrendingUp, Sigma } from 'lucide-react';

export default function NormalDistributionPage() {
  const [mean, setMean] = useState(0);
  const [stdDev, setStdDev] = useState(1);
  const [showAreas, setShowAreas] = useState(true);

  // Normal distribution PDF
  const normalPDF = (x: number, mu: number, sigma: number) => {
    const coefficient = 1 / (sigma * Math.sqrt(2 * Math.PI));
    const exponent = -((x - mu) ** 2) / (2 * sigma ** 2);
    return coefficient * Math.exp(exponent);
  };

  // Generate curve points
  const points = useMemo(() => {
    const start = mean - 4 * stdDev;
    const end = mean + 4 * stdDev;
    const step = (end - start) / 200;
    const pts: { x: number; y: number }[] = [];

    for (let x = start; x <= end; x += step) {
      pts.push({ x, y: normalPDF(x, mean, stdDev) });
    }
    return pts;
  }, [mean, stdDev]);

  // SVG scaling
  const svgWidth = 600;
  const svgHeight = 400;
  const padding = 40;
  const maxY = normalPDF(mean, mean, stdDev);

  const scaleX = (x: number) => {
    const start = mean - 4 * stdDev;
    const end = mean + 4 * stdDev;
    return padding + ((x - start) / (end - start)) * (svgWidth - 2 * padding);
  };

  const scaleY = (y: number) => {
    return svgHeight - padding - (y / maxY) * (svgHeight - 2 * padding);
  };

  const curvePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${scaleX(p.x)} ${scaleY(p.y)}`).join(' ');

  // Area percentages (68-95-99.7 rule)
  const area1Sigma = 0.6827;
  const area2Sigma = 0.9545;
  const area3Sigma = 0.9973;

  return (
    <div className="flex h-full bg-white overflow-hidden" style={{ color: 'var(--color-foreground)' }}>
      {/* Sidebar */}
      <aside className="w-80 flex flex-col z-20" style={{ borderRight: '1px solid var(--color-border)', backgroundColor: 'var(--color-muted)' }}>
        <div className="px-6 py-8" style={{ borderBottom: '1px solid var(--color-border)' }}>
          <h1 className="text-xl font-light tracking-tight uppercase italic mb-1" style={{ fontFamily: 'var(--font-fira-sans)' }}>Distribution Normale</h1>
          <p className="text-[10px] uppercase tracking-widest font-bold" style={{ color: 'var(--color-primary)', opacity: 0.6 }}>Probabilités · Module N</p>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          <CollapsibleSection title="Loi Normale (Gaussienne)" icon={BookOpen} defaultOpen={true}>
            <p className="mb-3">
              La distribution normale est une distribution de probabilité continue, symétrique autour de sa moyenne μ. L'écart-type σ contrôle la dispersion.
            </p>
            <FormulaBox variant="highlight" title="Fonction de densité">
              f(x) = (1 / σ√(2π)) · e^(-(x-μ)²/(2σ²))
            </FormulaBox>
          </CollapsibleSection>

          <section className="space-y-4">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: 'var(--color-primary)' }}>Paramètres</h3>
            <div className="space-y-6">
              <div>
                <label className="text-xs font-medium flex justify-between" style={{ color: 'var(--color-foreground)' }}>
                  Moyenne μ <span style={{ color: 'var(--color-accent)' }}>{mean.toFixed(1)}</span>
                </label>
                <input
                  type="range"
                  min="-5"
                  max="5"
                  step="0.5"
                  value={mean}
                  onChange={(e) => setMean(Number(e.target.value))}
                  className="w-full"
                  style={{ accentColor: 'var(--color-accent)' }}
                />
              </div>
              <div>
                <label className="text-xs font-medium flex justify-between" style={{ color: 'var(--color-foreground)' }}>
                  Écart-type σ <span style={{ color: 'var(--color-accent)' }}>{stdDev.toFixed(1)}</span>
                </label>
                <input
                  type="range"
                  min="0.5"
                  max="3"
                  step="0.1"
                  value={stdDev}
                  onChange={(e) => setStdDev(Number(e.target.value))}
                  className="w-full"
                  style={{ accentColor: 'var(--color-accent)' }}
                />
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: 'var(--color-primary)' }}>Affichage</h3>
            <div className="space-y-2">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input type="checkbox" checked={showAreas} onChange={(e) => setShowAreas(e.target.checked)} className="rounded" />
                <span className="text-xs">Zones de probabilité</span>
              </label>
            </div>
          </section>

          <CollapsibleSection title="Règle 68-95-99.7" icon={Sigma} defaultOpen={true}>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded" style={{ backgroundColor: 'rgba(37, 99, 235, 0.3)' }}></div>
                  <span>μ ± 1σ</span>
                </div>
                <span className="font-mono" style={{ color: 'var(--color-accent)' }}>{(area1Sigma * 100).toFixed(1)}%</span>
              </div>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded" style={{ backgroundColor: 'rgba(168, 85, 247, 0.3)' }}></div>
                  <span>μ ± 2σ</span>
                </div>
                <span className="font-mono" style={{ color: 'var(--color-accent)' }}>{(area2Sigma * 100).toFixed(1)}%</span>
              </div>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded" style={{ backgroundColor: 'rgba(5, 150, 105, 0.3)' }}></div>
                  <span>μ ± 3σ</span>
                </div>
                <span className="font-mono" style={{ color: 'var(--color-accent)' }}>{(area3Sigma * 100).toFixed(1)}%</span>
              </div>
            </div>
            <p className="text-[10px] mt-3" style={{ color: 'var(--color-foreground)', opacity: 0.7 }}>
              Environ 68% des valeurs sont à ±1σ de la moyenne, 95% à ±2σ, et 99.7% à ±3σ.
            </p>
          </CollapsibleSection>

          <CollapsibleSection title="Valeurs Clés" icon={TrendingUp} defaultOpen={false}>
            <div className="space-y-2 text-xs font-mono">
              <div className="flex justify-between">
                <span>Moyenne μ</span>
                <span style={{ color: 'var(--color-accent)' }}>{mean.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Écart-type σ</span>
                <span style={{ color: 'var(--color-secondary)' }}>{stdDev.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Variance σ²</span>
                <span style={{ color: 'var(--color-secondary)' }}>{(stdDev ** 2).toFixed(2)}</span>
              </div>
              <div className="flex justify-between pt-2" style={{ borderTop: '1px solid var(--color-border)' }}>
                <span>Pic (μ)</span>
                <span style={{ color: 'var(--color-accent)' }}>{normalPDF(mean, mean, stdDev).toFixed(3)}</span>
              </div>
            </div>
          </CollapsibleSection>
        </div>
      </aside>

      {/* Main Canvas */}
      <main className="flex-1 relative overflow-hidden flex items-center justify-center" style={{ backgroundColor: 'var(--color-background)' }}>
        <svg width={svgWidth} height={svgHeight} viewBox={`0 0 ${svgWidth} ${svgHeight}`}>
          {/* Grid */}
          <defs>
            <pattern id="grid-normal" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(0,0,0,0.05)" strokeWidth="0.5"/>
            </pattern>
          </defs>
          <rect width={svgWidth} height={svgHeight} fill="url(#grid-normal)" />

          {/* Axes */}
          <line x1={padding} y1={svgHeight - padding} x2={svgWidth - padding} y2={svgHeight - padding} stroke="var(--color-foreground)" strokeWidth="2" opacity="0.3" />
          <line x1={scaleX(mean)} y1={padding} x2={scaleX(mean)} y2={svgHeight - padding} stroke="var(--color-foreground)" strokeWidth="1" strokeDasharray="5,5" opacity="0.3" />

          {/* Shaded areas for sigma ranges */}
          {showAreas && (
            <>
              {/* ±3σ */}
              <path
                d={`M ${scaleX(mean - 3 * stdDev)} ${svgHeight - padding} ${points.filter(p => p.x >= mean - 3 * stdDev && p.x <= mean + 3 * stdDev).map(p => `L ${scaleX(p.x)} ${scaleY(p.y)}`).join(' ')} L ${scaleX(mean + 3 * stdDev)} ${svgHeight - padding} Z`}
                fill="rgba(5, 150, 105, 0.1)"
              />
              {/* ±2σ */}
              <path
                d={`M ${scaleX(mean - 2 * stdDev)} ${svgHeight - padding} ${points.filter(p => p.x >= mean - 2 * stdDev && p.x <= mean + 2 * stdDev).map(p => `L ${scaleX(p.x)} ${scaleY(p.y)}`).join(' ')} L ${scaleX(mean + 2 * stdDev)} ${svgHeight - padding} Z`}
                fill="rgba(168, 85, 247, 0.15)"
              />
              {/* ±1σ */}
              <path
                d={`M ${scaleX(mean - stdDev)} ${svgHeight - padding} ${points.filter(p => p.x >= mean - stdDev && p.x <= mean + stdDev).map(p => `L ${scaleX(p.x)} ${scaleY(p.y)}`).join(' ')} L ${scaleX(mean + stdDev)} ${svgHeight - padding} Z`}
                fill="rgba(37, 99, 235, 0.2)"
              />
            </>
          )}

          {/* Bell curve */}
          <path
            d={curvePath}
            fill="none"
            stroke="var(--color-accent)"
            strokeWidth="3"
          />

          {/* Standard deviation markers */}
          {[-3, -2, -1, 0, 1, 2, 3].map(k => (
            <g key={k}>
              <line
                x1={scaleX(mean + k * stdDev)}
                y1={svgHeight - padding}
                x2={scaleX(mean + k * stdDev)}
                y2={svgHeight - padding + 10}
                stroke="var(--color-foreground)"
                strokeWidth="2"
                opacity="0.5"
              />
              <text
                x={scaleX(mean + k * stdDev)}
                y={svgHeight - padding + 25}
                textAnchor="middle"
                style={{ fill: 'var(--color-foreground)', fontSize: '11px', fontFamily: 'var(--font-fira-code)' }}
              >
                {k === 0 ? 'μ' : `μ${k > 0 ? '+' : ''}${k}σ`}
              </text>
            </g>
          ))}

          {/* Peak marker */}
          <circle cx={scaleX(mean)} cy={scaleY(normalPDF(mean, mean, stdDev))} r="5" fill="var(--color-destructive)" />
        </svg>
      </main>
    </div>
  );
}
