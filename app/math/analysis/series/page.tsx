'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';

type SeriesDef = {
  name: string;
  term: (n: number) => number;
  sum: (n: number) => number;
  limit?: number;
  formula: string;
  description: string;
  convergent: boolean;
  custom?: boolean;
};

// Parse math expression with 'n' as variable
const parseMathExpression = (expr: string): ((n: number) => number) | null => {
  try {
    let sanitized = expr
      .trim()
      // Unicode superscripts
      .replace(/([a-zA-Z0-9\)])²/g, '$1**2')
      .replace(/([a-zA-Z0-9\)])³/g, '$1**3')
      // Power notation
      .replace(/\^/g, '**')
      // Fix unary operators before exponentiation
      .replace(/-([a-zA-Z]+)\*\*/g, '(-$1)**')
      .replace(/\+-([a-zA-Z]+)\*\*/g, '+(-$1)**')
      // Math functions
      .replace(/\bsqrt\b/g, 'Math.sqrt')
      .replace(/\bsin\b/g, 'Math.sin')
      .replace(/\bcos\b/g, 'Math.cos')
      .replace(/\btan\b/g, 'Math.tan')
      .replace(/\babs\b/g, 'Math.abs')
      .replace(/\bexp\b/g, 'Math.exp')
      .replace(/\blog\b/g, 'Math.log')
      .replace(/\bln\b/g, 'Math.log')
      // Constants
      .replace(/\bpi\b/gi, 'Math.PI')
      .replace(/\be\b(?![a-z])/gi, 'Math.E');

    const func = new Function('n', `return (${sanitized});`) as (n: number) => number;

    // Test with multiple values
    const test1 = func(1);
    const test2 = func(2);
    const test3 = func(10);

    if (
      typeof test1 !== 'number' ||
      typeof test2 !== 'number' ||
      typeof test3 !== 'number'
    ) {
      return null;
    }

    return func;
  } catch (e) {
    console.error('Parse error:', e);
    return null;
  }
};

function factorial(n: number): number {
  if (n <= 1) return 1;
  let result = 1;
  for (let i = 2; i <= n; i++) result *= i;
  return result;
}

export default function SeriesPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number | null>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });

  // Custom series input
  const [customExpression, setCustomExpression] = useState('');
  const [customLimit, setCustomLimit] = useState('');
  const [customError, setCustomError] = useState('');

  // Series selection
  const [series, setSeries] = useState<SeriesDef[]>([
    {
      name: 'Série géométrique',
      term: (n) => Math.pow(0.5, n),
      sum: (n) => {
        let s = 0;
        for (let i = 0; i <= n; i++) s += Math.pow(0.5, i);
        return s;
      },
      limit: 2,
      formula: 'uₙ = (1/2)ⁿ',
      description: 'Converge vers 2',
      convergent: true,
    },
    {
      name: 'Série harmonique',
      term: (n) => 1 / (n + 1),
      sum: (n) => {
        let s = 0;
        for (let i = 0; i <= n; i++) s += 1 / (i + 1);
        return s;
      },
      formula: 'uₙ = 1/n',
      description: 'Diverge vers +∞',
      convergent: false,
    },
    {
      name: 'Série alternée',
      term: (n) => Math.pow(-1, n) / (n + 1),
      sum: (n) => {
        let s = 0;
        for (let i = 0; i <= n; i++) s += Math.pow(-1, i) / (i + 1);
        return s;
      },
      limit: Math.log(2),
      formula: 'uₙ = (-1)ⁿ/n',
      description: 'Converge vers ln(2) ≈ 0.693',
      convergent: true,
    },
    {
      name: 'Série de Riemann',
      term: (n) => 1 / Math.pow(n + 1, 2),
      sum: (n) => {
        let s = 0;
        for (let i = 0; i <= n; i++) s += 1 / Math.pow(i + 1, 2);
        return s;
      },
      limit: Math.PI * Math.PI / 6,
      formula: 'uₙ = 1/n²',
      description: 'Converge vers π²/6 ≈ 1.645',
      convergent: true,
    },
    {
      name: 'Série exponentielle',
      term: (n) => 1 / factorial(n),
      sum: (n) => {
        let s = 0;
        for (let i = 0; i <= n; i++) s += 1 / factorial(i);
        return s;
      },
      limit: Math.E,
      formula: 'uₙ = 1/n!',
      description: 'Converge vers e ≈ 2.718',
      convergent: true,
    },
  ]);

  const [selectedSeries, setSelectedSeries] = useState(0);
  const [n, setN] = useState(10);
  const [showTerms, setShowTerms] = useState(true);
  const [showSum, setShowSum] = useState(true);
  const [showLimit, setShowLimit] = useState(true);
  const [isAnimating, setIsAnimating] = useState(false);

  // Zoom & Pan
  const [scale, setScale] = useState(60);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [isPanning, setIsPanning] = useState(false);
  const [lastPanPos, setLastPanPos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.clientWidth,
          height: containerRef.current.clientHeight,
        });
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  useEffect(() => {
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, []);

  const serie = series[selectedSeries];
  const centerX = dimensions.width / 2 + panX;
  const centerY = dimensions.height / 2 + panY;

  const toScreen = (x: number, y: number) => ({
    x: centerX + x * scale,
    y: centerY - y * scale,
  });

  const fromScreen = (sx: number, sy: number) => ({
    x: (sx - centerX) / scale,
    y: (centerY - sy) / scale,
  });

  // Add custom series
  const addCustomSeries = () => {
    setCustomError('');

    if (!customExpression.trim()) {
      setCustomError('Veuillez entrer une expression');
      return;
    }

    const parsedTerm = parseMathExpression(customExpression);

    if (!parsedTerm) {
      setCustomError('Expression invalide. Utilisez n comme variable (ex: 1/n)');
      return;
    }

    // Create sum function
    const sumFunc = (maxN: number) => {
      let s = 0;
      for (let i = 0; i <= maxN; i++) {
        const term = parsedTerm(i);
        if (!isFinite(term)) break;
        s += term;
      }
      return s;
    };

    // Determine if convergent and limit
    let limitValue: number | undefined;
    let isConvergent = false;

    if (customLimit.trim()) {
      limitValue = parseFloat(customLimit);
      if (isNaN(limitValue)) {
        setCustomError('Limite invalide');
        return;
      }
      isConvergent = true;
    } else {
      // Try to detect convergence
      const s100 = sumFunc(100);
      const s200 = sumFunc(200);
      if (isFinite(s100) && isFinite(s200) && Math.abs(s200 - s100) < 0.1) {
        isConvergent = true;
        limitValue = s200;
      }
    }

    const newSeries: SeriesDef = {
      name: 'Personnalisée',
      term: parsedTerm,
      sum: sumFunc,
      limit: limitValue,
      formula: `uₙ = ${customExpression}`,
      description: isConvergent ? `Converge vers ${limitValue?.toFixed(3)}` : 'Possiblement divergente',
      convergent: isConvergent,
      custom: true,
    };

    setSeries((prev) => [...prev.filter((s) => !s.custom), newSeries]);
    setSelectedSeries(series.filter((s) => !s.custom).length);
    setCustomExpression('');
    setCustomLimit('');
  };

  // Animation
  const animateConvergence = () => {
    if (isAnimating) {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      setIsAnimating(false);
      return;
    }

    setIsAnimating(true);
    const startN = 1;
    const endN = 50;
    const duration = 5000;
    const startTime = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = progress * progress;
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

  // Mouse handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button === 0 || e.button === 2 || e.shiftKey) {
      e.preventDefault();
      setIsPanning(true);
      setLastPanPos({ x: e.clientX, y: e.clientY });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isPanning) {
      const dx = e.clientX - lastPanPos.x;
      const dy = e.clientY - lastPanPos.y;
      setPanX((prev) => prev + dx);
      setPanY((prev) => prev + dy);
      setLastPanPos({ x: e.clientX, y: e.clientY });
    }
  };

  const handleMouseUp = () => {
    setIsPanning(false);
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const worldPosBefore = fromScreen(mouseX, mouseY);

    const zoomFactor = e.deltaY > 0 ? 0.9 : 1.1;
    const newScale = Math.max(10, Math.min(500, scale * zoomFactor));
    setScale(newScale);

    const worldPosAfter = {
      x: (mouseX - (dimensions.width / 2 + panX)) / newScale,
      y: ((dimensions.height / 2 + panY) - mouseY) / newScale,
    };

    const dx = (worldPosBefore.x - worldPosAfter.x) * newScale;
    const dy = (worldPosBefore.y - worldPosAfter.y) * newScale;

    setPanX((prev) => prev + dx);
    setPanY((prev) => prev - dy);
  };

  // Calculate partial sums
  const partialSums = useMemo(() => {
    const sums = [];
    for (let i = 0; i <= Math.min(n, 100); i++) {
      sums.push({ n: i, value: serie.sum(i) });
    }
    return sums;
  }, [n, selectedSeries]);

  const currentSum = serie.sum(n);

  return (
    <div className="flex h-screen bg-zinc-50">
      {/* Sidebar */}
      <aside className="w-80 bg-white border-r border-zinc-200 overflow-y-auto">
        <div className="p-6 space-y-6">
          <header>
            <h1 className="text-2xl font-bold text-zinc-900">Séries</h1>
            <p className="text-sm text-zinc-500 mt-1">Convergence et sommes partielles</p>
          </header>

          {/* Series selector */}
          <section className="space-y-3">
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-zinc-500">
              Série
            </h3>
            <div className="space-y-2">
              {series.map((s, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedSeries(i)}
                  className={`w-full text-left px-3 py-2 rounded-lg border transition-all ${
                    selectedSeries === i
                      ? 'bg-purple-50 border-purple-300 text-purple-900'
                      : 'bg-white border-zinc-200 text-zinc-600 hover:border-purple-200'
                  }`}
                >
                  <div className="font-mono text-sm">{s.formula}</div>
                  <div className="text-xs text-zinc-500 mt-1">{s.description}</div>
                </button>
              ))}
            </div>
          </section>

          {/* N slider */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-[11px] font-bold uppercase tracking-widest text-zinc-500">
                Nombre de termes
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
                  : 'bg-purple-50 border-2 border-purple-300 text-purple-700 hover:bg-purple-100'
              }`}
            >
              {isAnimating ? '⏸ Arrêter' : '▶ Animer convergence'}
            </button>
            <p className="text-[9px] text-zinc-400 italic">
              Voir comment la somme partielle converge
            </p>
          </section>

          {/* Custom series */}
          <section className="space-y-3 p-4 bg-zinc-50 rounded-lg border border-zinc-200">
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-zinc-500">
              Série personnalisée
            </h3>
            <div className="space-y-2">
              <div>
                <label className="text-[10px] text-zinc-500 font-bold mb-1 block">
                  Terme uₙ
                </label>
                <input
                  type="text"
                  value={customExpression}
                  onChange={(e) => setCustomExpression(e.target.value)}
                  placeholder="ex: 1/n"
                  className="w-full px-3 py-2 text-sm border border-zinc-300 rounded focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div>
                <label className="text-[10px] text-zinc-500 font-bold mb-1 block">
                  Limite S∞ (optionnel)
                </label>
                <input
                  type="text"
                  value={customLimit}
                  onChange={(e) => setCustomLimit(e.target.value)}
                  placeholder="auto"
                  className="w-full px-3 py-2 text-sm border border-zinc-300 rounded focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <button
                onClick={addCustomSeries}
                className="w-full px-3 py-2 bg-purple-600 text-white text-xs font-bold uppercase tracking-wider rounded hover:bg-purple-700 transition-colors"
              >
                Ajouter
              </button>
              {customError && (
                <p className="text-xs text-red-600">{customError}</p>
              )}
              <p className="text-[9px] text-zinc-400 italic">
                Syntaxe : 1/n, n^2, sin(n), exp(-n), (-1)^n/n etc.
              </p>
            </div>
          </section>

          {/* Display options */}
          <section className="space-y-3">
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-zinc-500">
              Affichage
            </h3>
            <div className="space-y-2">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showTerms}
                  onChange={(e) => setShowTerms(e.target.checked)}
                  className="rounded"
                />
                <span className="text-sm text-zinc-700">Termes individuels</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showSum}
                  onChange={(e) => setShowSum(e.target.checked)}
                  className="rounded"
                />
                <span className="text-sm text-zinc-700">Somme partielle Sₙ</span>
              </label>
              {serie.convergent && (
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showLimit}
                    onChange={(e) => setShowLimit(e.target.checked)}
                    className="rounded"
                  />
                  <span className="text-sm text-zinc-700">Limite S∞</span>
                </label>
              )}
            </div>
          </section>

          {/* Results */}
          <section className="space-y-3 p-4 bg-purple-50 rounded-lg border border-purple-200">
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-purple-700">
              Résultats
            </h3>
            <div className="space-y-2">
              <div>
                <div className="text-[9px] font-bold text-purple-400 uppercase mb-1">
                  Somme partielle S{n}
                </div>
                <div className="font-mono text-lg text-purple-900 font-bold">
                  {currentSum.toFixed(4)}
                </div>
              </div>
              {serie.convergent && serie.limit && (
                <>
                  <div>
                    <div className="text-[9px] font-bold text-purple-400 uppercase mb-1">
                      Limite S∞
                    </div>
                    <div className="font-mono text-sm text-purple-700">
                      {serie.limit.toFixed(4)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[9px] font-bold text-purple-400 uppercase mb-1">
                      Erreur
                    </div>
                    <div className="font-mono text-sm text-red-600">
                      {Math.abs(currentSum - serie.limit).toFixed(4)}
                    </div>
                  </div>
                </>
              )}
            </div>
            <div className="mt-3 p-2 bg-white rounded border border-purple-300">
              <div className="text-[10px] font-mono text-purple-800">
                Sₙ = Σ(k=0 to n) uₖ{serie.convergent && ' → S∞'}
              </div>
            </div>
          </section>
        </div>
      </aside>

      {/* Main Canvas */}
      <main
        ref={containerRef}
        className="flex-1 relative overflow-hidden bg-[#fefefe]"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
        onContextMenu={(e) => e.preventDefault()}
        style={{ cursor: isPanning ? 'grabbing' : 'grab' }}
      >
        <svg width="100%" height="100%">
          <defs>
            <marker id="arr-axis" markerWidth="6" markerHeight="6" refX="6" refY="3" orient="auto">
              <polygon points="0 0, 6 3, 0 6" fill="#9ca3af" />
            </marker>
          </defs>

          {/* Graduations */}
          {(() => {
            const baseStep = scale < 20 ? 5 : scale < 50 ? 2 : scale < 100 ? 1 : 0.5;
            const step = baseStep;
            const xMin = Math.floor(fromScreen(0, 0).x / step) * step;
            const xMax = Math.ceil(fromScreen(dimensions.width, 0).x / step) * step;
            const yMin = Math.floor(fromScreen(0, dimensions.height).y / step) * step;
            const yMax = Math.ceil(fromScreen(0, 0).y / step) * step;

            const graduations = [];

            for (let x = xMin; x <= xMax; x += step) {
              const screenX = toScreen(x, 0).x;
              if (screenX >= 0 && screenX <= dimensions.width && Math.abs(x) > step / 10) {
                graduations.push(
                  <g key={`grad-x-${x}`}>
                    <line
                      x1={screenX}
                      y1="0"
                      x2={screenX}
                      y2={dimensions.height}
                      stroke="#e5e7eb"
                      strokeWidth="0.5"
                      opacity="0.5"
                    />
                    <line
                      x1={screenX}
                      y1={centerY - 5}
                      x2={screenX}
                      y2={centerY + 5}
                      stroke="#9ca3af"
                      strokeWidth="1.5"
                    />
                    <text
                      x={screenX}
                      y={centerY + 20}
                      className="text-[10px] fill-zinc-500 font-mono"
                      textAnchor="middle"
                    >
                      {x.toFixed(step < 1 ? 1 : 0)}
                    </text>
                  </g>
                );
              }
            }

            for (let y = yMin; y <= yMax; y += step) {
              const screenY = toScreen(0, y).y;
              if (screenY >= 0 && screenY <= dimensions.height && Math.abs(y) > step / 10) {
                graduations.push(
                  <g key={`grad-y-${y}`}>
                    <line
                      x1="0"
                      y1={screenY}
                      x2={dimensions.width}
                      y2={screenY}
                      stroke="#e5e7eb"
                      strokeWidth="0.5"
                      opacity="0.5"
                    />
                    <line
                      x1={centerX - 5}
                      y1={screenY}
                      x2={centerX + 5}
                      y2={screenY}
                      stroke="#9ca3af"
                      strokeWidth="1.5"
                    />
                    <text
                      x={centerX - 10}
                      y={screenY + 4}
                      className="text-[10px] fill-zinc-500 font-mono"
                      textAnchor="end"
                    >
                      {y.toFixed(step < 1 ? 1 : 0)}
                    </text>
                  </g>
                );
              }
            }

            return graduations;
          })()}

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
              n
            </text>
            <text x={centerX + 10} y={20} className="text-xs fill-zinc-400 font-mono">
              y
            </text>
          </g>

          {/* Limit line */}
          {serie.convergent && serie.limit && showLimit && (
            <line
              x1="0"
              y1={toScreen(0, serie.limit).y}
              x2={dimensions.width}
              y2={toScreen(0, serie.limit).y}
              stroke="#10b981"
              strokeWidth="2"
              strokeDasharray="6 6"
              opacity="0.6"
            />
          )}

          {/* Individual terms */}
          {showTerms &&
            Array.from({ length: Math.min(n + 1, 100) }, (_, i) => i).map((i) => {
              const termValue = serie.term(i);
              const point = toScreen(i, termValue);
              return (
                <circle
                  key={`term-${i}`}
                  cx={point.x}
                  cy={point.y}
                  r="3"
                  fill="#f59e0b"
                  opacity="0.5"
                />
              );
            })}

          {/* Partial sums line */}
          {showSum && partialSums.length > 1 && (
            <path
              d={`M ${partialSums.map((s) => {
                const p = toScreen(s.n, s.value);
                return `${p.x} ${p.y}`;
              }).join(' L ')}`}
              stroke="#8b5cf6"
              strokeWidth="3"
              fill="none"
              strokeLinecap="round"
              style={{ pointerEvents: 'none' }}
            />
          )}

          {/* Partial sums points */}
          {showSum &&
            partialSums.map((s) => {
              const point = toScreen(s.n, s.value);
              return (
                <circle
                  key={`sum-${s.n}`}
                  cx={point.x}
                  cy={point.y}
                  r="4"
                  fill="#8b5cf6"
                  stroke="white"
                  strokeWidth="1"
                />
              );
            })}
        </svg>

        {/* Zoom Indicator & Reset */}
        <div className="absolute bottom-6 left-6 bg-white/90 backdrop-blur-sm border border-zinc-200 rounded-lg px-3 py-2 flex items-center gap-3">
          <div className="text-[10px] font-mono text-zinc-500">
            Zoom: {Math.round((scale / 60) * 100)}%
          </div>
          <button
            onClick={() => {
              setScale(60);
              setPanX(0);
              setPanY(0);
            }}
            className="px-2 py-1 text-[9px] font-bold uppercase tracking-wider rounded bg-zinc-100 hover:bg-zinc-200 text-zinc-600 transition-colors"
            title="Réinitialiser le zoom et la position"
          >
            ↺ Reset
          </button>
        </div>

        {/* Legend */}
        <div className="absolute top-6 right-6 bg-white/90 backdrop-blur-sm border border-zinc-200 rounded-lg p-4 shadow-lg">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 rounded-full bg-amber-500 opacity-50"></div>
              <span className="text-xs text-zinc-600">Termes uₙ</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-6 h-0.5 bg-purple-600"></div>
              <span className="text-xs text-zinc-600">Somme partielle Sₙ</span>
            </div>
            {serie.convergent && serie.limit && (
              <div className="flex items-center space-x-2">
                <div className="w-6 h-0.5 bg-green-600 border-dashed"></div>
                <span className="text-xs text-zinc-600">Limite S∞</span>
              </div>
            )}
          </div>
        </div>

        {/* Tips */}
        <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 bg-purple-50/90 backdrop-blur-sm border border-purple-200 rounded-lg px-4 py-2">
          <p className="text-[10px] text-purple-700">
            🔍 Molette = Zoom | Clic + Glisser = Déplacer | Augmentez n pour voir la convergence
          </p>
        </div>
      </main>
    </div>
  );
}
