'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import CollapsibleSection from '@/app/components/pedagogy/CollapsibleSection';
import FormulaBox from '@/app/components/pedagogy/FormulaBox';
import GuidedExample from '@/app/components/pedagogy/GuidedExample';

type Matrix2x2 = [[number, number], [number, number]];

const PRESETS: { [key: string]: { matrix: Matrix2x2, name: string } } = {
  identity: { name: 'Identité (det=1)', matrix: [[1, 0], [0, 1]] },
  scale2: { name: 'Échelle 2× (det=4)', matrix: [[2, 0], [0, 2]] },
  scale05: { name: 'Échelle 0.5× (det=0.25)', matrix: [[0.5, 0], [0, 0.5]] },
  reflection: { name: 'Réflexion (det=-1)', matrix: [[1, 0], [0, -1]] },
  shear: { name: 'Cisaillement (det=1)', matrix: [[1, 1], [0, 1]] },
  rotation90: { name: 'Rotation 90° (det=1)', matrix: [[0, -1], [1, 0]] },
  compression: { name: 'Compression (det=0.5)', matrix: [[1, 0], [0, 0.5]] },
  singular: { name: 'Singulière (det=0)', matrix: [[1, 1], [1, 1]] },
};

export default function DeterminantsPage() {
  const [matrix, setMatrix] = useState<Matrix2x2>([[1, 0.5], [0.5, 1]]);
  const [viewState, setViewState] = useState({ x: 0, y: 0, zoom: 100 });
  const [isPanning, setIsPanning] = useState(false);
  const [lastMousePos, setLastMousePos] = useState({ x: 0, y: 0 });
  const [showUnitSquare, setShowUnitSquare] = useState(true);
  const [showParallelogram, setShowParallelogram] = useState(true);
  const [showGrid, setShowGrid] = useState(false);
  const [animationProgress, setAnimationProgress] = useState(1);
  const [targetMatrix, setTargetMatrix] = useState<Matrix2x2>([[1, 0.5], [0.5, 1]]);
  const [draggedVector, setDraggedVector] = useState<0 | 1 | null>(null);
  const [hoveredVector, setHoveredVector] = useState<0 | 1 | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  useEffect(() => {
    if (!containerRef.current) return;
    const updateSize = () => setDimensions({ width: containerRef.current!.clientWidth, height: containerRef.current!.clientHeight });
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  // Animation
  useEffect(() => {
    if (animationProgress < 1) {
      const timer = requestAnimationFrame(() => {
        setAnimationProgress(prev => Math.min(1, prev + 0.03));
      });
      return () => cancelAnimationFrame(timer);
    }
  }, [animationProgress]);

  // Interpolation
  const currentMatrix = useMemo<Matrix2x2>(() => {
    const t = animationProgress;
    const easeT = t * t * (3 - 2 * t);
    return [
      [
        matrix[0][0] + (targetMatrix[0][0] - matrix[0][0]) * easeT,
        matrix[0][1] + (targetMatrix[0][1] - matrix[0][1]) * easeT,
      ],
      [
        matrix[1][0] + (targetMatrix[1][0] - matrix[1][0]) * easeT,
        matrix[1][1] + (targetMatrix[1][1] - matrix[1][1]) * easeT,
      ],
    ];
  }, [matrix, targetMatrix, animationProgress]);

  // Déterminant
  const det = useMemo(() => currentMatrix[0][0] * currentMatrix[1][1] - currentMatrix[0][1] * currentMatrix[1][0], [currentMatrix]);

  // Transformation
  const transform = (x: number, y: number) => ({
    x: currentMatrix[0][0] * x + currentMatrix[0][1] * y,
    y: currentMatrix[1][0] * x + currentMatrix[1][1] * y,
  });

  // Projection
  const project = (x: number, y: number) => ({
    x: x * viewState.zoom,
    y: -y * viewState.zoom,
  });

  // Carré unitaire (4 coins)
  const unitSquareCorners = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 1, y: 1 },
    { x: 0, y: 1 },
  ];

  // Parallélogramme transformé
  const transformedCorners = useMemo(() =>
    unitSquareCorners.map(p => transform(p.x, p.y)),
    [currentMatrix]
  );

  // Grille de carrés
  const gridSquares = useMemo(() => {
    const squares: { x: number, y: number }[] = [];
    for (let x = -3; x <= 3; x++) {
      for (let y = -3; y <= 3; y++) {
        squares.push({ x, y });
      }
    }
    return squares;
  }, []);

  // Handlers
  const handleMouseMove = (e: React.MouseEvent) => {
    if (isPanning && draggedVector === null) {
      setViewState(prev => ({
        ...prev,
        x: prev.x + (e.clientX - lastMousePos.x),
        y: prev.y + (e.clientY - lastMousePos.y)
      }));
      setLastMousePos({ x: e.clientX, y: e.clientY });
    } else if (draggedVector !== null) {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;

      const mx = (e.clientX - rect.left - dimensions.width / 2 - viewState.x) / viewState.zoom;
      const my = (dimensions.height / 2 + viewState.y - (e.clientY - rect.top)) / viewState.zoom;

      const roundedX = Math.round(mx * 100) / 100;
      const roundedY = Math.round(my * 100) / 100;

      const newMatrix: Matrix2x2 = currentMatrix.map(row => [...row]) as Matrix2x2;
      newMatrix[0][draggedVector] = roundedX;
      newMatrix[1][draggedVector] = roundedY;
      setMatrix(newMatrix);
      setTargetMatrix(newMatrix);
      setAnimationProgress(1);
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    const delta = e.deltaY > 0 ? 0.95 : 1.05;
    setViewState(prev => ({ ...prev, zoom: Math.max(10, Math.min(300, prev.zoom * delta)) }));
  };

  const updateMatrixCell = (i: number, j: number, value: number) => {
    const newMatrix: Matrix2x2 = currentMatrix.map(row => [...row]) as Matrix2x2;
    newMatrix[i][j] = value;
    setMatrix(newMatrix);
    setTargetMatrix(newMatrix);
    setAnimationProgress(1);
  };

  const loadPreset = (key: string) => {
    setMatrix(currentMatrix);
    setTargetMatrix(PRESETS[key].matrix);
    setAnimationProgress(0);
  };

  // Couleur du déterminant
  const detColor = useMemo(() => {
    if (Math.abs(det) < 0.01) return 'text-red-600';
    if (det < 0) return 'text-orange-600';
    return 'text-green-600';
  }, [det]);

  return (
    <div className="flex h-full bg-[#fefefe] font-sans overflow-hidden select-none">
      {/* Sidebar */}
      <aside className="w-80 border-r border-zinc-200 bg-white flex flex-col z-20 shadow-xl overflow-hidden">
        <div className="px-6 py-8 border-b border-zinc-100 bg-zinc-50/50">
          <h1 className="text-lg font-bold text-zinc-900 tracking-tight uppercase italic mb-2">
            Déterminants
          </h1>
          <p className="text-[9px] text-zinc-400 leading-relaxed">
            Comprenez le déterminant comme un facteur de changement d'aire
          </p>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
          {/* Déterminant */}
          <section className="space-y-4">
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-zinc-500">
              Déterminant
            </h3>
            <div className="bg-gradient-to-br from-zinc-900 to-zinc-800 p-6 rounded-xl shadow-2xl">
              <div className="text-center">
                <div className="text-[10px] text-zinc-400 uppercase tracking-widest mb-2">det(A)</div>
                <div className={`text-4xl font-bold ${detColor} font-mono`}>
                  {det.toFixed(3)}
                </div>
              </div>
            </div>

            {/* Interprétation */}
            <div className="space-y-2">
              {Math.abs(det) < 0.01 ? (
                <div className="p-3 bg-red-50 rounded-lg border border-red-200">
                  <p className="text-[9px] text-red-700 leading-relaxed">
                    ⚠ <strong>Matrice singulière</strong> : la transformation écrase le plan sur une ligne
                  </p>
                </div>
              ) : det < 0 ? (
                <div className="p-3 bg-orange-50 rounded-lg border border-orange-200">
                  <p className="text-[9px] text-orange-700 leading-relaxed">
                    ↻ <strong>Orientation inversée</strong> : la transformation retourne le plan
                  </p>
                </div>
              ) : (
                <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                  <p className="text-[9px] text-green-700 leading-relaxed">
                    ✓ <strong>Orientation préservée</strong> : la transformation garde l'orientation
                  </p>
                </div>
              )}

              <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-[9px] text-blue-700 leading-relaxed">
                  <strong>Aire finale = |det(A)| × aire initiale</strong>
                </p>
                <p className="text-[9px] text-blue-600 mt-1">
                  Carré unitaire (1×1) → Aire = {Math.abs(det).toFixed(3)}
                </p>
              </div>
            </div>
          </section>

          {/* Matrice */}
          <section className="space-y-4">
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-zinc-500">
              Matrice A
            </h3>
            <div className="bg-zinc-50 p-4 rounded-xl border border-zinc-200">
              <div className="grid grid-cols-2 gap-2">
                {currentMatrix.map((row, i) => row.map((val, j) => (
                  <input
                    key={`${i}-${j}`}
                    type="number"
                    step="0.1"
                    value={val.toFixed(2)}
                    className="w-full h-10 text-center bg-white border border-zinc-200 rounded-md outline-none font-mono text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all"
                    onChange={(e) => updateMatrixCell(i, j, parseFloat(e.target.value) || 0)}
                  />
                )))}
              </div>
            </div>

            {/* Formule */}
            <div className="p-3 bg-zinc-50 rounded-lg border border-zinc-200">
              <p className="text-[9px] text-zinc-500 uppercase tracking-wider mb-2">Formule</p>
              <p className="font-mono text-xs text-zinc-900">
                det(A) = a×d - b×c
              </p>
              <p className="font-mono text-[10px] text-zinc-600 mt-1">
                = {currentMatrix[0][0].toFixed(2)}×{currentMatrix[1][1].toFixed(2)} - {currentMatrix[0][1].toFixed(2)}×{currentMatrix[1][0].toFixed(2)}
              </p>
            </div>
          </section>

          {/* Section pédagogique */}
          <CollapsibleSection title="Le déterminant expliqué" icon="📐">
            <p className="mb-2">
              Le <strong>déterminant</strong> mesure comment une transformation linéaire change les <strong>aires</strong>.
            </p>
            <ul className="list-disc list-inside space-y-1 mb-2">
              <li>det(A) = 2 → les aires <strong>doublent</strong></li>
              <li>det(A) = 0.5 → les aires sont <strong>divisées par 2</strong></li>
              <li>det(A) = 0 → tout s'écrase sur une <strong>ligne</strong></li>
              <li>det(A) &lt; 0 → l'orientation s'<strong>inverse</strong></li>
            </ul>
            <p className="text-[10px] mt-2 text-zinc-500">
              Déplacez les vecteurs rouges et verts pour voir l'aire du parallélogramme changer !
            </p>
          </CollapsibleSection>

          <FormulaBox title="Formule 2×2" variant="subtle">
            det(A) = a×d - b×c
          </FormulaBox>

          <FormulaBox title="Interprétation géométrique" variant="highlight">
            Aire(transformée) = |det(A)| × Aire(originale)
          </FormulaBox>

          {/* Exemples guidés */}
          <div className="space-y-2">
            <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-2">
              Exemples guidés
            </div>

            <GuidedExample
              title="Aire double (det = 2)"
              description="Les vecteurs s'éloignent, l'aire est multipliée par 2"
              icon="↗️"
              onActivate={() => {
                const newMatrix: Matrix2x2 = [[2, 0], [0, 1]];
                setMatrix(newMatrix);
                setTargetMatrix(newMatrix);
                setAnimationProgress(1);
              }}
            />

            <GuidedExample
              title="Aire divisée (det = 0.5)"
              description="Les vecteurs se rapprochent, l'aire diminue"
              icon="↘️"
              onActivate={() => {
                const newMatrix: Matrix2x2 = [[0.7, 0], [0, 0.7]];
                setMatrix(newMatrix);
                setTargetMatrix(newMatrix);
                setAnimationProgress(1);
              }}
            />

            <GuidedExample
              title="Matrice singulière (det = 0)"
              description="Tout s'écrase sur une ligne, aucune aire"
              icon="⚠️"
              onActivate={() => {
                const newMatrix: Matrix2x2 = [[1, 1], [1, 1]];
                setMatrix(newMatrix);
                setTargetMatrix(newMatrix);
                setAnimationProgress(1);
              }}
            />

            <GuidedExample
              title="Orientation inversée (det < 0)"
              description="Réflexion : le parallélogramme se retourne"
              icon="🔄"
              onActivate={() => {
                const newMatrix: Matrix2x2 = [[1, 0], [0, -1]];
                setMatrix(newMatrix);
                setTargetMatrix(newMatrix);
                setAnimationProgress(1);
              }}
            />
          </div>

          {/* Presets */}
          <section className="space-y-3">
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-zinc-500">
              Exemples
            </h3>
            <div className="space-y-2">
              {Object.entries(PRESETS).map(([key, preset]) => (
                <button
                  key={key}
                  onClick={() => loadPreset(key)}
                  className="w-full px-3 py-2 text-[9px] font-bold uppercase tracking-wider text-left bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50 hover:border-zinc-300 transition-all"
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </section>

          {/* Options */}
          <section className="space-y-3">
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-zinc-500">
              Affichage
            </h3>
            <div className="space-y-2">
              <label className="flex items-center space-x-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showUnitSquare}
                  onChange={(e) => setShowUnitSquare(e.target.checked)}
                  className="w-4 h-4 rounded border-zinc-300"
                />
                <span className="text-xs text-zinc-700">Carré unitaire</span>
              </label>
              <label className="flex items-center space-x-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showParallelogram}
                  onChange={(e) => setShowParallelogram(e.target.checked)}
                  className="w-4 h-4 rounded border-zinc-300"
                />
                <span className="text-xs text-zinc-700">Parallélogramme transformé</span>
              </label>
              <label className="flex items-center space-x-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showGrid}
                  onChange={(e) => setShowGrid(e.target.checked)}
                  className="w-4 h-4 rounded border-zinc-300"
                />
                <span className="text-xs text-zinc-700">Grille complète</span>
              </label>
            </div>
          </section>

          {/* Concept */}
          <section className="space-y-3">
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-zinc-500">
              Interprétation
            </h3>
            <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-200">
              <p className="text-[10px] text-zinc-600 leading-relaxed">
                Le <strong>déterminant</strong> mesure comment une transformation linéaire change les aires.
                Un déterminant de 2 signifie que toutes les aires sont <strong>doublées</strong>.
              </p>
            </div>
          </section>
        </div>

        <div className="p-6 bg-zinc-50 border-t border-zinc-100">
          <button
            onClick={() => loadPreset('identity')}
            className="w-full py-2 text-[10px] font-bold uppercase tracking-wider bg-white border border-zinc-200 rounded-lg hover:bg-zinc-100 transition-all"
          >
            Réinitialiser
          </button>
        </div>
      </aside>

      {/* Main Canvas */}
      <main
        ref={containerRef}
        className="flex-1 relative overflow-hidden bg-[#fefefe] cursor-move"
        onMouseDown={(e) => { setLastMousePos({ x: e.clientX, y: e.clientY }); setIsPanning(true); }}
        onMouseMove={handleMouseMove}
        onMouseUp={() => { setIsPanning(false); setDraggedVector(null); }}
        onMouseLeave={() => { setIsPanning(false); setDraggedVector(null); }}
        onWheel={handleWheel}
      >
        <svg width="100%" height="100%">
          <defs>
            <filter id="paperTexture">
              <feTurbulence type="fractalNoise" baseFrequency="1.2" numOctaves="3" result="noise"/>
              <feColorMatrix in="noise" type="saturate" values="0"/>
              <feComponentTransfer>
                <feFuncA type="discrete" tableValues="0 0 0 0 0 0.005"/>
              </feComponentTransfer>
              <feBlend in="SourceGraphic" in2="noise" mode="multiply"/>
            </filter>

            <pattern id="seyes" width="10000" height="32" patternUnits="userSpaceOnUse">
              <line x1="0" y1="0" x2="10000" y2="0" stroke="#93b4d1" strokeWidth="1.2" />
              <line x1="0" y1="8" x2="10000" y2="8" stroke="#bdd4e8" strokeWidth="0.6" />
              <line x1="0" y1="16" x2="10000" y2="16" stroke="#bdd4e8" strokeWidth="0.6" />
              <line x1="0" y1="24" x2="10000" y2="24" stroke="#bdd4e8" strokeWidth="0.6" />
            </pattern>
          </defs>

          <rect x="0" y="0" width="100%" height="100%" fill="#fefefe" filter="url(#paperTexture)" />
          <rect x="0" y="0" width="100%" height="100%" fill="url(#seyes)" />
          <line x1="50" y1="0" x2="50" y2="100%" stroke="#ff6b6b" strokeWidth="1.5" opacity="0.4" />

          <g transform={`translate(${dimensions.width/2 + viewState.x}, ${dimensions.height/2 + viewState.y})`}>
            {/* Axes */}
            <line x1={project(-5, 0).x} y1={project(-5, 0).y} x2={project(5, 0).x} y2={project(5, 0).y} stroke="#71717a" strokeWidth="1.5" opacity="0.3" />
            <line x1={project(0, -5).x} y1={project(0, -5).y} x2={project(0, 5).x} y2={project(0, 5).y} stroke="#71717a" strokeWidth="1.5" opacity="0.3" />

            {/* Grille de carrés */}
            {showGrid && gridSquares.map((sq, i) => {
              const corners = [
                { x: sq.x, y: sq.y },
                { x: sq.x + 1, y: sq.y },
                { x: sq.x + 1, y: sq.y + 1 },
                { x: sq.x, y: sq.y + 1 },
              ];
              const transformed = corners.map(p => transform(p.x, p.y));
              const points = transformed.map(p => {
                const proj = project(p.x, p.y);
                return `${proj.x},${proj.y}`;
              }).join(' ');

              return (
                <g key={i}>
                  {/* Original */}
                  <polygon
                    points={corners.map(p => {
                      const proj = project(p.x, p.y);
                      return `${proj.x},${proj.y}`;
                    }).join(' ')}
                    fill="none"
                    stroke="#d4d4d8"
                    strokeWidth="0.5"
                    opacity="0.3"
                  />
                  {/* Transformé */}
                  <polygon
                    points={points}
                    fill="#3b82f6"
                    fillOpacity="0.05"
                    stroke="#3b82f6"
                    strokeWidth="0.8"
                    opacity="0.4"
                  />
                </g>
              );
            })}

            {/* Carré unitaire */}
            {showUnitSquare && (
              <polygon
                points={unitSquareCorners.map(p => {
                  const proj = project(p.x, p.y);
                  return `${proj.x},${proj.y}`;
                }).join(' ')}
                fill="#fbbf24"
                fillOpacity="0.3"
                stroke="#f59e0b"
                strokeWidth="2"
              />
            )}

            {/* Parallélogramme transformé */}
            {showParallelogram && (
              <polygon
                points={transformedCorners.map(p => {
                  const proj = project(p.x, p.y);
                  return `${proj.x},${proj.y}`;
                }).join(' ')}
                fill="#2563eb"
                fillOpacity="0.4"
                stroke="#1d4ed8"
                strokeWidth="3"
              />
            )}

            {/* Vecteurs colonnes de la matrice */}
            <g>
              <line
                x1="0"
                y1="0"
                x2={project(currentMatrix[0][0], currentMatrix[1][0]).x}
                y2={project(currentMatrix[0][0], currentMatrix[1][0]).y}
                stroke="#dc2626"
                strokeWidth="3"
                opacity="0.8"
              />
              <line
                x1="0"
                y1="0"
                x2={project(currentMatrix[0][1], currentMatrix[1][1]).x}
                y2={project(currentMatrix[0][1], currentMatrix[1][1]).y}
                stroke="#16a34a"
                strokeWidth="3"
                opacity="0.8"
              />

              {/* Cercles draggables */}
              <circle
                cx={project(currentMatrix[0][0], currentMatrix[1][0]).x}
                cy={project(currentMatrix[0][0], currentMatrix[1][0]).y}
                r={hoveredVector === 0 || draggedVector === 0 ? "9" : "8"}
                fill="#dc2626"
                stroke="white"
                strokeWidth="1.5"
                className="cursor-grab active:cursor-grabbing"
                onMouseDown={(e) => {
                  e.stopPropagation();
                  setDraggedVector(0);
                }}
                onMouseEnter={() => setHoveredVector(0)}
                onMouseLeave={() => setHoveredVector(null)}
              />
              <circle
                cx={project(currentMatrix[0][1], currentMatrix[1][1]).x}
                cy={project(currentMatrix[0][1], currentMatrix[1][1]).y}
                r={hoveredVector === 1 || draggedVector === 1 ? "9" : "8"}
                fill="#16a34a"
                stroke="white"
                strokeWidth="1.5"
                className="cursor-grab active:cursor-grabbing"
                onMouseDown={(e) => {
                  e.stopPropagation();
                  setDraggedVector(1);
                }}
                onMouseEnter={() => setHoveredVector(1)}
                onMouseLeave={() => setHoveredVector(null)}
              />

              <text
                x={project(currentMatrix[0][0], currentMatrix[1][0]).x + 10}
                y={project(currentMatrix[0][0], currentMatrix[1][0]).y}
                className="text-sm fill-red-600 font-bold"
              >
                col₁
              </text>
              <text
                x={project(currentMatrix[0][1], currentMatrix[1][1]).x + 10}
                y={project(currentMatrix[0][1], currentMatrix[1][1]).y}
                className="text-sm fill-green-600 font-bold"
              >
                col₂
              </text>
            </g>

            {/* Origine */}
            <circle cx="0" cy="0" r="3" fill="#18181b" />
          </g>
        </svg>

        {/* Légende */}
        <div className="absolute top-6 left-6 bg-white/90 backdrop-blur-md border border-zinc-200 rounded-xl px-4 py-3 shadow-lg">
          <div className="space-y-2">
            {showUnitSquare && (
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 bg-amber-400 bg-opacity-30 border-2 border-amber-500 rounded"></div>
                <span className="text-[10px] text-zinc-500">Carré unitaire (aire = 1)</span>
              </div>
            )}
            {showParallelogram && (
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 bg-blue-500 bg-opacity-40 border-2 border-blue-700 rounded"></div>
                <span className="text-[10px] text-zinc-500">Transformé (aire = {Math.abs(det).toFixed(3)})</span>
              </div>
            )}
          </div>
        </div>

        {/* Contrôles de zoom */}
        <div className="absolute bottom-6 right-6 bg-white/90 backdrop-blur-md border border-zinc-200 rounded-lg shadow-lg overflow-hidden">
          <button
            onClick={() => setViewState(p => ({ ...p, zoom: Math.min(300, p.zoom * 1.2) }))}
            className="w-10 h-10 flex items-center justify-center border-b border-zinc-200 hover:bg-zinc-50 transition-colors"
          >
            <span className="text-lg font-bold text-zinc-700">+</span>
          </button>
          <div className="w-10 h-10 flex items-center justify-center text-[9px] font-mono text-zinc-500 border-b border-zinc-200">
            {viewState.zoom.toFixed(0)}×
          </div>
          <button
            onClick={() => setViewState(p => ({ ...p, zoom: Math.max(10, p.zoom / 1.2) }))}
            className="w-10 h-10 flex items-center justify-center hover:bg-zinc-50 transition-colors"
          >
            <span className="text-lg font-bold text-zinc-700">−</span>
          </button>
        </div>
      </main>
    </div>
  );
}
