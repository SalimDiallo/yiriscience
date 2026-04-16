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
  custom?: boolean;
};

// Helper: numerical integration using trapezoidal rule
const numericalIntegral = (f: (x: number) => number, a: number, b: number, n: number = 1000) => {
  const dx = (b - a) / n;
  let sum = (f(a) + f(b)) / 2;
  for (let i = 1; i < n; i++) {
    sum += f(a + i * dx);
  }
  return sum * dx;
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
  const [functions, setFunctions] = useState<FunctionDef[]>(defaultFunctions);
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

  // Custom function state
  const [customExpression, setCustomExpression] = useState('');
  const [customError, setCustomError] = useState('');

  // Zoom and pan state
  const [scale, setScale] = useState(50);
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
    for (let x = xMin; x <= xMax; x += 0.05) {
      const y = func.f(x);
      if (Math.abs(y) < 50) {
        points.push(toScreen(x, y));
      }
    }
    return points;
  }, [dimensions, scale, selectedFunction, panX, panY]);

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

  // Drag & drop and pan handlers
  const handleMouseMove = (e: React.MouseEvent) => {
    if (isPanning) {
      const dx = e.clientX - lastPanPos.x;
      const dy = e.clientY - lastPanPos.y;
      setPanX((prev) => prev + dx);
      setPanY((prev) => prev + dy);
      setLastPanPos({ x: e.clientX, y: e.clientY });
      return;
    }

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

  const handleMouseDown = (e: React.MouseEvent) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    // Clic gauche sur le canvas (pas sur les handles) = pan
    // ou Clic droit / Shift+clic = pan aussi
    if (e.button === 0 || e.button === 2 || e.shiftKey) {
      e.preventDefault();
      setIsPanning(true);
      setLastPanPos({ x: e.clientX, y: e.clientY });
      return;
    }
  };

  const handleMouseUp = () => {
    setIsPanning(false);
    setDraggingBound(null);
  };

  const handleMouseLeaveCanvas = () => {
    setIsPanning(false);
    setDraggingBound(null);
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

    // Créer la nouvelle fonction avec intégrale numérique
    const newFunction: FunctionDef = {
      name: 'Personnalisée',
      f: parsedFunc,
      integral: (a, b) => numericalIntegral(parsedFunc, a, b),
      formula: `f(x) = ${customExpression}`,
      integralFormula: '∫f(x)dx ≈ intégrale numérique',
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
                  placeholder="Ex: x^3 - 2*x"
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
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeaveCanvas}
        onWheel={handleWheel}
        onContextMenu={(e) => e.preventDefault()}
        style={{ cursor: isPanning ? 'grabbing' : 'grab' }}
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

          {/* Graduations dynamiques */}
          {(() => {
            // Calculer l'espacement des graduations basé sur le zoom
            const baseStep = scale < 20 ? 5 : scale < 50 ? 2 : scale < 100 ? 1 : 0.5;
            const step = baseStep;

            const xMin = Math.floor((-centerX) / scale / step) * step;
            const xMax = Math.ceil((dimensions.width - centerX) / scale / step) * step;
            const yMin = Math.floor((-centerY) / scale / step) * step;
            const yMax = Math.ceil((dimensions.height - centerY) / scale / step) * step;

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
                    style={{ cursor: 'pointer', pointerEvents: isPanning ? 'none' : 'auto' }}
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
              onMouseDown={(e) => {
                e.stopPropagation();
                setDraggingBound('a');
              }}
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
              onMouseDown={(e) => {
                e.stopPropagation();
                setDraggingBound('b');
              }}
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
              style={{ pointerEvents: 'none' }}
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

        {/* Zoom Indicator & Reset */}
        <div className="absolute bottom-6 left-6 bg-white/90 backdrop-blur-sm border border-zinc-200 rounded-lg px-3 py-2 flex items-center gap-3">
          <div className="text-[10px] font-mono text-zinc-500">
            Zoom: {Math.round((scale / 50) * 100)}%
          </div>
          <button
            onClick={() => {
              setScale(50);
              setPanX(0);
              setPanY(0);
            }}
            className="px-2 py-1 text-[9px] font-bold uppercase tracking-wider rounded bg-zinc-100 hover:bg-zinc-200 text-zinc-600 transition-colors"
            title="Réinitialiser le zoom et la position"
          >
            ↺ Reset
          </button>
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
          <p className="text-[10px] text-purple-700">
            🔍 Molette = Zoom | Clic + Glisser = Déplacer
          </p>
        </div>
      </main>
    </div>
  );
}
