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
  custom?: boolean;
};

// Helper: numerical derivative
const numericalDerivative = (f: (x: number) => number, x: number, h: number = 0.0001) => {
  return (f(x + h) - f(x - h)) / (2 * h);
};

// Helper: parse math expression
const parseMathExpression = (expr: string): ((x: number) => number) | null => {
  try {
    // Remplacer les notations mathématiques courantes
    let sanitized = expr
      .trim()
      // Gérer les caractères unicode de puissance (², ³, etc.)
      .replace(/([a-zA-Z0-9\)])²/g, '$1**2')
      .replace(/([a-zA-Z0-9\)])³/g, '$1**3')
      .replace(/([a-zA-Z0-9\)])⁴/g, '$1**4')
      .replace(/([a-zA-Z0-9\)])⁵/g, '$1**5')
      .replace(/([a-zA-Z0-9\)])⁶/g, '$1**6')
      .replace(/([a-zA-Z0-9\)])⁷/g, '$1**7')
      .replace(/([a-zA-Z0-9\)])⁸/g, '$1**8')
      .replace(/([a-zA-Z0-9\)])⁹/g, '$1**9')
      // Gérer les puissances AVANT tout
      .replace(/\^/g, '**')
      // Corriger SPÉCIFIQUEMENT -x** qui pose problème
      // Remplacer -x** par (-x)** partout (même dans les fonctions)
      .replace(/-([a-zA-Z]+)\*\*/g, '(-$1)**')
      .replace(/\+-([a-zA-Z]+)\*\*/g, '+(-$1)**')
      // Gérer les fonctions mathématiques (avec ou sans parenthèses)
      .replace(/\bsqrt\b/g, 'Math.sqrt')
      .replace(/\bsin\b/g, 'Math.sin')
      .replace(/\bcos\b/g, 'Math.cos')
      .replace(/\btan\b/g, 'Math.tan')
      .replace(/\bexp\b/g, 'Math.exp')
      .replace(/\blog\b/g, 'Math.log')
      .replace(/\bln\b/g, 'Math.log')
      .replace(/\babs\b/g, 'Math.abs')
      // Gérer les constantes
      .replace(/\bpi\b/gi, 'Math.PI')
      .replace(/\be\b(?![a-z])/gi, 'Math.E');

    console.log('Expression sanitized:', sanitized);

    // Créer la fonction
    // eslint-disable-next-line no-new-func
    const func = new Function('x', `return (${sanitized});`) as (x: number) => number;

    // Tester la fonction avec plusieurs valeurs
    const test1 = func(0);
    const test2 = func(1);
    const test3 = func(-1);
    const test4 = func(0.5);

    console.log('Tests:', { test1, test2, test3, test4 });

    if (
      typeof test1 !== 'number' || !isFinite(test1) ||
      typeof test2 !== 'number' || !isFinite(test2) ||
      typeof test3 !== 'number' || !isFinite(test3) ||
      typeof test4 !== 'number' || !isFinite(test4)
    ) {
      console.warn('Tests failed - values are not finite');
      return null;
    }

    return func;
  } catch (e) {
    console.error('Parse error:', e);
    return null;
  }
};

const defaultFunctions: FunctionDef[] = [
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
  const [functions, setFunctions] = useState<FunctionDef[]>(defaultFunctions);
  const [selectedFunction, setSelectedFunction] = useState(0);
  const [x0, setX0] = useState(2);
  const [showTangent, setShowTangent] = useState(true);
  const [showSecant, setShowSecant] = useState(false);
  const [h, setH] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [hoveredPoint, setHoveredPoint] = useState(false);
  const animationRef = useRef<number | null>(null);

  // Custom function state
  const [customExpression, setCustomExpression] = useState('');
  const [customError, setCustomError] = useState('');

  // Zoom and pan state
  const [scale, setScale] = useState(40);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [isPanning, setIsPanning] = useState(false);
  const [lastPanPos, setLastPanPos] = useState({ x: 0, y: 0 });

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

  // Generate curve points
  const curvePoints = useMemo(() => {
    const points = [];
    const xMin = fromScreen(0, 0).x - 2;
    const xMax = fromScreen(dimensions.width, 0).x + 2;
    for (let x = xMin; x <= xMax; x += 0.1) {
      const y = func.f(x);
      if (Math.abs(y) < 50) {
        points.push(toScreen(x, y));
      }
    }
    return points;
  }, [dimensions, scale, selectedFunction, panX, panY]);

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

    // Clic droit ou Ctrl+clic = pan
    if (e.button === 2 || e.ctrlKey || e.shiftKey) {
      e.preventDefault();
      setIsPanning(true);
      setLastPanPos({ x: e.clientX, y: e.clientY });
      return;
    }

    // Clic gauche = déplacer le point
    const { x } = fromScreen(e.clientX - rect.left, e.clientY - rect.top);
    setX0(Math.round(x * 10) / 10);
    setIsDragging(true);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isPanning) {
      const dx = e.clientX - lastPanPos.x;
      const dy = e.clientY - lastPanPos.y;
      setPanX((prev) => prev + dx);
      setPanY((prev) => prev + dy);
      setLastPanPos({ x: e.clientX, y: e.clientY });
      return;
    }

    if (isDragging) {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const { x } = fromScreen(e.clientX - rect.left, e.clientY - rect.top);
      setX0(Math.round(x * 10) / 10);
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    // Position de la souris dans le monde (avant zoom)
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const worldPosBefore = fromScreen(mouseX, mouseY);

    // Zoom
    const zoomFactor = e.deltaY > 0 ? 0.9 : 1.1;
    const newScale = Math.max(5, Math.min(500, scale * zoomFactor));
    setScale(newScale);

    // Ajuster le pan pour que le zoom se fasse vers la souris
    const worldPosAfter = {
      x: (mouseX - (dimensions.width / 2 + panX)) / newScale,
      y: ((dimensions.height / 2 + panY) - mouseY) / newScale,
    };

    const dx = (worldPosBefore.x - worldPosAfter.x) * newScale;
    const dy = (worldPosBefore.y - worldPosAfter.y) * newScale;

    setPanX((prev) => prev + dx);
    setPanY((prev) => prev - dy);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    setIsPanning(false);
  };

  // Add custom function
  const addCustomFunction = () => {
    setCustomError('');

    if (!customExpression.trim()) {
      setCustomError('Veuillez entrer une expression');
      return;
    }

    const parsedFunc = parseMathExpression(customExpression);

    if (!parsedFunc) {
      setCustomError('Expression invalide. Utilisez x comme variable (ex: x^2 + 3*x - 1)');
      return;
    }

    // Créer la nouvelle fonction avec dérivée numérique
    const newFunction: FunctionDef = {
      name: 'Personnalisée',
      f: parsedFunc,
      df: (x) => numericalDerivative(parsedFunc, x),
      formula: `f(x) = ${customExpression}`,
      derivative: "f'(x) ≈ dérivée numérique",
      custom: true,
    };

    setFunctions([...functions, newFunction]);
    setSelectedFunction(functions.length);
    setCustomExpression('');
    setCustomError('');
  };

  // Remove custom function
  const removeCustomFunction = (index: number) => {
    const newFunctions = functions.filter((_, i) => i !== index);
    setFunctions(newFunctions);
    if (selectedFunction >= index) {
      setSelectedFunction(Math.max(0, selectedFunction - 1));
    }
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
                <div key={idx} className="relative group">
                  <button
                    onClick={() => setSelectedFunction(idx)}
                    className={`w-full text-left px-3 py-2 rounded-lg border transition-all ${
                      selectedFunction === idx
                        ? 'bg-blue-50 border-blue-300 text-blue-900'
                        : 'bg-white border-zinc-200 text-zinc-600 hover:border-blue-200'
                    }`}
                  >
                    <div className="font-mono text-[10px] font-bold">{f.formula}</div>
                  </button>
                  {f.custom && (
                    <button
                      onClick={() => removeCustomFunction(idx)}
                      className="absolute top-1 right-1 w-6 h-6 flex items-center justify-center bg-red-100 text-red-600 rounded opacity-0 group-hover:opacity-100 transition-opacity text-xs font-bold hover:bg-red-200"
                      title="Supprimer"
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Add custom function */}
            <div className="pt-3 border-t border-zinc-200 space-y-2">
              <h4 className="text-[9px] font-bold uppercase tracking-wider text-zinc-400">
                Fonction personnalisée
              </h4>
              <div className="space-y-2">
                <input
                  type="text"
                  value={customExpression}
                  onChange={(e) => setCustomExpression(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      addCustomFunction();
                    }
                  }}
                  placeholder="Ex: x^2 + 3*x - 1"
                  className="w-full px-3 py-2 text-xs border border-zinc-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 font-mono"
                />
                {customError && (
                  <p className="text-[9px] text-red-600">{customError}</p>
                )}
                <button
                  onClick={addCustomFunction}
                  className="w-full px-3 py-2 bg-green-50 border-2 border-green-300 text-green-700 rounded-lg text-[10px] font-bold uppercase tracking-wider hover:bg-green-100 transition-all"
                >
                  + Ajouter
                </button>
                <div className="p-2 bg-blue-50 rounded text-[9px] text-blue-700 leading-relaxed">
                  <p className="font-bold mb-1">Syntaxe:</p>
                  <p>• x^2, x**2 ou x² (puissance)</p>
                  <p>• sin(x), cos(x), tan(x)</p>
                  <p>• exp(x), ln(x), sqrt(x)</p>
                  <p>• pi, e (constantes)</p>
                </div>
              </div>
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
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
        onContextMenu={(e) => e.preventDefault()}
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

          {/* Grid and graduations */}
          <g>
            {(() => {
              // Calculer l'espacement des graduations en fonction du zoom
              const baseStep = scale < 20 ? 5 : scale < 50 ? 2 : scale < 100 ? 1 : 0.5;
              const step = baseStep;

              const xMin = Math.floor((-centerX) / scale / step) * step;
              const xMax = Math.ceil((dimensions.width - centerX) / scale / step) * step;
              const yMin = Math.floor((dimensions.height - centerY) / scale / step) * step;
              const yMax = Math.ceil(centerY / scale / step) * step;

              const graduations = [];

              // Graduations verticales (axe X)
              for (let x = xMin; x <= xMax; x += step) {
                const screenX = toScreen(x, 0).x;
                if (screenX >= 0 && screenX <= dimensions.width) {
                  const isZero = Math.abs(x) < step / 10;
                  graduations.push(
                    <g key={`grad-x-${x}`}>
                      {!isZero && (
                        <>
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
                        </>
                      )}
                    </g>
                  );
                }
              }

              // Graduations horizontales (axe Y)
              for (let y = yMin; y <= yMax; y += step) {
                const screenY = toScreen(0, y).y;
                if (screenY >= 0 && screenY <= dimensions.height) {
                  const isZero = Math.abs(y) < step / 10;
                  graduations.push(
                    <g key={`grad-y-${y}`}>
                      {!isZero && (
                        <>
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
                        </>
                      )}
                    </g>
                  );
                }
              }

              return graduations;
            })()}
          </g>

          {/* Axes principaux */}
          <g>
            <line
              x1="0"
              y1={centerY}
              x2={dimensions.width}
              y2={centerY}
              stroke="#6b7280"
              strokeWidth="2"
              markerEnd="url(#arr-axis)"
            />
            <line
              x1={centerX}
              y1={dimensions.height}
              x2={centerX}
              y2="0"
              stroke="#6b7280"
              strokeWidth="2"
              markerEnd="url(#arr-axis)"
            />
            <text x={dimensions.width - 30} y={centerY - 10} className="text-xs fill-zinc-600 font-mono font-bold">
              x
            </text>
            <text x={centerX + 10} y={20} className="text-xs fill-zinc-600 font-mono font-bold">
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

        {/* Zoom indicator & Reset */}
        <div className="absolute bottom-6 left-6 bg-white/90 backdrop-blur-sm border border-zinc-200 rounded-lg px-3 py-2 shadow-lg">
          <div className="flex items-center gap-3">
            <div className="text-[10px] text-zinc-500 font-mono">
              Zoom: {(scale / 40 * 100).toFixed(0)}% • Shift+Clic pour déplacer • Molette pour zoom
            </div>
            <button
              onClick={() => {
                setScale(40);
                setPanX(0);
                setPanY(0);
              }}
              className="px-2 py-1 text-[9px] font-bold uppercase tracking-wider rounded bg-zinc-100 hover:bg-zinc-200 text-zinc-600 transition-colors"
              title="Réinitialiser le zoom et la position"
            >
              ↺ Reset
            </button>
          </div>
        </div>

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
