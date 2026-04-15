'use client';

import React, { useRef, useEffect, useState, useMemo } from 'react';
import CollapsibleSection from '@/app/components/pedagogy/CollapsibleSection';
import FormulaBox from '@/app/components/pedagogy/FormulaBox';
import GuidedExample from '@/app/components/pedagogy/GuidedExample';

type FunctionDef = {
  name: string;
  f: (x: number) => number;
  integral: (a: number, b: number) => number;
  formula: string;
  integralFormula: string;
};

const functions: FunctionDef[] = [
  {
    name: 'Linéaire',
    f: (x) => 2 * x + 1,
    integral: (a, b) => (b * b - a * a) + (b - a),
    formula: 'f(x) = 2x + 1',
    integralFormula: '∫f(x)dx = x² + x + C',
  },
  {
    name: 'Quadratique',
    f: (x) => x * x,
    integral: (a, b) => (b * b * b - a * a * a) / 3,
    formula: 'f(x) = x²',
    integralFormula: '∫f(x)dx = x³/3 + C',
  },
  {
    name: 'Cubique',
    f: (x) => 0.2 * x * x * x - x,
    integral: (a, b) => 0.05 * (b ** 4 - a ** 4) - 0.5 * (b * b - a * a),
    formula: 'f(x) = 0.2x³ - x',
    integralFormula: '∫f(x)dx = 0.05x⁴ - 0.5x² + C',
  },
  {
    name: 'Sinus',
    f: (x) => 2 * Math.sin(x) + 1,
    integral: (a, b) => -2 * (Math.cos(b) - Math.cos(a)) + (b - a),
    formula: 'f(x) = 2sin(x) + 1',
    integralFormula: '∫f(x)dx = -2cos(x) + x + C',
  },
];

type Method = 'left' | 'right' | 'midpoint' | 'trapezoid';

export default function IntegralsPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [selectedFunction, setSelectedFunction] = useState(1);
  const [a, setA] = useState(-2);
  const [b, setB] = useState(2);
  const [n, setN] = useState(8);
  const [method, setMethod] = useState<Method>('left');
  const [showArea, setShowArea] = useState(true);
  const [isAnimating, setIsAnimating] = useState(false);
  const [hoveredRect, setHoveredRect] = useState<number | null>(null);
  const [draggingBound, setDraggingBound] = useState<'a' | 'b' | null>(null);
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
  const scale = 50;

  const toScreen = (x: number, y: number) => ({
    x: centerX + x * scale,
    y: centerY - y * scale,
  });

  // Generate curve points
  const curvePoints = useMemo(() => {
    const points = [];
    const xMin = -dimensions.width / (2 * scale) - 2;
    const xMax = dimensions.width / (2 * scale) + 2;
    for (let x = xMin; x <= xMax; x += 0.05) {
      const y = func.f(x);
      if (Math.abs(y) < 50) {
        points.push(toScreen(x, y));
      }
    }
    return points;
  }, [dimensions, scale, selectedFunction]);

  // Calculate Riemann sum
  const { rectangles, riemannSum } = useMemo(() => {
    const dx = (b - a) / n;
    const rects = [];
    let sum = 0;

    for (let i = 0; i < n; i++) {
      const x_left = a + i * dx;
      const x_right = a + (i + 1) * dx;
      let height = 0;

      switch (method) {
        case 'left':
          height = func.f(x_left);
          break;
        case 'right':
          height = func.f(x_right);
          break;
        case 'midpoint':
          height = func.f((x_left + x_right) / 2);
          break;
        case 'trapezoid':
          height = (func.f(x_left) + func.f(x_right)) / 2;
          break;
      }

      sum += height * dx;
      rects.push({ x: x_left, width: dx, height });
    }

    return { rectangles: rects, riemannSum: sum };
  }, [a, b, n, method, selectedFunction]);

  const exactIntegral = func.integral(a, b);
  const error = Math.abs(riemannSum - exactIntegral);
  const errorPercent = exactIntegral !== 0 ? (error / Math.abs(exactIntegral)) * 100 : 0;

  // Animation de convergence
  const animateConvergence = () => {
    if (isAnimating) {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      setIsAnimating(false);
      return;
    }

    setIsAnimating(true);
    const startN = 2;
    const endN = 50;
    const duration = 4000;
    const startTime = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = progress * progress; // ease-in quadratic
      const currentN = Math.round(startN + (endN - startN) * eased);

      setN(currentN);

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

  // Drag & drop handlers
  const fromScreen = (sx: number, sy: number) => ({
    x: (sx - centerX) / scale,
    y: (centerY - sy) / scale,
  });

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!draggingBound) return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const { x } = fromScreen(e.clientX - rect.left, e.clientY - rect.top);
    const roundedX = Math.round(x * 2) / 2;

    if (draggingBound === 'a' && roundedX < b - 0.5) {
      setA(roundedX);
    } else if (draggingBound === 'b' && roundedX > a + 0.5) {
      setB(roundedX);
    }
  };

  return (
    <div className="flex h-full bg-[#fefefe] font-sans overflow-hidden select-none text-zinc-900">
      {/* Sidebar */}
      <aside className="w-80 border-r border-zinc-200 bg-white flex flex-col z-20 shadow-xl overflow-hidden">
        <div className="px-6 py-8 border-b border-zinc-100 bg-zinc-50/50">
          <h1 className="text-lg font-bold text-zinc-900 tracking-tight uppercase italic mb-2">
            Intégrales
          </h1>
          <p className="text-[10px] text-zinc-500 leading-relaxed">
            Sommes de Riemann et aire sous la courbe
          </p>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
          {/* Section pédagogique */}
          <CollapsibleSection title="Qu'est-ce qu'une intégrale ?" icon="📊" defaultOpen={true}>
            <p className="mb-3">
              L'<span className="font-bold">intégrale définie ∫ₐᵇ f(x)dx</span> représente l'
              <span className="font-bold">aire algébrique</span> entre la courbe et l'axe des x.
            </p>
            <FormulaBox variant="highlight" title="Somme de Riemann">
              ∫ₐᵇ f(x)dx = lim[n→∞] Σ f(xᵢ)·Δx
            </FormulaBox>
            <p className="mt-3">
              On approxime l'aire avec des <span className="font-bold">rectangles</span> dont la largeur
              tend vers 0.
            </p>
          </CollapsibleSection>

          {/* Choix de fonction */}
          <section className="space-y-3">
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-zinc-500">Fonction</h3>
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

          {/* Bornes d'intégration */}
          <section className="space-y-3 p-4 bg-zinc-50 rounded-lg border border-zinc-200">
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-zinc-500">
              Bornes d'intégration
            </h3>

            <div>
              <label className="text-[9px] font-bold uppercase tracking-wider text-zinc-400 block mb-2">
                Borne inférieure (a)
              </label>
              <input
                type="range"
                min="-5"
                max="0"
                step="0.5"
                value={a}
                onChange={(e) => setA(parseFloat(e.target.value))}
                className="w-full"
              />
              <div className="text-xs font-mono text-zinc-600 mt-1">a = {a.toFixed(1)}</div>
            </div>

            <div>
              <label className="text-[9px] font-bold uppercase tracking-wider text-zinc-400 block mb-2">
                Borne supérieure (b)
              </label>
              <input
                type="range"
                min="0"
                max="5"
                step="0.5"
                value={b}
                onChange={(e) => setB(parseFloat(e.target.value))}
                className="w-full"
              />
              <div className="text-xs font-mono text-zinc-600 mt-1">b = {b.toFixed(1)}</div>
            </div>
          </section>

          {/* Méthode */}
          <section className="space-y-3">
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-zinc-500">
              Méthode d'approximation
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'left', name: 'Gauche' },
                { id: 'right', name: 'Droite' },
                { id: 'midpoint', name: 'Milieu' },
                { id: 'trapezoid', name: 'Trapèzes' },
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => setMethod(m.id as Method)}
                  className={`px-3 py-2 text-xs rounded-lg border transition-all ${
                    method === m.id
                      ? 'bg-green-50 border-green-300 text-green-900 font-bold'
                      : 'bg-white border-zinc-200 text-zinc-600 hover:border-green-200'
                  }`}
                >
                  {m.name}
                </button>
              ))}
            </div>
          </section>

          {/* Nombre de rectangles */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-[11px] font-bold uppercase tracking-widest text-zinc-500">
                Subdivisions
              </h3>
              <span className="text-sm font-mono text-zinc-900 font-bold">n = {n}</span>
            </div>
            <input
              type="range"
              min="1"
              max="50"
              step="1"
              value={n}
              onChange={(e) => setN(parseInt(e.target.value))}
              className="w-full"
              disabled={isAnimating}
            />
            <button
              onClick={animateConvergence}
              className={`w-full px-3 py-2 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all ${
                isAnimating
                  ? 'bg-red-50 border-2 border-red-300 text-red-700'
                  : 'bg-green-50 border-2 border-green-300 text-green-700 hover:bg-green-100'
              }`}
            >
              {isAnimating ? '⏸ Arrêter' : '▶ Animer convergence'}
            </button>
            <p className="text-[9px] text-zinc-400 italic">
              Voir comment l'approximation s'améliore quand n augmente
            </p>
          </section>

          {/* Résultats */}
          <section className="space-y-3 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-blue-700">Résultats</h3>

            <div className="space-y-2">
              <div>
                <div className="text-[9px] font-bold text-blue-400 uppercase mb-1">
                  Somme de Riemann (approximation)
                </div>
                <div className="font-mono text-lg text-blue-900 font-bold">
                  {riemannSum.toFixed(4)}
                </div>
              </div>

              <div>
                <div className="text-[9px] font-bold text-blue-400 uppercase mb-1">Intégrale exacte</div>
                <div className="font-mono text-sm text-blue-700">{exactIntegral.toFixed(4)}</div>
              </div>

              <div>
                <div className="text-[9px] font-bold text-blue-400 uppercase mb-1">Erreur</div>
                <div className="font-mono text-sm text-red-600">
                  {error.toFixed(4)} ({errorPercent.toFixed(2)}%)
                </div>
              </div>
            </div>

            <FormulaBox variant="default">
              ∫_{a.toFixed(1)}^{b.toFixed(1)} f(x)dx ≈ {riemannSum.toFixed(3)}
            </FormulaBox>
          </section>

          {/* Exemples guidés */}
          <section className="space-y-2 pt-4 border-t border-zinc-100">
            <h4 className="text-[9px] font-bold uppercase tracking-wider text-zinc-400">
              Exemples guidés
            </h4>

            <GuidedExample
              title="Aire positive"
              description="Fonction toujours positive sur l'intervalle"
              icon="📈"
              onActivate={() => {
                setSelectedFunction(1);
                setA(0);
                setB(3);
                setN(10);
                setMethod('left');
              }}
            />

            <GuidedExample
              title="Convergence"
              description="Augmenter n pour réduire l'erreur"
              icon="🎯"
              onActivate={() => {
                setSelectedFunction(1);
                setA(-2);
                setB(2);
                setN(30);
                setMethod('midpoint');
              }}
            />

            <GuidedExample
              title="Aire négative"
              description="Intégrale négative sous l'axe des x"
              icon="📉"
              onActivate={() => {
                setSelectedFunction(2);
                setA(-2);
                setB(0);
                setN(12);
                setMethod('trapezoid');
              }}
            />

            <GuidedExample
              title="Oscillation"
              description="Aire algébrique avec zones + et -"
              icon="〰️"
              onActivate={() => {
                setSelectedFunction(3);
                setA(0);
                setB(Math.PI);
                setN(16);
                setMethod('midpoint');
              }}
            />
          </section>
        </div>
      </aside>

      {/* Main Canvas */}
      <main
        ref={containerRef}
        className="flex-1 relative overflow-hidden bg-[#fefefe]"
        onMouseMove={handleMouseMove}
        onMouseUp={() => setDraggingBound(null)}
        onMouseLeave={() => setDraggingBound(null)}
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

          {/* Rectangles */}
          {showArea &&
            rectangles.map((rect, i) => {
              const p1 = toScreen(rect.x, 0);
              const p2 = toScreen(rect.x + rect.width, rect.height);
              const width = p2.x - p1.x;
              const height = p1.y - p2.y;
              const isHovered = hoveredRect === i;

              return (
                <g key={i}>
                  <rect
                    x={p1.x}
                    y={Math.min(p1.y, p2.y)}
                    width={width}
                    height={Math.abs(height)}
                    fill={rect.height >= 0 ? '#3b82f6' : '#ef4444'}
                    opacity={isHovered ? 0.6 : 0.3}
                    stroke={rect.height >= 0 ? '#3b82f6' : '#ef4444'}
                    strokeWidth={isHovered ? "2" : "1"}
                    onMouseEnter={() => setHoveredRect(i)}
                    onMouseLeave={() => setHoveredRect(null)}
                    style={{ cursor: 'pointer' }}
                    className="transition-all duration-150"
                  />
                  {isHovered && (
                    <>
                      <text
                        x={p1.x + width / 2}
                        y={Math.min(p1.y, p2.y) - 5}
                        className="text-xs fill-blue-900 font-bold"
                        textAnchor="middle"
                      >
                        {(rect.height * rect.width).toFixed(3)}
                      </text>
                    </>
                  )}
                </g>
              );
            })}

          {/* Vertical lines at bounds with drag handles */}
          <g>
            <line
              x1={toScreen(a, 0).x}
              y1="0"
              x2={toScreen(a, 0).x}
              y2={dimensions.height}
              stroke="#10b981"
              strokeWidth="2"
              strokeDasharray="4 4"
            />
            {/* Drag handle for 'a' */}
            <g
              onMouseDown={() => setDraggingBound('a')}
              style={{ cursor: draggingBound === 'a' ? 'grabbing' : 'grab' }}
            >
              <circle
                cx={toScreen(a, 0).x}
                cy={centerY}
                r="8"
                fill="#10b981"
                stroke="white"
                strokeWidth="2"
                className="transition-all duration-150"
              />
              <circle
                cx={toScreen(a, 0).x}
                cy={centerY}
                r={draggingBound === 'a' ? "12" : "0"}
                fill="none"
                stroke="#10b981"
                strokeWidth="1"
                opacity="0.3"
                className="transition-all duration-150"
              />
            </g>
          </g>

          <g>
            <line
              x1={toScreen(b, 0).x}
              y1="0"
              x2={toScreen(b, 0).x}
              y2={dimensions.height}
              stroke="#10b981"
              strokeWidth="2"
              strokeDasharray="4 4"
            />
            {/* Drag handle for 'b' */}
            <g
              onMouseDown={() => setDraggingBound('b')}
              style={{ cursor: draggingBound === 'b' ? 'grabbing' : 'grab' }}
            >
              <circle
                cx={toScreen(b, 0).x}
                cy={centerY}
                r="8"
                fill="#10b981"
                stroke="white"
                strokeWidth="2"
                className="transition-all duration-150"
              />
              <circle
                cx={toScreen(b, 0).x}
                cy={centerY}
                r={draggingBound === 'b' ? "12" : "0"}
                fill="none"
                stroke="#10b981"
                strokeWidth="1"
                opacity="0.3"
                className="transition-all duration-150"
              />
            </g>
          </g>

          {/* Function curve */}
          {curvePoints.length > 1 && (
            <path
              d={`M ${curvePoints.map((p) => `${p.x} ${p.y}`).join(' L ')}`}
              stroke="#18181b"
              strokeWidth="3"
              fill="none"
              strokeLinecap="round"
            />
          )}

          {/* Labels for bounds */}
          <g>
            <text
              x={toScreen(a, 0).x}
              y={centerY + 25}
              className="text-sm fill-green-600 font-bold"
              textAnchor="middle"
            >
              a = {a.toFixed(1)}
            </text>
            <text
              x={toScreen(b, 0).x}
              y={centerY + 25}
              className="text-sm fill-green-600 font-bold"
              textAnchor="middle"
            >
              b = {b.toFixed(1)}
            </text>
          </g>
        </svg>

        {/* Legend */}
        <div className="absolute top-6 right-6 bg-white/90 backdrop-blur-sm border border-zinc-200 rounded-lg p-4 shadow-lg">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <div className="w-6 h-0.5 bg-zinc-900"></div>
              <span className="text-xs text-zinc-600">{func.formula}</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-blue-500 opacity-30 border border-blue-500"></div>
              <span className="text-xs text-zinc-600">Rectangles (n = {n})</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-6 h-0.5 bg-green-600 border-dashed"></div>
              <span className="text-xs text-zinc-600">Bornes [a, b]</span>
            </div>
          </div>
        </div>

        {/* Tips */}
        <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 bg-blue-50/90 backdrop-blur-sm border border-blue-200 rounded-lg px-4 py-2 space-y-1">
          <p className="text-[10px] text-blue-700">
            💡 Augmentez n pour voir la somme converger vers l'intégrale exacte
          </p>
          <p className="text-[10px] text-green-700">
            🎯 Glissez-déposez les bornes (a, b) pour changer l'intervalle
          </p>
          <p className="text-[10px] text-zinc-600">
            🖱️ Survolez un rectangle pour voir sa contribution
          </p>
        </div>
      </main>
    </div>
  );
}
