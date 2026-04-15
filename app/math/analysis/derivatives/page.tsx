'use client';

import React, { useRef, useEffect, useState, useMemo } from 'react';
import CollapsibleSection from '@/app/components/pedagogy/CollapsibleSection';
import FormulaBox from '@/app/components/pedagogy/FormulaBox';
import GuidedExample from '@/app/components/pedagogy/GuidedExample';

type FunctionDef = {
  name: string;
  f: (x: number) => number;
  df: (x: number) => number;
  formula: string;
  derivative: string;
};

const functions: FunctionDef[] = [
  {
    name: 'Quadratique',
    f: (x) => 0.5 * x * x - 2 * x + 1,
    df: (x) => x - 2,
    formula: 'f(x) = 0.5x² - 2x + 1',
    derivative: "f'(x) = x - 2",
  },
  {
    name: 'Cubique',
    f: (x) => 0.1 * x * x * x - 0.5 * x,
    df: (x) => 0.3 * x * x - 0.5,
    formula: 'f(x) = 0.1x³ - 0.5x',
    derivative: "f'(x) = 0.3x² - 0.5",
  },
  {
    name: 'Sinus',
    f: (x) => 2 * Math.sin(x),
    df: (x) => 2 * Math.cos(x),
    formula: 'f(x) = 2sin(x)',
    derivative: "f'(x) = 2cos(x)",
  },
  {
    name: 'Exponentielle',
    f: (x) => Math.exp(0.3 * x) - 2,
    df: (x) => 0.3 * Math.exp(0.3 * x),
    formula: 'f(x) = e^(0.3x) - 2',
    derivative: "f'(x) = 0.3e^(0.3x)",
  },
];

export default function DerivativesPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [selectedFunction, setSelectedFunction] = useState(0);
  const [x0, setX0] = useState(2);
  const [showTangent, setShowTangent] = useState(true);
  const [showSecant, setShowSecant] = useState(false);
  const [h, setH] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [hoveredPoint, setHoveredPoint] = useState(false);
  const animationRef = useRef<number | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const updateSize = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.clientWidth,
          height: containerRef.current.clientHeight,
        });
      }
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const func = functions[selectedFunction];
  const centerX = dimensions.width / 2;
  const centerY = dimensions.height / 2;
  const scale = 40;

  const toScreen = (x: number, y: number) => ({
    x: centerX + x * scale,
    y: centerY - y * scale,
  });

  const fromScreen = (sx: number, sy: number) => ({
    x: (sx - centerX) / scale,
    y: (centerY - sy) / scale,
  });

  // Generate curve points
  const curvePoints = useMemo(() => {
    const points = [];
    const xMin = -dimensions.width / (2 * scale) - 2;
    const xMax = dimensions.width / (2 * scale) + 2;
    for (let x = xMin; x <= xMax; x += 0.1) {
      const y = func.f(x);
      if (Math.abs(y) < 50) {
        points.push(toScreen(x, y));
      }
    }
    return points;
  }, [dimensions, scale, selectedFunction]);

  const y0 = func.f(x0);
  const dy0 = func.df(x0);
  const point = toScreen(x0, y0);

  // Tangent line
  const tangentStart = toScreen(x0 - 10, y0 + dy0 * -10);
  const tangentEnd = toScreen(x0 + 10, y0 + dy0 * 10);

  // Secant line (for h visualization)
  const x1 = x0 + h;
  const y1 = func.f(x1);
  const point1 = toScreen(x1, y1);
  const secantSlope = (y1 - y0) / h;

  // Animation h → 0
  const animateLimit = () => {
    if (isAnimating) {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      setIsAnimating(false);
      return;
    }

    setShowSecant(true);
    setIsAnimating(true);
    const startH = 3;
    const endH = 0.1;
    const duration = 3000;
    const startTime = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      const currentH = startH - (startH - endH) * eased;

      setH(currentH);

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      } else {
        setIsAnimating(false);
      }
    };

    animate();
  };

  useEffect(() => {
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, []);

  const handleMouseDown = (e: React.MouseEvent) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const { x } = fromScreen(e.clientX - rect.left, e.clientY - rect.top);
    setX0(Math.round(x * 10) / 10);
    setIsDragging(true);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const { x } = fromScreen(e.clientX - rect.left, e.clientY - rect.top);
    setX0(Math.round(x * 10) / 10);
  };

  return (
    <div className="flex h-full bg-[#fefefe] font-sans overflow-hidden select-none text-zinc-900">
      {/* Sidebar */}
      <aside className="w-80 border-r border-zinc-200 bg-white flex flex-col z-20 shadow-xl overflow-hidden">
        <div className="px-6 py-8 border-b border-zinc-100 bg-zinc-50/50">
          <h1 className="text-lg font-bold text-zinc-900 tracking-tight uppercase italic mb-2">
            Dérivées
          </h1>
          <p className="text-[10px] text-zinc-500 leading-relaxed">
            Visualisez la pente de la tangente
          </p>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
          {/* Section pédagogique */}
          <CollapsibleSection title="Qu'est-ce qu'une dérivée ?" icon="📐" defaultOpen={true}>
            <p className="mb-3">
              La <span className="font-bold">dérivée f'(x₀)</span> représente la{' '}
              <span className="font-bold">pente de la tangente</span> à la courbe au point x₀.
            </p>
            <FormulaBox variant="highlight" title="Définition">
              f'(x) = lim[h→0] (f(x+h) - f(x)) / h
            </FormulaBox>
            <p className="mt-3">
              C'est le <span className="font-bold">taux de variation instantané</span> de la fonction.
            </p>
          </CollapsibleSection>

          {/* Choix de fonction */}
          <section className="space-y-3">
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-zinc-500">
              Fonction
            </h3>
            <div className="space-y-2">
              {functions.map((f, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedFunction(idx)}
                  className={`w-full text-left px-3 py-2 rounded-lg border transition-all ${
                    selectedFunction === idx
                      ? 'bg-blue-50 border-blue-300 text-blue-900'
                      : 'bg-white border-zinc-200 text-zinc-600 hover:border-blue-200'
                  }`}
                >
                  <div className="font-mono text-[10px] font-bold">{f.formula}</div>
                </button>
              ))}
            </div>
          </section>

          {/* Valeurs */}
          <section className="space-y-3 p-4 bg-zinc-50 rounded-lg border border-zinc-200">
            <div>
              <label className="text-[9px] font-bold uppercase tracking-wider text-zinc-400 block mb-2">
                Position x₀
              </label>
              <input
                type="range"
                min="-5"
                max="5"
                step="0.1"
                value={x0}
                onChange={(e) => setX0(parseFloat(e.target.value))}
                className="w-full"
              />
              <div className="text-xs font-mono text-zinc-600 mt-1">x₀ = {x0.toFixed(2)}</div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-3 border-t border-zinc-200">
              <div>
                <div className="text-[9px] font-bold text-zinc-400 uppercase mb-1">f(x₀)</div>
                <div className="font-mono text-sm text-zinc-900">{y0.toFixed(3)}</div>
              </div>
              <div>
                <div className="text-[9px] font-bold text-zinc-400 uppercase mb-1">f'(x₀)</div>
                <div className="font-mono text-sm text-blue-600 font-bold">{dy0.toFixed(3)}</div>
              </div>
            </div>

            <FormulaBox variant="subtle" title="Équation de la tangente">
              y = {dy0.toFixed(2)}(x - {x0.toFixed(2)}) + {y0.toFixed(2)}
            </FormulaBox>
          </section>

          {/* Options */}
          <section className="space-y-2">
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-zinc-500 mb-3">
              Affichage
            </h3>
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showTangent}
                onChange={(e) => setShowTangent(e.target.checked)}
                className="w-4 h-4 rounded border-zinc-300"
              />
              <span className="text-xs text-zinc-600">Afficher la tangente</span>
            </label>
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showSecant}
                onChange={(e) => setShowSecant(e.target.checked)}
                className="w-4 h-4 rounded border-zinc-300"
              />
              <span className="text-xs text-zinc-600">Afficher la sécante (h = {h.toFixed(1)})</span>
            </label>
            {showSecant && (
              <div className="pl-6 space-y-2">
                <input
                  type="range"
                  min="0.1"
                  max="3"
                  step="0.1"
                  value={h}
                  onChange={(e) => setH(parseFloat(e.target.value))}
                  className="w-full"
                  disabled={isAnimating}
                />
                <div className="text-[10px] text-zinc-500">
                  Pente sécante: {secantSlope.toFixed(3)}
                </div>
                <button
                  onClick={animateLimit}
                  className={`w-full px-3 py-2 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all ${
                    isAnimating
                      ? 'bg-red-50 border-2 border-red-300 text-red-700'
                      : 'bg-blue-50 border-2 border-blue-300 text-blue-700 hover:bg-blue-100'
                  }`}
                >
                  {isAnimating ? '⏸ Arrêter' : '▶ Animer h → 0'}
                </button>
              </div>
            )}
          </section>

          {/* Exemples guidés */}
          <section className="space-y-2 pt-4 border-t border-zinc-100">
            <h4 className="text-[9px] font-bold uppercase tracking-wider text-zinc-400">
              Exemples guidés
            </h4>

            <GuidedExample
              title="Maximum local"
              description="Au sommet, la dérivée est nulle (pente = 0)"
              icon="⛰️"
              onActivate={() => {
                setSelectedFunction(0);
                setX0(2);
                setShowTangent(true);
              }}
            />

            <GuidedExample
              title="Point d'inflexion"
              description="La courbure change de sens"
              icon="〰️"
              onActivate={() => {
                setSelectedFunction(1);
                setX0(0);
                setShowTangent(true);
              }}
            />

            <GuidedExample
              title="Approximation linéaire"
              description="Comparer sécante et tangente quand h→0"
              icon="📊"
              onActivate={() => {
                setSelectedFunction(2);
                setX0(1);
                setShowSecant(true);
                setShowTangent(true);
                setH(1.5);
              }}
            />
          </section>
        </div>
      </aside>

      {/* Main Canvas */}
      <main
        ref={containerRef}
        className="flex-1 relative overflow-hidden bg-[#fefefe] cursor-crosshair"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={() => setIsDragging(false)}
        onMouseLeave={() => setIsDragging(false)}
      >
        <svg width="100%" height="100%">
          <defs>
            <filter id="paperTexture">
              <feTurbulence type="fractalNoise" baseFrequency="1.2" numOctaves="3" result="noise" />
              <feColorMatrix in="noise" type="saturate" values="0" />
              <feComponentTransfer>
                <feFuncA type="discrete" tableValues="0 0 0 0 0 0.005" />
              </feComponentTransfer>
              <feBlend in="SourceGraphic" in2="noise" mode="multiply" />
            </filter>
            <marker id="arr-axis" markerWidth="6" markerHeight="6" refX="6" refY="3" orient="auto">
              <polygon points="0 0, 6 3, 0 6" fill="#9ca3af" />
            </marker>
          </defs>

          <rect x="0" y="0" width="100%" height="100%" fill="#fefefe" filter="url(#paperTexture)" />

          {/* Grid */}
          <g opacity="0.15">
            {Array.from({ length: 40 }, (_, i) => i - 20).map((i) => (
              <React.Fragment key={`grid-${i}`}>
                <line
                  x1={centerX + i * scale}
                  y1="0"
                  x2={centerX + i * scale}
                  y2={dimensions.height}
                  stroke="#cbd5e1"
                  strokeWidth="0.5"
                />
                <line
                  x1="0"
                  y1={centerY + i * scale}
                  x2={dimensions.width}
                  y2={centerY + i * scale}
                  stroke="#cbd5e1"
                  strokeWidth="0.5"
                />
              </React.Fragment>
            ))}
          </g>

          {/* Axes */}
          <g>
            <line
              x1="0"
              y1={centerY}
              x2={dimensions.width}
              y2={centerY}
              stroke="#9ca3af"
              strokeWidth="2"
              markerEnd="url(#arr-axis)"
            />
            <line
              x1={centerX}
              y1={dimensions.height}
              x2={centerX}
              y2="0"
              stroke="#9ca3af"
              strokeWidth="2"
              markerEnd="url(#arr-axis)"
            />
            <text x={dimensions.width - 30} y={centerY - 10} className="text-xs fill-zinc-400 font-mono">
              x
            </text>
            <text x={centerX + 10} y={20} className="text-xs fill-zinc-400 font-mono">
              y
            </text>
          </g>

          {/* Function curve */}
          {curvePoints.length > 1 && (
            <path
              d={`M ${curvePoints.map((p) => `${p.x} ${p.y}`).join(' L ')}`}
              stroke="#3b82f6"
              strokeWidth="3"
              fill="none"
              strokeLinecap="round"
            />
          )}

          {/* Secant line */}
          {showSecant && (
            <>
              <line
                x1={point.x}
                y1={point.y}
                x2={point1.x}
                y2={point1.y}
                stroke="#f59e0b"
                strokeWidth="2"
                strokeDasharray="4 4"
              />

              {/* Annotations Δx et Δy */}
              {/* Δx horizontal */}
              <line
                x1={point.x}
                y1={point.y}
                x2={point1.x}
                y2={point.y}
                stroke="#6366f1"
                strokeWidth="2"
                strokeDasharray="2 2"
                opacity="0.5"
              />
              <text
                x={(point.x + point1.x) / 2}
                y={point.y + 20}
                className="text-xs fill-indigo-600 font-bold"
              >
                Δx = h
              </text>

              {/* Δy vertical */}
              <line
                x1={point1.x}
                y1={point.y}
                x2={point1.x}
                y2={point1.y}
                stroke="#ec4899"
                strokeWidth="2"
                strokeDasharray="2 2"
                opacity="0.5"
              />
              <text
                x={point1.x + 10}
                y={(point.y + point1.y) / 2}
                className="text-xs fill-pink-600 font-bold"
              >
                Δy
              </text>

              <circle cx={point1.x} cy={point1.y} r="5" fill="#f59e0b" stroke="white" strokeWidth="2" />
              <text x={point1.x + 10} y={point1.y - 10} className="text-xs fill-amber-600 font-bold">
                f(x₀+h)
              </text>
            </>
          )}

          {/* Tangent line */}
          {showTangent && (
            <line
              x1={tangentStart.x}
              y1={tangentStart.y}
              x2={tangentEnd.x}
              y2={tangentEnd.y}
              stroke="#10b981"
              strokeWidth="2"
              opacity="0.8"
            />
          )}

          {/* Point on curve */}
          <g
            onMouseEnter={() => setHoveredPoint(true)}
            onMouseLeave={() => setHoveredPoint(false)}
            style={{ cursor: 'grab' }}
          >
            <circle
              cx={point.x}
              cy={point.y}
              r={hoveredPoint || isDragging ? "10" : "7"}
              fill="#3b82f6"
              stroke="white"
              strokeWidth="3"
              className="transition-all duration-200"
              style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
            />
            {hoveredPoint && (
              <circle
                cx={point.x}
                cy={point.y}
                r="15"
                fill="none"
                stroke="#3b82f6"
                strokeWidth="1"
                opacity="0.3"
              />
            )}
          </g>
          <text x={point.x + 12} y={point.y - 12} className="text-sm fill-blue-600 font-bold">
            (x₀, f(x₀))
          </text>
        </svg>

        {/* Legend */}
        <div className="absolute top-6 right-6 bg-white/90 backdrop-blur-sm border border-zinc-200 rounded-lg p-4 shadow-lg">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <div className="w-6 h-0.5 bg-blue-500"></div>
              <span className="text-xs text-zinc-600">{func.formula}</span>
            </div>
            {showTangent && (
              <div className="flex items-center space-x-2">
                <div className="w-6 h-0.5 bg-green-500"></div>
                <span className="text-xs text-zinc-600">Tangente ({func.derivative})</span>
              </div>
            )}
            {showSecant && (
              <div className="flex items-center space-x-2">
                <div className="w-6 h-0.5 bg-amber-500 border-dashed"></div>
                <span className="text-xs text-zinc-600">Sécante</span>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
