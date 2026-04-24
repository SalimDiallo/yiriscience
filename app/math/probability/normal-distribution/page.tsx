'use client';

import { useState, useMemo } from 'react';
import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import FormulaBox from '@/components/pedagogy/FormulaBox';
import { BookOpen, TrendingUp, Sigma, Lightbulb, Calculator, Target } from 'lucide-react';

export default function NormalDistributionPage() {
  const [mean, setMean] = useState(0);
  const [stdDev, setStdDev] = useState(1);
  const [showAreas, setShowAreas] = useState(true);
  const [highlightedZone, setHighlightedZone] = useState<1 | 2 | 3 | null>(null);
  const [selectedExample, setSelectedExample] = useState<'standard' | 'qi' | 'height' | 'grades'>('standard');

  // Presets for common examples
  const examples = {
    standard: { mean: 0, stdDev: 1, name: 'Loi Normale Standard', unit: '' },
    qi: { mean: 100, stdDev: 15, name: 'QI (Intelligence)', unit: ' pts' },
    height: { mean: 170, stdDev: 10, name: 'Taille (adultes)', unit: ' cm' },
    grades: { mean: 12, stdDev: 3, name: 'Notes d\'examen', unit: '/20' }
  };

  const applyExample = (example: 'standard' | 'qi' | 'height' | 'grades') => {
    setSelectedExample(example);
    setMean(examples[example].mean);
    setStdDev(examples[example].stdDev);
  };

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
  const svgWidth = 700;
  const svgHeight = 450;
  const padding = 60;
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

  // Get contextual message based on parameters
  const getContextualMessage = () => {
    if (selectedExample === 'qi') {
      return {
        title: "📊 Comprendre le QI",
        content: `Avec μ = ${mean} et σ = ${stdDev}, environ 68% de la population a un QI entre ${(mean - stdDev).toFixed(0)} et ${(mean + stdDev).toFixed(0)}. Un QI > ${(mean + 2 * stdDev).toFixed(0)} est considéré comme très élevé (top 2.5%).`
      };
    } else if (selectedExample === 'height') {
      return {
        title: "📏 Distribution des Tailles",
        content: `La plupart des adultes mesurent entre ${(mean - stdDev).toFixed(0)}cm et ${(mean + stdDev).toFixed(0)}cm (68%). Les tailles > ${(mean + 2 * stdDev).toFixed(0)}cm sont rares (2.5%).`
      };
    } else if (selectedExample === 'grades') {
      return {
        title: "🎓 Notes d'Examen",
        content: `Avec une moyenne de ${mean}/20, environ 68% des étudiants ont entre ${(mean - stdDev).toFixed(1)} et ${(mean + stdDev).toFixed(1)}. Une note > ${(mean + 2 * stdDev).toFixed(1)} est excellente !`
      };
    } else {
      if (stdDev < 0.8) {
        return {
          title: "🎯 Distribution Concentrée",
          content: "Avec un écart-type faible, les valeurs sont très proches de la moyenne. La courbe est haute et étroite."
        };
      } else if (stdDev > 2) {
        return {
          title: "🌊 Distribution Dispersée",
          content: "Avec un écart-type élevé, les valeurs sont très dispersées. La courbe est basse et large."
        };
      } else {
        return {
          title: "📐 Loi Normale Standard",
          content: "La loi normale standard (μ=0, σ=1) est la référence. Déplacez les curseurs pour explorer les effets de μ et σ !"
        };
      }
    }
  };

  const message = getContextualMessage();

  return (
    <div className="flex h-screen bg-white overflow-hidden" style={{ color: 'var(--color-foreground)' }}>
      {/* Sidebar */}
      <aside className="w-80 flex flex-col z-20" style={{ borderRight: '1px solid var(--color-border)', backgroundColor: 'var(--color-muted)' }}>
        <div className="px-6 py-8" style={{ borderBottom: '1px solid var(--color-border)' }}>
          <h1 className="text-xl font-light tracking-tight uppercase italic mb-1" style={{ fontFamily: 'var(--font-fira-sans)' }}>Distribution Normale</h1>
          <p className="text-[10px] uppercase tracking-widest font-bold" style={{ color: 'var(--color-primary)', opacity: 0.6 }}>Probabilités · Module N</p>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <CollapsibleSection title="Qu'est-ce que c'est ?" icon={BookOpen} defaultOpen={true}>
            <p className="mb-3 text-sm leading-relaxed">
              La <strong>distribution normale</strong> (ou loi de Gauss) est la distribution la plus importante en statistiques. Sa forme en <strong>cloche</strong> apparaît naturellement dans de nombreux phénomènes.
            </p>
            <FormulaBox variant="highlight" title="Fonction de densité">
              f(x) = (1 / σ√(2π)) · e^(-(x-μ)²/(2σ²))
            </FormulaBox>
            <p className="text-xs mt-3 leading-relaxed" style={{ opacity: 0.8 }}>
              <strong>μ</strong> = moyenne (centre de la courbe)<br />
              <strong>σ</strong> = écart-type (dispersion)
            </p>
          </CollapsibleSection>

          <section className="space-y-3">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: 'var(--color-primary)' }}>Exemples Concrets</h3>
            <div className="grid grid-cols-2 gap-2">
              {[
                { key: 'standard' as const, name: 'Standard', icon: '📐' },
                { key: 'qi' as const, name: 'QI', icon: '🧠' },
                { key: 'height' as const, name: 'Taille', icon: '📏' },
                { key: 'grades' as const, name: 'Notes', icon: '🎓' }
              ].map(({ key, name, icon }) => (
                <button
                  key={key}
                  onClick={() => applyExample(key)}
                  className="px-3 py-2 text-xs font-medium rounded transition-all hover:bg-gray-100"
                  style={{
                    border: '1px solid var(--color-border)',
                    backgroundColor: selectedExample === key ? 'var(--color-primary)' : 'transparent',
                    color: selectedExample === key ? 'white' : 'inherit'
                  }}
                >
                  {icon} {name}
                </button>
              ))}
            </div>
            <div className="text-xs p-2 bg-gray-50 rounded">
              <div className="font-bold mb-1">{examples[selectedExample].name}</div>
              <div className="text-[10px]" style={{ opacity: 0.7 }}>
                μ = {examples[selectedExample].mean}{examples[selectedExample].unit}<br />
                σ = {examples[selectedExample].stdDev}{examples[selectedExample].unit}
              </div>
            </div>
          </section>

          <section className="space-y-3">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: 'var(--color-primary)' }}>Paramètres</h3>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-medium flex justify-between mb-2">
                  Moyenne μ <span style={{ color: 'var(--color-accent)', fontFamily: 'monospace' }}>{mean.toFixed(1)}</span>
                </label>
                <input
                  type="range"
                  min={selectedExample === 'standard' ? '-5' : (examples[selectedExample].mean - 30)}
                  max={selectedExample === 'standard' ? '5' : (examples[selectedExample].mean + 30)}
                  step={selectedExample === 'standard' ? '0.5' : '1'}
                  value={mean}
                  onChange={(e) => setMean(Number(e.target.value))}
                  className="w-full"
                />
              </div>
              <div>
                <label className="text-xs font-medium flex justify-between mb-2">
                  Écart-type σ <span style={{ color: 'var(--color-accent)', fontFamily: 'monospace' }}>{stdDev.toFixed(1)}</span>
                </label>
                <input
                  type="range"
                  min="0.5"
                  max={selectedExample === 'standard' ? '3' : (examples[selectedExample].stdDev * 2)}
                  step="0.1"
                  value={stdDev}
                  onChange={(e) => setStdDev(Number(e.target.value))}
                  className="w-full"
                />
              </div>
            </div>
          </section>

          <section className="space-y-3">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: 'var(--color-primary)' }}>Affichage</h3>
            <label className="flex items-center space-x-2 cursor-pointer">
              <input type="checkbox" checked={showAreas} onChange={(e) => setShowAreas(e.target.checked)} className="rounded" />
              <span className="text-xs">Zones de probabilité</span>
            </label>
          </section>

          <CollapsibleSection title="Règle 68-95-99.7" icon={Sigma} defaultOpen={true}>
            <p className="mb-3 text-sm leading-relaxed">
              Cette règle permet de retenir facilement les <strong>pourcentages clés</strong> de la loi normale.
            </p>
            <div className="space-y-2 text-xs">
              <button
                onMouseEnter={() => setHighlightedZone(1)}
                onMouseLeave={() => setHighlightedZone(null)}
                className="w-full text-left p-2 rounded transition-all hover:bg-blue-50"
                style={{ border: highlightedZone === 1 ? '2px solid rgb(37, 99, 235)' : '1px solid var(--color-border)' }}
              >
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded" style={{ backgroundColor: 'rgba(37, 99, 235, 0.3)' }}></div>
                    <span className="font-bold">μ ± 1σ</span>
                  </div>
                  <span className="font-mono font-bold" style={{ color: 'var(--color-accent)' }}>{(area1Sigma * 100).toFixed(1)}%</span>
                </div>
                <div className="text-[10px] mt-1 ml-5" style={{ opacity: 0.7 }}>
                  Entre {(mean - stdDev).toFixed(1)} et {(mean + stdDev).toFixed(1)}
                </div>
              </button>

              <button
                onMouseEnter={() => setHighlightedZone(2)}
                onMouseLeave={() => setHighlightedZone(null)}
                className="w-full text-left p-2 rounded transition-all hover:bg-purple-50"
                style={{ border: highlightedZone === 2 ? '2px solid rgb(168, 85, 247)' : '1px solid var(--color-border)' }}
              >
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded" style={{ backgroundColor: 'rgba(168, 85, 247, 0.3)' }}></div>
                    <span className="font-bold">μ ± 2σ</span>
                  </div>
                  <span className="font-mono font-bold" style={{ color: 'var(--color-accent)' }}>{(area2Sigma * 100).toFixed(1)}%</span>
                </div>
                <div className="text-[10px] mt-1 ml-5" style={{ opacity: 0.7 }}>
                  Entre {(mean - 2 * stdDev).toFixed(1)} et {(mean + 2 * stdDev).toFixed(1)}
                </div>
              </button>

              <button
                onMouseEnter={() => setHighlightedZone(3)}
                onMouseLeave={() => setHighlightedZone(null)}
                className="w-full text-left p-2 rounded transition-all hover:bg-green-50"
                style={{ border: highlightedZone === 3 ? '2px solid rgb(5, 150, 105)' : '1px solid var(--color-border)' }}
              >
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded" style={{ backgroundColor: 'rgba(5, 150, 105, 0.3)' }}></div>
                    <span className="font-bold">μ ± 3σ</span>
                  </div>
                  <span className="font-mono font-bold" style={{ color: 'var(--color-accent)' }}>{(area3Sigma * 100).toFixed(1)}%</span>
                </div>
                <div className="text-[10px] mt-1 ml-5" style={{ opacity: 0.7 }}>
                  Entre {(mean - 3 * stdDev).toFixed(1)} et {(mean + 3 * stdDev).toFixed(1)}
                </div>
              </button>
            </div>
          </CollapsibleSection>

          <CollapsibleSection title="Propriétés" icon={Calculator} defaultOpen={false}>
            <div className="space-y-2 text-xs font-mono">
              <div className="flex justify-between">
                <span>Moyenne μ</span>
                <span style={{ color: 'var(--color-accent)', fontWeight: 'bold' }}>{mean.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Écart-type σ</span>
                <span style={{ color: 'var(--color-secondary)', fontWeight: 'bold' }}>{stdDev.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Variance σ²</span>
                <span style={{ color: 'var(--color-secondary)', fontWeight: 'bold' }}>{(stdDev ** 2).toFixed(2)}</span>
              </div>
              <div className="flex justify-between pt-2 mt-2" style={{ borderTop: '1px solid var(--color-border)' }}>
                <span>Hauteur pic</span>
                <span style={{ color: 'var(--color-accent)', fontWeight: 'bold' }}>{normalPDF(mean, mean, stdDev).toFixed(3)}</span>
              </div>
            </div>
          </CollapsibleSection>

          <CollapsibleSection title="Cas d'usage" icon={Target} defaultOpen={false}>
            <div className="space-y-3 text-xs">
              <div className="p-2 bg-gray-50 rounded">
                <div className="font-bold mb-1">🧠 Psychométrie</div>
                <div className="text-[10px]" style={{ opacity: 0.7 }}>
                  QI, tests de personnalité, aptitudes cognitives
                </div>
              </div>
              <div className="p-2 bg-gray-50 rounded">
                <div className="font-bold mb-1">📏 Biométrie</div>
                <div className="text-[10px]" style={{ opacity: 0.7 }}>
                  Taille, poids, tour de tête des populations
                </div>
              </div>
              <div className="p-2 bg-gray-50 rounded">
                <div className="font-bold mb-1">📊 Statistiques</div>
                <div className="text-[10px]" style={{ opacity: 0.7 }}>
                  Erreurs de mesure, moyennes d'échantillons
                </div>
              </div>
              <div className="p-2 bg-gray-50 rounded">
                <div className="font-bold mb-1">💰 Finance</div>
                <div className="text-[10px]" style={{ opacity: 0.7 }}>
                  Rendements d'actifs, modèles de risque
                </div>
              </div>
            </div>
          </CollapsibleSection>
        </div>
      </aside>

      {/* Main Canvas */}
      <main className="flex-1 relative overflow-hidden p-8" style={{ backgroundColor: 'var(--color-background)' }}>
        <div className="h-full flex flex-col justify-center items-center">
          <svg width={svgWidth} height={svgHeight} viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="drop-shadow-lg">
            {/* Background */}
            <defs>
              <pattern id="grid-normal" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(0,0,0,0.03)" strokeWidth="0.5"/>
              </pattern>
              <linearGradient id="curve-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" style={{ stopColor: 'var(--color-accent)', stopOpacity: 0.8 }} />
                <stop offset="100%" style={{ stopColor: 'var(--color-accent)', stopOpacity: 0.3 }} />
              </linearGradient>
            </defs>
            <rect width={svgWidth} height={svgHeight} fill="white" rx="8" />
            <rect width={svgWidth} height={svgHeight} fill="url(#grid-normal)" rx="8" />

            {/* Axes */}
            <line x1={padding} y1={svgHeight - padding} x2={svgWidth - padding} y2={svgHeight - padding} stroke="var(--color-foreground)" strokeWidth="2" opacity="0.3" />
            <line x1={scaleX(mean)} y1={padding} x2={scaleX(mean)} y2={svgHeight - padding} stroke="var(--color-destructive)" strokeWidth="2" strokeDasharray="5,5" opacity="0.5" />

            {/* Shaded areas for sigma ranges */}
            {showAreas && (
              <>
                {/* ±3σ */}
                <path
                  d={`M ${scaleX(mean - 3 * stdDev)} ${svgHeight - padding} ${points.filter(p => p.x >= mean - 3 * stdDev && p.x <= mean + 3 * stdDev).map(p => `L ${scaleX(p.x)} ${scaleY(p.y)}`).join(' ')} L ${scaleX(mean + 3 * stdDev)} ${svgHeight - padding} Z`}
                  fill="rgba(5, 150, 105, 0.1)"
                  className="transition-all duration-300"
                  style={{ opacity: highlightedZone === 3 ? 1 : 0.3 }}
                />
                {/* ±2σ */}
                <path
                  d={`M ${scaleX(mean - 2 * stdDev)} ${svgHeight - padding} ${points.filter(p => p.x >= mean - 2 * stdDev && p.x <= mean + 2 * stdDev).map(p => `L ${scaleX(p.x)} ${scaleY(p.y)}`).join(' ')} L ${scaleX(mean + 2 * stdDev)} ${svgHeight - padding} Z`}
                  fill="rgba(168, 85, 247, 0.15)"
                  className="transition-all duration-300"
                  style={{ opacity: highlightedZone === 2 ? 1 : 0.5 }}
                />
                {/* ±1σ */}
                <path
                  d={`M ${scaleX(mean - stdDev)} ${svgHeight - padding} ${points.filter(p => p.x >= mean - stdDev && p.x <= mean + stdDev).map(p => `L ${scaleX(p.x)} ${scaleY(p.y)}`).join(' ')} L ${scaleX(mean + stdDev)} ${svgHeight - padding} Z`}
                  fill="rgba(37, 99, 235, 0.2)"
                  className="transition-all duration-300"
                  style={{ opacity: highlightedZone === 1 ? 1 : 0.7 }}
                />
              </>
            )}

            {/* Bell curve */}
            <path
              d={curvePath}
              fill="none"
              stroke="url(#curve-gradient)"
              strokeWidth="3"
              className="transition-all duration-500"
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
                  y={svgHeight - padding + 28}
                  textAnchor="middle"
                  style={{
                    fill: k === 0 ? 'var(--color-destructive)' : 'var(--color-foreground)',
                    fontSize: k === 0 ? '13px' : '11px',
                    fontFamily: 'var(--font-fira-code)',
                    fontWeight: k === 0 ? 'bold' : 'normal'
                  }}
                >
                  {k === 0 ? 'μ' : `μ${k > 0 ? '+' : ''}${k}σ`}
                </text>
                <text
                  x={scaleX(mean + k * stdDev)}
                  y={svgHeight - padding + 44}
                  textAnchor="middle"
                  style={{
                    fill: 'var(--color-foreground)',
                    fontSize: '9px',
                    opacity: 0.6
                  }}
                >
                  {(mean + k * stdDev).toFixed(1)}
                </text>
              </g>
            ))}

            {/* Peak marker */}
            <circle
              cx={scaleX(mean)}
              cy={scaleY(normalPDF(mean, mean, stdDev))}
              r="6"
              fill="var(--color-destructive)"
              className="transition-all duration-500"
            />
            <circle
              cx={scaleX(mean)}
              cy={scaleY(normalPDF(mean, mean, stdDev))}
              r="10"
              fill="var(--color-destructive)"
              opacity="0.2"
              className="animate-ping"
              style={{ animationDuration: '2s' }}
            />

            {/* Legend */}
            {showAreas && (
              <g transform={`translate(${svgWidth - 180}, 30)`}>
                <rect x="0" y="0" width="160" height="90" fill="white" stroke="var(--color-border)" strokeWidth="1" rx="4" opacity="0.95" />
                <text x="10" y="20" style={{ fontSize: '11px', fontWeight: 'bold', fill: 'var(--color-foreground)' }}>Zones de probabilité</text>

                {[
                  { color: 'rgba(37, 99, 235, 0.3)', label: 'μ ± 1σ: 68.3%', y: 35 },
                  { color: 'rgba(168, 85, 247, 0.3)', label: 'μ ± 2σ: 95.5%', y: 55 },
                  { color: 'rgba(5, 150, 105, 0.3)', label: 'μ ± 3σ: 99.7%', y: 75 }
                ].map(({ color, label, y }) => (
                  <g key={y}>
                    <rect x="10" y={y - 8} width="12" height="12" fill={color} rx="2" />
                    <text x="28" y={y + 2} style={{ fontSize: '10px', fill: 'var(--color-foreground)' }}>{label}</text>
                  </g>
                ))}
              </g>
            )}
          </svg>

          {/* Info panel contextuel */}
          <div className="mt-6 bg-white rounded-lg p-4 max-w-2xl shadow-lg" style={{ border: '1px solid var(--color-border)' }}>
            <h3 className="text-sm font-bold mb-2 flex items-center gap-2" style={{ color: 'var(--color-accent)', fontFamily: 'var(--font-fira-code)' }}>
              <Lightbulb size={16} />
              {message.title}
            </h3>
            <p className="text-xs leading-relaxed">
              {message.content}
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
