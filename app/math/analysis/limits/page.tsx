'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';

type FunctionDef = {
  name: string;
  f: (x: number) => number;
  limit: number;
  x0: number;
  formula: string;
  description: string;
  custom?: boolean;
};

// Parse math expression to JavaScript function
const parseMathExpression = (expr: string): ((x: number) => number) | null => {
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

    const func = new Function('x', `return (${sanitized});`) as (x: number) => number;

    // Test with multiple values
    const test1 = func(0);
    const test2 = func(1);
    const test3 = func(-1);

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

export default function LimitsPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });

  // Custom function input
  const [customExpression, setCustomExpression] = useState('');
  const [customX0, setCustomX0] = useState('2');
  const [customLimit, setCustomLimit] = useState('');
  const [customError, setCustomError] = useState('');

  // Function selection
  const [functions, setFunctions] = useState<FunctionDef[]>([
    {
      name: 'Fonction continue',
      f: (x) => x * x - 1,
      limit: 3,
      x0: 2,
      formula: 'f(x) = x² - 1',
      description: 'Limite simple pour une fonction continue',
    },
    {
      name: 'Fonction avec trou',
      f: (x) => (x === 2 ? NaN : (x * x - 4) / (x - 2)),
      limit: 4,
      x0: 2,
      formula: 'f(x) = (x² - 4)/(x - 2)',
      description: 'Limite quand x → 2, même si f(2) non définie',
    },
    {
      name: 'Fonction rationnelle',
      f: (x) => (2 * x + 1) / (x + 1),
      limit: 2,
      x0: 0,
      formula: 'f(x) = (2x + 1)/(x + 1)',
      description: 'Limite en un point de continuité',
    },
    {
      name: 'Oscillation amortie',
      f: (x) => (x === 0 ? NaN : Math.sin(1 / x) * x),
      limit: 0,
      x0: 0,
      formula: 'f(x) = x·sin(1/x)',
      description: 'Limite avec oscillations infinies',
    },
  ]);

  const [selectedFunction, setSelectedFunction] = useState(0);
  const [epsilon, setEpsilon] = useState(0.5);
  const [showBands, setShowBands] = useState(true);
  const [showDelta, setShowDelta] = useState(true);

  // Zoom & Pan
  const [scale, setScale] = useState(80);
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

  const func = functions[selectedFunction];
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

  // Add custom function
  const addCustomFunction = () => {
    setCustomError('');

    if (!customExpression.trim()) {
      setCustomError('Veuillez entrer une expression');
      return;
    }

    const parsedFunc = parseMathExpression(customExpression);

    if (!parsedFunc) {
      setCustomError('Expression invalide. Utilisez x comme variable (ex: x^2 - 1)');
      return;
    }

    const x0Value = parseFloat(customX0);
    if (isNaN(x0Value)) {
      setCustomError('x₀ invalide');
      return;
    }

    // Estimate limit by evaluating near x0
    let limitValue: number;
    if (customLimit.trim()) {
      limitValue = parseFloat(customLimit);
      if (isNaN(limitValue)) {
        setCustomError('Limite invalide');
        return;
      }
    } else {
      // Try to estimate limit
      try {
        const h = 0.0001;
        const leftLimit = parsedFunc(x0Value - h);
        const rightLimit = parsedFunc(x0Value + h);
        limitValue = (leftLimit + rightLimit) / 2;
        if (!isFinite(limitValue)) {
          limitValue = parsedFunc(x0Value);
        }
      } catch {
        setCustomError('Impossible d\'estimer la limite automatiquement');
        return;
      }
    }

    const newFunction: FunctionDef = {
      name: 'Personnalisée',
      f: parsedFunc,
      limit: limitValue,
      x0: x0Value,
      formula: `f(x) = ${customExpression}`,
      description: `Limite en x = ${x0Value}`,
      custom: true,
    };

    setFunctions((prev) => [...prev.filter((f) => !f.custom), newFunction]);
    setSelectedFunction(functions.filter((f) => !f.custom).length);
    setCustomExpression('');
    setCustomX0('2');
    setCustomLimit('');
  };

  // Calculate delta for given epsilon
  const calculateDelta = (eps: number): number => {
    let delta = 0.01;
    for (let d = 0.01; d < 3; d += 0.01) {
      const testPoints = [func.x0 - d, func.x0 + d];
      let valid = true;
      for (const x of testPoints) {
        const y = func.f(x);
        if (!isNaN(y) && Math.abs(y - func.limit) > eps) {
          valid = false;
          break;
        }
      }
      if (valid) {
        delta = d;
      } else {
        break;
      }
    }
    return delta;
  };

  const delta = useMemo(() => calculateDelta(epsilon), [epsilon, selectedFunction]);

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

  // Generate curve points
  const curvePoints = useMemo(() => {
    const points = [];
    const xMin = fromScreen(0, 0).x - 2;
    const xMax = fromScreen(dimensions.width, 0).x + 2;
    for (let x = xMin; x <= xMax; x += 0.02) {
      const y = func.f(x);
      if (!isNaN(y) && Math.abs(y) < 50) {
        points.push(toScreen(x, y));
      }
    }
    return points;
  }, [dimensions, scale, selectedFunction, panX, panY]);

  return (
    <div className="flex h-screen bg-zinc-50">
      {/* Sidebar */}
      <aside className="w-80 bg-white border-r border-zinc-200 overflow-y-auto">
        <div className="p-6 space-y-6">
          <header>
            <h1 className="text-2xl font-bold text-zinc-900">Limites</h1>
            <p className="text-sm text-zinc-500 mt-1">Visualisation epsilon-delta</p>
          </header>

          {/* Function selector */}
          <section className="space-y-3">
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-zinc-500">
              Fonction
            </h3>
            <div className="space-y-2">
              {functions.map((f, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedFunction(i)}
                  className={`w-full text-left px-3 py-2 rounded-lg border transition-all ${
                    selectedFunction === i
                      ? 'bg-blue-50 border-blue-300 text-blue-900'
                      : 'bg-white border-zinc-200 text-zinc-600 hover:border-blue-200'
                  }`}
                >
                  <div className="font-mono text-sm">{f.formula}</div>
                  <div className="text-xs text-zinc-500 mt-1">{f.description}</div>
                </button>
              ))}
            </div>
          </section>

          {/* Epsilon slider */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-[11px] font-bold uppercase tracking-widest text-zinc-500">
                Epsilon (ε)
              </h3>
              <span className="text-sm font-mono text-zinc-900 font-bold">
                ε = {epsilon.toFixed(2)}
              </span>
            </div>
            <input
              type="range"
              min="0.1"
              max="2"
              step="0.05"
              value={epsilon}
              onChange={(e) => setEpsilon(parseFloat(e.target.value))}
              className="w-full"
            />
            <p className="text-[9px] text-zinc-400 italic">
              Marge d'erreur acceptable autour de la limite
            </p>
          </section>

          {/* Custom function */}
          <section className="space-y-3 p-4 bg-zinc-50 rounded-lg border border-zinc-200">
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-zinc-500">
              Fonction personnalisée
            </h3>
            <div className="space-y-2">
              <div>
                <label className="text-[10px] text-zinc-500 font-bold mb-1 block">
                  Expression f(x)
                </label>
                <input
                  type="text"
                  value={customExpression}
                  onChange={(e) => setCustomExpression(e.target.value)}
                  placeholder="ex: x^2 - 1"
                  className="w-full px-3 py-2 text-sm border border-zinc-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-zinc-500 font-bold mb-1 block">
                    Point x₀
                  </label>
                  <input
                    type="text"
                    value={customX0}
                    onChange={(e) => setCustomX0(e.target.value)}
                    placeholder="2"
                    className="w-full px-3 py-2 text-sm border border-zinc-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-zinc-500 font-bold mb-1 block">
                    Limite L (opt.)
                  </label>
                  <input
                    type="text"
                    value={customLimit}
                    onChange={(e) => setCustomLimit(e.target.value)}
                    placeholder="auto"
                    className="w-full px-3 py-2 text-sm border border-zinc-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              <button
                onClick={addCustomFunction}
                className="w-full px-3 py-2 bg-blue-600 text-white text-xs font-bold uppercase tracking-wider rounded hover:bg-blue-700 transition-colors"
              >
                Ajouter
              </button>
              {customError && (
                <p className="text-xs text-red-600">{customError}</p>
              )}
              <p className="text-[9px] text-zinc-400 italic">
                Syntaxe : x^2, sin(x), exp(x), sqrt(x), x² etc.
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
                  checked={showBands}
                  onChange={(e) => setShowBands(e.target.checked)}
                  className="rounded"
                />
                <span className="text-sm text-zinc-700">Bandes epsilon (L ± ε)</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showDelta}
                  onChange={(e) => setShowDelta(e.target.checked)}
                  className="rounded"
                />
                <span className="text-sm text-zinc-700">Zone delta (x₀ ± δ)</span>
              </label>
            </div>
          </section>

          {/* Results */}
          <section className="space-y-3 p-4 bg-green-50 rounded-lg border border-green-200">
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-green-700">
              Résultats
            </h3>
            <div className="space-y-2">
              <div>
                <div className="text-[9px] font-bold text-green-400 uppercase mb-1">
                  Point x₀
                </div>
                <div className="font-mono text-lg text-green-900 font-bold">
                  x₀ = {func.x0}
                </div>
              </div>
              <div>
                <div className="text-[9px] font-bold text-green-400 uppercase mb-1">
                  Limite L
                </div>
                <div className="font-mono text-lg text-green-900 font-bold">
                  L = {func.limit}
                </div>
              </div>
              <div>
                <div className="text-[9px] font-bold text-green-400 uppercase mb-1">
                  Delta (δ)
                </div>
                <div className="font-mono text-sm text-green-700">
                  δ = {delta.toFixed(3)}
                </div>
              </div>
            </div>
            <div className="mt-3 p-2 bg-white rounded border border-green-300">
              <div className="text-[10px] font-mono text-green-800">
                ∀ε &gt; 0, ∃δ &gt; 0 : |x - {func.x0}| &lt; δ ⇒ |f(x) - {func.limit}| &lt; ε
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
          </g>

          {/* Epsilon bands */}
          {showBands && (
            <g opacity="0.3">
              <rect
                x="0"
                y={toScreen(0, func.limit + epsilon).y}
                width={dimensions.width}
                height={Math.abs(toScreen(0, func.limit + epsilon).y - toScreen(0, func.limit - epsilon).y)}
                fill="#10b981"
              />
              <line
                x1="0"
                y1={toScreen(0, func.limit + epsilon).y}
                x2={dimensions.width}
                y2={toScreen(0, func.limit + epsilon).y}
                stroke="#10b981"
                strokeWidth="2"
                strokeDasharray="4 4"
              />
              <line
                x1="0"
                y1={toScreen(0, func.limit - epsilon).y}
                x2={dimensions.width}
                y2={toScreen(0, func.limit - epsilon).y}
                stroke="#10b981"
                strokeWidth="2"
                strokeDasharray="4 4"
              />
            </g>
          )}

          {/* Delta zone */}
          {showDelta && (
            <g opacity="0.2">
              <rect
                x={toScreen(func.x0 - delta, 0).x}
                y="0"
                width={Math.abs(toScreen(func.x0 + delta, 0).x - toScreen(func.x0 - delta, 0).x)}
                height={dimensions.height}
                fill="#3b82f6"
              />
              <line
                x1={toScreen(func.x0 - delta, 0).x}
                y1="0"
                x2={toScreen(func.x0 - delta, 0).x}
                y2={dimensions.height}
                stroke="#3b82f6"
                strokeWidth="2"
                strokeDasharray="4 4"
              />
              <line
                x1={toScreen(func.x0 + delta, 0).x}
                y1="0"
                x2={toScreen(func.x0 + delta, 0).x}
                y2={dimensions.height}
                stroke="#3b82f6"
                strokeWidth="2"
                strokeDasharray="4 4"
              />
            </g>
          )}

          {/* Limit line */}
          <line
            x1="0"
            y1={toScreen(0, func.limit).y}
            x2={dimensions.width}
            y2={toScreen(0, func.limit).y}
            stroke="#10b981"
            strokeWidth="3"
            opacity="0.6"
          />

          {/* x0 line */}
          <line
            x1={toScreen(func.x0, 0).x}
            y1="0"
            x2={toScreen(func.x0, 0).x}
            y2={dimensions.height}
            stroke="#f59e0b"
            strokeWidth="3"
            opacity="0.6"
          />

          {/* Function curve */}
          {curvePoints.length > 1 && (
            <path
              d={`M ${curvePoints.map((p) => `${p.x} ${p.y}`).join(' L ')}`}
              stroke="#18181b"
              strokeWidth="3"
              fill="none"
              strokeLinecap="round"
              style={{ pointerEvents: 'none' }}
            />
          )}

          {/* Limit point */}
          <circle
            cx={toScreen(func.x0, func.limit).x}
            cy={toScreen(func.x0, func.limit).y}
            r="6"
            fill="#10b981"
            stroke="white"
            strokeWidth="2"
          />
        </svg>

        {/* Zoom Indicator & Reset */}
        <div className="absolute bottom-6 left-6 bg-white/90 backdrop-blur-sm border border-zinc-200 rounded-lg px-3 py-2 flex items-center gap-3">
          <div className="text-[10px] font-mono text-zinc-500">
            Zoom: {Math.round((scale / 80) * 100)}%
          </div>
          <button
            onClick={() => {
              setScale(80);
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
              <div className="w-6 h-0.5 bg-zinc-900"></div>
              <span className="text-xs text-zinc-600">{func.formula}</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-6 h-0.5 bg-green-600"></div>
              <span className="text-xs text-zinc-600">Limite L = {func.limit}</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-6 h-0.5 bg-amber-600"></div>
              <span className="text-xs text-zinc-600">Point x₀ = {func.x0}</span>
            </div>
          </div>
        </div>

        {/* Tips */}
        <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 bg-blue-50/90 backdrop-blur-sm border border-blue-200 rounded-lg px-4 py-2">
          <p className="text-[10px] text-blue-700">
            🔍 Molette = Zoom | Clic + Glisser = Déplacer | Ajustez ε pour voir δ changer
          </p>
        </div>
      </main>
    </div>
  );
}
