'use client';

import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import FormulaBox from '@/components/pedagogy/FormulaBox';
import GuidedExample from '@/components/pedagogy/GuidedExample';
import React, { useEffect, useMemo, useRef, useState } from 'react';

type Matrix2x2 = [[number, number], [number, number]];
type Complex = { re: number, im: number };

// Calcul des valeurs propres d'une matrice 2×2
function computeEigenvalues(m: Matrix2x2): { lambda1: Complex, lambda2: Complex } {
  const a = m[0][0];
  const b = m[0][1];
  const c = m[1][0];
  const d = m[1][1];

  const trace = a + d;
  const det = a * d - b * c;
  const discriminant = trace * trace - 4 * det;

  if (discriminant >= 0) {
    const sqrtDisc = Math.sqrt(discriminant);
    return {
      lambda1: { re: (trace + sqrtDisc) / 2, im: 0 },
      lambda2: { re: (trace - sqrtDisc) / 2, im: 0 },
    };
  } else {
    const sqrtDisc = Math.sqrt(-discriminant);
    return {
      lambda1: { re: trace / 2, im: sqrtDisc / 2 },
      lambda2: { re: trace / 2, im: -sqrtDisc / 2 },
    };
  }
}

// Calcul des vecteurs propres (pour les valeurs propres réelles uniquement)
function computeEigenvector(m: Matrix2x2, lambda: number): { x: number, y: number } | null {
  const a = m[0][0] - lambda;
  const b = m[0][1];
  const c = m[1][0];
  const d = m[1][1] - lambda;

  // Choisir la ligne qui donne le meilleur vecteur
  if (Math.abs(b) > 0.001) {
    const x = 1;
    const y = -a / b;
    const norm = Math.sqrt(x * x + y * y);
    return { x: x / norm, y: y / norm };
  } else if (Math.abs(c) > 0.001) {
    const x = -d / c;
    const y = 1;
    const norm = Math.sqrt(x * x + y * y);
    return { x: x / norm, y: y / norm };
  }
  return null;
}

const PRESETS: { [key: string]: { matrix: Matrix2x2, name: string } } = {
  identity: { name: 'Identité', matrix: [[1, 0], [0, 1]] },
  diagonal: { name: 'Diagonale', matrix: [[2, 0], [0, 0.5]] },
  rotation: { name: 'Rotation 45°', matrix: [[Math.cos(Math.PI/4), -Math.sin(Math.PI/4)], [Math.sin(Math.PI/4), Math.cos(Math.PI/4)]] },
  shear: { name: 'Cisaillement', matrix: [[1, 1], [0, 1]] },
  symmetric: { name: 'Symétrique', matrix: [[2, 1], [1, 2]] },
  reflection: { name: 'Réflexion', matrix: [[0, 1], [1, 0]] },
};

export default function EigenvaluesPage() {
  const [matrix, setMatrix] = useState<Matrix2x2>([[2, 1], [1, 2]]);
  const [viewState, setViewState] = useState({ x: 0, y: 0, zoom: 100 });
  const [isPanning, setIsPanning] = useState(false);
  const [lastMousePos, setLastMousePos] = useState({ x: 0, y: 0 });
  const [showAllVectors, setShowAllVectors] = useState(true);
  const [showEigenvectors, setShowEigenvectors] = useState(true);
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

  // Calculs
  const eigenvalues = useMemo(() => computeEigenvalues(matrix), [matrix]);
  const hasRealEigenvalues = eigenvalues.lambda1.im === 0 && eigenvalues.lambda2.im === 0;
  const trace = matrix[0][0] + matrix[1][1];
  const det = matrix[0][0] * matrix[1][1] - matrix[0][1] * matrix[1][0];
  const discriminant = trace * trace - 4 * det;

  const eigenvector1 = useMemo(() => {
    if (!hasRealEigenvalues) return null;
    return computeEigenvector(matrix, eigenvalues.lambda1.re);
  }, [matrix, eigenvalues, hasRealEigenvalues]);

  const eigenvector2 = useMemo(() => {
    if (!hasRealEigenvalues) return null;
    return computeEigenvector(matrix, eigenvalues.lambda2.re);
  }, [matrix, eigenvalues, hasRealEigenvalues]);

  // Transformation
  const transform = (x: number, y: number) => ({
    x: matrix[0][0] * x + matrix[0][1] * y,
    y: matrix[1][0] * x + matrix[1][1] * y,
  });

  // Projection
  const project = (x: number, y: number) => ({
    x: x * viewState.zoom,
    y: -y * viewState.zoom,
  });

  // Vecteurs unitaires à afficher
  const unitVectors = useMemo(() => {
    const vectors: { x: number, y: number, angle: number }[] = [];
    const count = 24;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * 2 * Math.PI;
      vectors.push({
        x: Math.cos(angle),
        y: Math.sin(angle),
        angle: angle * (180 / Math.PI),
      });
    }
    return vectors;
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

      const newMatrix: Matrix2x2 = matrix.map(row => [...row]) as Matrix2x2;
      newMatrix[0][draggedVector] = roundedX;
      newMatrix[1][draggedVector] = roundedY;
      setMatrix(newMatrix);
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    const delta = e.deltaY > 0 ? 0.95 : 1.05;
    setViewState(prev => ({ ...prev, zoom: Math.max(10, Math.min(300, prev.zoom * delta)) }));
  };

  const updateMatrixCell = (i: number, j: number, value: number) => {
    const newMatrix: Matrix2x2 = matrix.map(row => [...row]) as Matrix2x2;
    newMatrix[i][j] = value;
    setMatrix(newMatrix);
  };

  const loadPreset = (key: string) => {
    setMatrix(PRESETS[key].matrix);
  };

  const formatComplex = (c: Complex): string => {
    if (Math.abs(c.im) < 0.001) {
      return c.re.toFixed(3);
    }
    return `${c.re.toFixed(2)} ${c.im >= 0 ? '+' : ''}${c.im.toFixed(2)}i`;
  };

  return (
    <div className="flex h-full bg-[#fefefe] font-sans overflow-hidden select-none">
      {/* Sidebar */}
      <aside className="w-80 border-r border-zinc-200 bg-white flex flex-col z-20 shadow-xl overflow-hidden">
        <div className="px-6 py-8 border-b border-zinc-100 bg-zinc-50/50">
          <h1 className="text-lg font-bold text-zinc-900 tracking-tight uppercase italic mb-2">
            Valeurs Propres
          </h1>
          <p className="text-[9px] text-zinc-400 leading-relaxed">
            Découvrez les vecteurs qui conservent leur direction lors d'une transformation
          </p>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
          {/* Matrice */}
          <section className="space-y-4">
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-zinc-500">
              Matrice A
            </h3>
            <div className="bg-zinc-50 p-4 rounded-xl border border-zinc-200">
              <div className="grid grid-cols-2 gap-2">
                {matrix.map((row, i) => row.map((val, j) => (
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
          </section>

          {/* Section pédagogique */}
          <CollapsibleSection title="Qu'est-ce qu'une valeur propre ?">
            <p className="mb-2">
              Un <strong>vecteur propre</strong> est un vecteur qui ne change que d'<strong>échelle</strong> lors de la transformation (pas de rotation).
            </p>
            <p className="mb-2">
              L'équation fondamentale : <span className="font-mono font-bold">A·v = λ·v</span>
            </p>
            <ul className="list-disc list-inside space-y-1 mb-2">
              <li><strong>v</strong> : vecteur propre (direction invariante)</li>
              <li><strong>λ</strong> : valeur propre (facteur d'échelle)</li>
              <li>Si λ &gt; 1 : le vecteur s'<strong>étire</strong></li>
              <li>Si 0 &lt; λ &lt; 1 : le vecteur se <strong>compresse</strong></li>
              <li>Si λ &lt; 0 : le vecteur s'<strong>inverse</strong></li>
            </ul>
            <p className="text-[10px] mt-2 text-zinc-500">
              Observez le cercle de vecteurs : les vecteurs propres restent dans leur direction !
            </p>
          </CollapsibleSection>

          {hasRealEigenvalues ? (
            <>
              <FormulaBox title="Équation caractéristique" variant="highlight">
                det(A - λI) = 0
              </FormulaBox>
              <FormulaBox title="Formule 2×2 appliquée" variant="subtle">
                λ = (tr ± √Δ) / 2
                <div className="mt-2 text-[10px] text-zinc-600 font-normal text-left space-y-0.5">
                  <div>tr(A) = {trace.toFixed(2)}, det(A) = {det.toFixed(2)}</div>
                  <div>Δ = tr² - 4·det = {discriminant.toFixed(2)}</div>
                </div>
              </FormulaBox>
            </>
          ) : (
            <div className="p-3 bg-orange-50 rounded-lg border border-orange-200">
              <div className="text-[10px] font-bold text-orange-700 mb-1">⚠️ VALEURS PROPRES COMPLEXES</div>
              <p className="text-[10px] text-orange-600 leading-relaxed">
                Cette matrice représente une <strong>rotation pure</strong>. Les vecteurs propres sont complexes (non visibles dans le plan réel).
              </p>
            </div>
          )}

          {hasRealEigenvalues && (
            <div className="grid grid-cols-2 gap-2">
              <div className="p-2 bg-blue-50 rounded-lg border border-blue-200">
                <div className="text-[8px] text-blue-600 mb-1">VALEUR PROPRE λ₁</div>
                <div className="font-mono text-sm font-bold text-blue-900">
                  {eigenvalues.lambda1.re.toFixed(3)}
                </div>
              </div>
              <div className="p-2 bg-fuchsia-50 rounded-lg border border-fuchsia-200">
                <div className="text-[8px] text-fuchsia-600 mb-1">VALEUR PROPRE λ₂</div>
                <div className="font-mono text-sm font-bold text-fuchsia-900">
                  {eigenvalues.lambda2.re.toFixed(3)}
                </div>
              </div>
            </div>
          )}

          {/* Exemples guidés */}
          <div className="space-y-2">
            <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-2">
              Exemples guidés
            </div>

            <GuidedExample
              title="Matrice diagonale"
              description="Vecteurs de base sont vecteurs propres (λ₁=2, λ₂=0.5)"
              onActivate={() => setMatrix([[2, 0], [0, 0.5]])}
            />

            <GuidedExample
              title="Matrice symétrique"
              description="Toujours des valeurs propres réelles (λ₁=3, λ₂=1)"
              onActivate={() => setMatrix([[2, 1], [1, 2]])}
            />

            <GuidedExample
              title="Rotation pure"
              description="Valeurs propres complexes, aucun vecteur propre réel"
              onActivate={() => {
                const angle = Math.PI / 4;
                setMatrix([
                  [Math.cos(angle), -Math.sin(angle)],
                  [Math.sin(angle), Math.cos(angle)]
                ]);
              }}
            />

            <GuidedExample
              title="Cisaillement"
              description="Un seul vecteur propre (direction horizontale)"
              onActivate={() => setMatrix([[1, 1], [0, 1]])}
            />
          </div>

          {/* Valeurs propres */}
          <section className="space-y-4">
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-zinc-500">
              Valeurs propres (λ)
            </h3>
            <div className="space-y-3">
              <div className="bg-gradient-to-r from-blue-50 to-blue-100/50 p-4 rounded-xl border border-blue-200">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] text-blue-600 uppercase tracking-wider font-bold">λ₁</span>
                  <span className="font-mono text-sm font-bold text-blue-900">
                    {formatComplex(eigenvalues.lambda1)}
                  </span>
                </div>
              </div>
              <div className="bg-gradient-to-r from-fuchsia-50 to-fuchsia-100/50 p-4 rounded-xl border border-fuchsia-200">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] text-fuchsia-600 uppercase tracking-wider font-bold">λ₂</span>
                  <span className="font-mono text-sm font-bold text-fuchsia-900">
                    {formatComplex(eigenvalues.lambda2)}
                  </span>
                </div>
              </div>
            </div>

            {hasRealEigenvalues ? (
              <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                <p className="text-[9px] text-green-700 leading-relaxed">
                  ✓ Valeurs propres réelles : les vecteurs propres sont visibles sur le plan
                </p>
              </div>
            ) : (
              <div className="p-3 bg-orange-50 rounded-lg border border-orange-200">
                <p className="text-[9px] text-orange-700 leading-relaxed">
                  ⚠ Valeurs propres complexes : pas de vecteurs propres réels (rotation)
                </p>
              </div>
            )}
          </section>

          {/* Presets */}
          <section className="space-y-3">
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-zinc-500">
              Exemples
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(PRESETS).map(([key, preset]) => (
                <button
                  key={key}
                  onClick={() => loadPreset(key)}
                  className="px-3 py-2 text-[9px] font-bold uppercase tracking-wider bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50 hover:border-zinc-300 transition-all"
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
                  checked={showAllVectors}
                  onChange={(e) => setShowAllVectors(e.target.checked)}
                  className="w-4 h-4 rounded border-zinc-300"
                />
                <span className="text-xs text-zinc-700">Tous les vecteurs</span>
              </label>
              <label className="flex items-center space-x-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showEigenvectors}
                  onChange={(e) => setShowEigenvectors(e.target.checked)}
                  className="w-4 h-4 rounded border-zinc-300"
                  disabled={!hasRealEigenvalues}
                />
                <span className={`text-xs ${hasRealEigenvalues ? 'text-zinc-700' : 'text-zinc-400'}`}>
                  Vecteurs propres
                </span>
              </label>
            </div>
          </section>

          {/* Explication */}
          <section className="space-y-3">
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-zinc-500">
              Concept
            </h3>
            <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-200">
              <p className="text-[10px] text-zinc-600 leading-relaxed">
                Un <strong>vecteur propre</strong> est un vecteur qui ne change que d'échelle (pas de rotation)
                lors de la transformation. La <strong>valeur propre</strong> λ est le facteur d'échelle :
                <span className="font-mono block mt-2 text-zinc-900">A·v = λ·v</span>
              </p>
            </div>
          </section>
        </div>

        <div className="p-6 bg-zinc-50 border-t border-zinc-100">
          <button
            onClick={() => loadPreset('symmetric')}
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

            <marker id="arr-gray" markerWidth="6" markerHeight="6" refX="6" refY="3" orient="auto">
              <polygon points="0 0, 6 3, 0 6" fill="#a1a1aa" />
            </marker>
            <marker id="arr-blue" markerWidth="8" markerHeight="8" refX="8" refY="4" orient="auto">
              <polygon points="0 0, 8 4, 0 8" fill="#2563eb" />
            </marker>
            <marker id="arr-fuchsia" markerWidth="8" markerHeight="8" refX="8" refY="4" orient="auto">
              <polygon points="0 0, 8 4, 0 8" fill="#c026d3" />
            </marker>
            <marker id="arr-green" markerWidth="6" markerHeight="6" refX="6" refY="3" orient="auto">
              <polygon points="0 0, 6 3, 0 6" fill="#16a34a" />
            </marker>
          </defs>

          <rect x="0" y="0" width="100%" height="100%" fill="#fefefe" filter="url(#paperTexture)" />
          <rect x="0" y="0" width="100%" height="100%" fill="url(#seyes)" />
          <line x1="50" y1="0" x2="50" y2="100%" stroke="#ff6b6b" strokeWidth="1.5" opacity="0.4" />

          <g transform={`translate(${dimensions.width/2 + viewState.x}, ${dimensions.height/2 + viewState.y})`}>
            {/* Axes */}
            <line x1={project(-6, 0).x} y1={project(-6, 0).y} x2={project(6, 0).x} y2={project(6, 0).y} stroke="#71717a" strokeWidth="1.5" opacity="0.3" />
            <line x1={project(0, -6).x} y1={project(0, -6).y} x2={project(0, 6).x} y2={project(0, 6).y} stroke="#71717a" strokeWidth="1.5" opacity="0.3" />

            {/* Cercle unitaire */}
            <circle cx="0" cy="0" r={viewState.zoom} stroke="#d4d4d8" strokeWidth="1" fill="none" opacity="0.3" />

            {/* Vecteurs unitaires et leurs transformés */}
            {showAllVectors && unitVectors.map((v, i) => {
              const t = transform(v.x, v.y);
              const p1 = project(v.x, v.y);
              const p2 = project(t.x, t.y);

              // Vérifier si ce vecteur est proche d'un vecteur propre
              const isNearEigen1 = eigenvector1 && hasRealEigenvalues &&
                Math.abs(Math.abs(v.x * eigenvector1.x + v.y * eigenvector1.y) - 1) < 0.05;
              const isNearEigen2 = eigenvector2 && hasRealEigenvalues &&
                Math.abs(Math.abs(v.x * eigenvector2.x + v.y * eigenvector2.y) - 1) < 0.05;

              if (isNearEigen1 || isNearEigen2) return null; // Ne pas afficher ceux proches des vecteurs propres

              return (
                <g key={i} opacity="0.3">
                  {/* Vecteur original */}
                  <line x1="0" y1="0" x2={p1.x} y2={p1.y} stroke="#71717a" strokeWidth="1" markerEnd="url(#arr-gray)" />
                  {/* Vecteur transformé */}
                  <line x1="0" y1="0" x2={p2.x} y2={p2.y} stroke="#16a34a" strokeWidth="1" markerEnd="url(#arr-green)" />
                </g>
              );
            })}

            {/* Vecteurs propres */}
            {showEigenvectors && hasRealEigenvalues && eigenvector1 && (
              <g>
                {/* Ligne de direction */}
                <line
                  x1={project(-eigenvector1.x * 10, -eigenvector1.y * 10).x}
                  y1={project(-eigenvector1.x * 10, -eigenvector1.y * 10).y}
                  x2={project(eigenvector1.x * 10, eigenvector1.y * 10).x}
                  y2={project(eigenvector1.x * 10, eigenvector1.y * 10).y}
                  stroke="#2563eb"
                  strokeWidth="1"
                  strokeDasharray="4 2"
                  opacity="0.3"
                />
                {/* Vecteur propre original */}
                <line
                  x1="0"
                  y1="0"
                  x2={project(eigenvector1.x, eigenvector1.y).x}
                  y2={project(eigenvector1.x, eigenvector1.y).y}
                  stroke="#2563eb"
                  strokeWidth="3"
                  markerEnd="url(#arr-blue)"
                />
                {/* Vecteur propre transformé */}
                <line
                  x1="0"
                  y1="0"
                  x2={project(eigenvector1.x * eigenvalues.lambda1.re, eigenvector1.y * eigenvalues.lambda1.re).x}
                  y2={project(eigenvector1.x * eigenvalues.lambda1.re, eigenvector1.y * eigenvalues.lambda1.re).y}
                  stroke="#2563eb"
                  strokeWidth="3"
                  markerEnd="url(#arr-blue)"
                  opacity="0.5"
                />
                <text
                  x={project(eigenvector1.x * 1.3, eigenvector1.y * 1.3).x}
                  y={project(eigenvector1.x * 1.3, eigenvector1.y * 1.3).y}
                  className="text-xs fill-blue-600 font-bold"
                >
                  v₁
                </text>
              </g>
            )}

            {showEigenvectors && hasRealEigenvalues && eigenvector2 && (
              <g>
                {/* Ligne de direction */}
                <line
                  x1={project(-eigenvector2.x * 10, -eigenvector2.y * 10).x}
                  y1={project(-eigenvector2.x * 10, -eigenvector2.y * 10).y}
                  x2={project(eigenvector2.x * 10, eigenvector2.y * 10).x}
                  y2={project(eigenvector2.x * 10, eigenvector2.y * 10).y}
                  stroke="#c026d3"
                  strokeWidth="1"
                  strokeDasharray="4 2"
                  opacity="0.3"
                />
                {/* Vecteur propre original */}
                <line
                  x1="0"
                  y1="0"
                  x2={project(eigenvector2.x, eigenvector2.y).x}
                  y2={project(eigenvector2.x, eigenvector2.y).y}
                  stroke="#c026d3"
                  strokeWidth="3"
                  markerEnd="url(#arr-fuchsia)"
                />
                {/* Vecteur propre transformé */}
                <line
                  x1="0"
                  y1="0"
                  x2={project(eigenvector2.x * eigenvalues.lambda2.re, eigenvector2.y * eigenvalues.lambda2.re).x}
                  y2={project(eigenvector2.x * eigenvalues.lambda2.re, eigenvector2.y * eigenvalues.lambda2.re).y}
                  stroke="#c026d3"
                  strokeWidth="3"
                  markerEnd="url(#arr-fuchsia)"
                  opacity="0.5"
                />
                <text
                  x={project(eigenvector2.x * 1.3, eigenvector2.y * 1.3).x}
                  y={project(eigenvector2.x * 1.3, eigenvector2.y * 1.3).y}
                  className="text-xs fill-fuchsia-600 font-bold"
                >
                  v₂
                </text>
              </g>
            )}

            {/* Vecteurs colonnes de la matrice (draggables) */}
            <g opacity="0.6">
              <line
                x1="0"
                y1="0"
                x2={project(matrix[0][0], matrix[1][0]).x}
                y2={project(matrix[0][0], matrix[1][0]).y}
                stroke="#dc2626"
                strokeWidth="2"
                strokeDasharray="4 2"
              />
              <line
                x1="0"
                y1="0"
                x2={project(matrix[0][1], matrix[1][1]).x}
                y2={project(matrix[0][1], matrix[1][1]).y}
                stroke="#16a34a"
                strokeWidth="2"
                strokeDasharray="4 2"
              />

              {/* Cercles draggables */}
              <circle
                cx={project(matrix[0][0], matrix[1][0]).x}
                cy={project(matrix[0][0], matrix[1][0]).y}
                r={hoveredVector === 0 || draggedVector === 0 ? "7" : "6"}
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
                cx={project(matrix[0][1], matrix[1][1]).x}
                cy={project(matrix[0][1], matrix[1][1]).y}
                r={hoveredVector === 1 || draggedVector === 1 ? "7" : "6"}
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
                x={project(matrix[0][0], matrix[1][0]).x + 10}
                y={project(matrix[0][0], matrix[1][0]).y - 5}
                className="text-[10px] fill-red-600 font-bold"
              >
                col₁
              </text>
              <text
                x={project(matrix[0][1], matrix[1][1]).x + 10}
                y={project(matrix[0][1], matrix[1][1]).y - 5}
                className="text-[10px] fill-green-600 font-bold"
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
            <div className="flex items-center space-x-3">
              <div className="w-8 h-0.5 bg-zinc-400"></div>
              <span className="text-[10px] text-zinc-500">Vecteur original</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-8 h-0.5 bg-green-500"></div>
              <span className="text-[10px] text-zinc-500">Vecteur transformé</span>
            </div>
            {hasRealEigenvalues && (
              <>
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-1 bg-blue-500"></div>
                  <span className="text-[10px] text-zinc-500">Vecteur propre λ₁</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-1 bg-fuchsia-500"></div>
                  <span className="text-[10px] text-zinc-500">Vecteur propre λ₂</span>
                </div>
              </>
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
