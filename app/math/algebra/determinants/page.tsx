'use client';

import ExperimentSidebar from '@/components/ExperimentSidebar';
import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import FormulaBox from '@/components/pedagogy/FormulaBox';
import GuidedExample from '@/components/pedagogy/GuidedExample';
import {
  AlertTriangle,
  BookOpen,
  Grid3x3,
  Lightbulb,
  RotateCcw,
  Ruler,
  TrendingDown,
  TrendingUp
} from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';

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
  const [showCalculation, setShowCalculation] = useState(true);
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

  // Décomposition du calcul
  const calculation = useMemo(() => {
    const a = currentMatrix[0][0];
    const b = currentMatrix[0][1];
    const c = currentMatrix[1][0];
    const d = currentMatrix[1][1];
    const product1 = a * d;
    const product2 = b * c;

    return { a, b, c, d, product1, product2, det };
  }, [currentMatrix, det]);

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
      {/* Sidebar sobre, redimensionnable et masquable */}
      <ExperimentSidebar
        title="Déterminants"
        storageKey="determinants"
        defaultWidth={340}
        minWidth={280}
        maxWidth={520}
      >
        {/* Déterminant */}
        <ExperimentSidebar.Section title="det(A)">
          <div className="border border-[rgba(30,58,95,0.25)] py-4 text-center">
            <div className={`text-3xl font-mono ${detColor}`} style={{ fontWeight: 700 }}>
              {det.toFixed(3)}
            </div>
          </div>

          <div className="mt-2 space-y-1.5">
            {Math.abs(det) < 0.01 ? (
              <div className="px-2 py-1.5 border-l-2 border-red-600 flex items-start gap-1.5">
                <AlertTriangle size={12} className="text-red-600 mt-0.5 shrink-0" />
                <p className="text-[11px]"><strong>Matrice singulière</strong> — le plan s'écrase sur une ligne.</p>
              </div>
            ) : det < 0 ? (
              <div className="px-2 py-1.5 border-l-2 border-orange-600 flex items-start gap-1.5">
                <RotateCcw size={12} className="text-orange-600 mt-0.5 shrink-0" />
                <p className="text-[11px]"><strong>Orientation inversée</strong> — le plan se retourne.</p>
              </div>
            ) : (
              <div className="px-2 py-1.5 border-l-2 border-green-600 flex items-start gap-1.5">
                <TrendingUp size={12} className="text-green-600 mt-0.5 shrink-0" />
                <p className="text-[11px]"><strong>Orientation préservée</strong>.</p>
              </div>
            )}

            <div className="px-2 py-1.5 border-l-2 border-[var(--color-primary)] flex items-start gap-1.5">
              <Ruler size={12} className="text-[var(--color-primary)] mt-0.5 shrink-0" />
              <div className="text-[11px]">
                <p><strong>Aire = |det(A)|</strong> × aire initiale</p>
                <p className="opacity-70">Carré unitaire → {Math.abs(det).toFixed(3)}</p>
              </div>
            </div>
          </div>
        </ExperimentSidebar.Section>

        {/* Calcul détaillé */}
        {showCalculation && (
          <ExperimentSidebar.Section title="Calcul">
            <div className="border border-[rgba(30,58,95,0.25)] p-3 space-y-2 font-mono text-xs">
              <div>
                <div className="text-[10px] opacity-60 mb-1">Matrice A</div>
                <div className="flex items-center gap-2">
                  <span className="opacity-50">⎡</span>
                  <div className="grid grid-cols-2 gap-x-3 gap-y-0.5">
                    <span className="text-blue-700" style={{ fontWeight: 700 }}>{calculation.a.toFixed(2)}</span>
                    <span className="text-green-700" style={{ fontWeight: 700 }}>{calculation.b.toFixed(2)}</span>
                    <span className="text-purple-700" style={{ fontWeight: 700 }}>{calculation.c.toFixed(2)}</span>
                    <span className="text-orange-700" style={{ fontWeight: 700 }}>{calculation.d.toFixed(2)}</span>
                  </div>
                  <span className="opacity-50">⎤</span>
                </div>
              </div>
              <div className="pt-1.5 border-t border-dashed border-[rgba(30,58,95,0.25)]">
                <div className="text-[10px] opacity-60 mb-0.5">Formule</div>
                <div>det(A) = a·d − b·c</div>
              </div>
              <div className="pt-1.5 border-t border-dashed border-[rgba(30,58,95,0.25)]">
                <div className="text-[10px] opacity-60 mb-0.5">Substitution</div>
                <div>
                  = <span className="text-blue-700">{calculation.a.toFixed(2)}</span> · <span className="text-orange-700">{calculation.d.toFixed(2)}</span> − <span className="text-green-700">{calculation.b.toFixed(2)}</span> · <span className="text-purple-700">{calculation.c.toFixed(2)}</span>
                </div>
                <div className="opacity-80">= {calculation.product1.toFixed(3)} − {calculation.product2.toFixed(3)}</div>
              </div>
              <div className="pt-1.5 border-t border-dashed border-[rgba(30,58,95,0.25)]">
                <div className="text-[10px] opacity-60 mb-0.5">Résultat</div>
                <div className={`text-base ${detColor}`} style={{ fontWeight: 700 }}>
                  = {calculation.det.toFixed(3)}
                </div>
              </div>
            </div>
          </ExperimentSidebar.Section>
        )}

        {/* Matrice */}
        <ExperimentSidebar.Section title="Matrice A">
          <div className="grid grid-cols-2 gap-1.5">
            {currentMatrix.map((row, i) => row.map((val, j) => (
              <input
                key={`${i}-${j}`}
                type="number"
                step="0.1"
                value={val.toFixed(2)}
                className="h-9 px-2 text-center bg-transparent border border-[rgba(30,58,95,0.25)] outline-none font-mono text-sm focus:border-[var(--color-primary)] transition-colors"
                onChange={(e) => updateMatrixCell(i, j, parseFloat(e.target.value) || 0)}
              />
            )))}
          </div>
        </ExperimentSidebar.Section>

        {/* Théorie */}
        <ExperimentSidebar.Section title="Comprendre">
          <CollapsibleSection title="Le déterminant expliqué" icon={BookOpen}>
            <p className="mb-2 text-xs">
              Le <strong>déterminant</strong> mesure comment une transformation linéaire change les <strong>aires</strong>.
            </p>
            <ul className="list-disc list-inside space-y-1 mb-2 text-[11px]">
              <li>det(A) = 2 → les aires <strong>doublent</strong></li>
              <li>det(A) = 0.5 → les aires sont <strong>divisées par 2</strong></li>
              <li>det(A) = 0 → tout s'écrase sur une <strong>ligne</strong></li>
              <li>det(A) &lt; 0 → l'orientation s'<strong>inverse</strong></li>
            </ul>
            <p className="text-[11px] mt-2 opacity-70">
              Déplace les vecteurs pour voir l'aire du parallélogramme changer.
            </p>
          </CollapsibleSection>

          <div className="mt-2">
            <CollapsibleSection title="Propriétés importantes" icon={Lightbulb} defaultOpen={false}>
              <div className="space-y-2 text-[11px]">
                <div className="px-2 py-1 border-l-2 border-[rgba(30,58,95,0.4)]">
                  <div style={{ fontWeight: 700 }}>1. Multiplicativité</div>
                  <div className="font-mono text-[10px]">det(AB) = det(A) × det(B)</div>
                </div>
                <div className="px-2 py-1 border-l-2 border-[rgba(30,58,95,0.4)]">
                  <div style={{ fontWeight: 700 }}>2. Transposition</div>
                  <div className="font-mono text-[10px]">det(Aᵀ) = det(A)</div>
                </div>
                <div className="px-2 py-1 border-l-2 border-[rgba(30,58,95,0.4)]">
                  <div style={{ fontWeight: 700 }}>3. Inverse</div>
                  <div className="font-mono text-[10px]">det(A⁻¹) = 1/det(A)</div>
                </div>
                <div className="px-2 py-1 border-l-2 border-[rgba(30,58,95,0.4)]">
                  <div style={{ fontWeight: 700 }}>4. Permutation de lignes</div>
                  <p className="opacity-70">Échanger deux lignes inverse le signe.</p>
                </div>
                <div className="px-2 py-1 border-l-2 border-[rgba(30,58,95,0.4)]">
                  <div style={{ fontWeight: 700 }}>5. Ligne nulle</div>
                  <p className="opacity-70">Une ligne nulle ⇒ det(A) = 0.</p>
                </div>
              </div>
            </CollapsibleSection>
          </div>

          <div className="mt-2">
            <CollapsibleSection title="Applications" icon={Grid3x3} defaultOpen={false}>
              <div className="space-y-1.5 text-[11px]">
                <div className="px-2 py-1 border-l-2 border-blue-600"><strong>Systèmes linéaires</strong> — det(A) ≠ 0 ⇒ solution unique.</div>
                <div className="px-2 py-1 border-l-2 border-green-600"><strong>Inversibilité</strong> — A inversible ⇔ det(A) ≠ 0.</div>
                <div className="px-2 py-1 border-l-2 border-purple-600"><strong>Aires & volumes</strong> — parallélogramme / parallélépipède.</div>
                <div className="px-2 py-1 border-l-2 border-orange-600"><strong>Valeurs propres</strong> — det(A − λI) = 0.</div>
              </div>
            </CollapsibleSection>
          </div>
        </ExperimentSidebar.Section>

        {/* Formules */}
        <ExperimentSidebar.Section title="Formules">
          <FormulaBox title="Formule 2×2" variant="subtle">
            det(A) = a×d - b×c
          </FormulaBox>
          <div className="mt-2">
            <FormulaBox title="Interprétation géométrique" variant="highlight">
              Aire(transformée) = |det(A)| × Aire(originale)
            </FormulaBox>
          </div>
        </ExperimentSidebar.Section>

        {/* Exemples guidés */}
        <ExperimentSidebar.Section title="Exemples">
          <div className="space-y-2">
            <GuidedExample
              title="Aire double (det = 2)"
              description="Les vecteurs s'éloignent, l'aire double"
              icon={TrendingUp}
              onActivate={() => {
                const newMatrix: Matrix2x2 = [[2, 0], [0, 1]];
                setMatrix(newMatrix);
                setTargetMatrix(newMatrix);
                setAnimationProgress(1);
              }}
            />
            <GuidedExample
              title="Aire divisée (det ≈ 0.5)"
              description="Les vecteurs se rapprochent"
              icon={TrendingDown}
              onActivate={() => {
                const newMatrix: Matrix2x2 = [[0.7, 0], [0, 0.7]];
                setMatrix(newMatrix);
                setTargetMatrix(newMatrix);
                setAnimationProgress(1);
              }}
            />
            <GuidedExample
              title="Singulière (det = 0)"
              description="Tout s'écrase sur une ligne"
              icon={AlertTriangle}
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
              icon={RotateCcw}
              onActivate={() => {
                const newMatrix: Matrix2x2 = [[1, 0], [0, -1]];
                setMatrix(newMatrix);
                setTargetMatrix(newMatrix);
                setAnimationProgress(1);
              }}
            />
          </div>
        </ExperimentSidebar.Section>

        {/* Presets */}
        <ExperimentSidebar.Section title="Presets">
          <div className="space-y-1">
            {Object.entries(PRESETS).map(([key, preset]) => (
              <button
                key={key}
                onClick={() => loadPreset(key)}
                className="w-full px-2 py-1.5 text-[11px] text-left border border-[rgba(30,58,95,0.25)] hover:bg-[rgba(30,58,95,0.06)] transition-colors"
                style={{ fontFamily: 'var(--font-pencil)' }}
              >
                {preset.name}
              </button>
            ))}
          </div>
        </ExperimentSidebar.Section>

        {/* Affichage */}
        <ExperimentSidebar.Section title="Affichage">
          <div className="space-y-1.5 text-xs">
            {[
              { label: 'Carré unitaire', checked: showUnitSquare, set: setShowUnitSquare },
              { label: 'Parallélogramme transformé', checked: showParallelogram, set: setShowParallelogram },
              { label: 'Grille complète', checked: showGrid, set: setShowGrid },
              { label: 'Calcul détaillé', checked: showCalculation, set: setShowCalculation },
            ].map(({ label, checked, set }) => (
              <label key={label} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(e) => set(e.target.checked)}
                  className="w-3.5 h-3.5 accent-[var(--color-primary)]"
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </ExperimentSidebar.Section>

        {/* Reset */}
        <ExperimentSidebar.Section noDivider>
          <button
            onClick={() => loadPreset('identity')}
            className="w-full py-1.5 text-xs border border-[rgba(30,58,95,0.25)] hover:bg-[rgba(30,58,95,0.06)] transition-colors flex items-center justify-center gap-1.5"
            style={{ fontFamily: 'var(--font-pencil)' }}
          >
            <RotateCcw size={12} /> Réinitialiser
          </button>
        </ExperimentSidebar.Section>
      </ExperimentSidebar>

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
            {/* Axes avec flèches et labels */}
            <defs>
              <marker id="arrowX" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto" markerUnits="strokeWidth">
                <path d="M0,0 L0,6 L8,3 z" fill="#71717a" opacity="0.5" />
              </marker>
              <marker id="arrowY" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto" markerUnits="strokeWidth">
                <path d="M0,0 L0,6 L8,3 z" fill="#71717a" opacity="0.5" />
              </marker>
            </defs>

            <line
              x1={project(-5, 0).x} y1={project(-5, 0).y}
              x2={project(5, 0).x} y2={project(5, 0).y}
              stroke="#71717a" strokeWidth="2" opacity="0.4"
              markerEnd="url(#arrowX)"
            />
            <line
              x1={project(0, -5).x} y1={project(0, -5).y}
              x2={project(0, 5).x} y2={project(0, 5).y}
              stroke="#71717a" strokeWidth="2" opacity="0.4"
              markerEnd="url(#arrowY)"
            />

            {/* Labels des axes */}
            <text
              x={project(5, 0).x + 15}
              y={project(5, 0).y + 5}
              className="text-xs fill-zinc-600 font-bold"
            >
              x
            </text>
            <text
              x={project(0, 5).x - 10}
              y={project(0, 5).y - 10}
              className="text-xs fill-zinc-600 font-bold"
            >
              y
            </text>

            {/* Marqueurs numériques sur les axes */}
            {[-4, -3, -2, -1, 1, 2, 3, 4].map(i => (
              <g key={`marker-x-${i}`}>
                <line
                  x1={project(i, 0).x} y1={project(i, 0).y - 5}
                  x2={project(i, 0).x} y2={project(i, 0).y + 5}
                  stroke="#71717a" strokeWidth="1" opacity="0.3"
                />
                <text
                  x={project(i, 0).x}
                  y={project(i, 0).y + 20}
                  className="text-[8px] fill-zinc-400 font-mono text-center"
                  textAnchor="middle"
                >
                  {i}
                </text>
              </g>
            ))}
            {[-4, -3, -2, -1, 1, 2, 3, 4].map(i => (
              <g key={`marker-y-${i}`}>
                <line
                  x1={project(0, i).x - 5} y1={project(0, i).y}
                  x2={project(0, i).x + 5} y2={project(0, i).y}
                  stroke="#71717a" strokeWidth="1" opacity="0.3"
                />
                <text
                  x={project(0, i).x - 20}
                  y={project(0, i).y + 4}
                  className="text-[8px] fill-zinc-400 font-mono"
                  textAnchor="middle"
                >
                  {i}
                </text>
              </g>
            ))}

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
              <g>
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

                {/* Annotation de l'aire au centre du carré unitaire */}
                <text
                  x={project(0.5, 0.5).x}
                  y={project(0.5, 0.5).y}
                  className="text-xs fill-amber-900 font-bold"
                  textAnchor="middle"
                >
                  A = 1
                </text>

                {/* Labels des coins du carré unitaire */}
                {unitSquareCorners.map((corner, idx) => {
                  const proj = project(corner.x, corner.y);
                  const offset = 12;
                  return (
                    <text
                      key={`unit-corner-${idx}`}
                      x={proj.x + (corner.x > 0.5 ? offset : -offset)}
                      y={proj.y + (corner.y > 0.5 ? -offset : offset)}
                      className="text-[8px] fill-amber-800 font-mono"
                      textAnchor={corner.x > 0.5 ? "start" : "end"}
                    >
                      ({corner.x}, {corner.y})
                    </text>
                  );
                })}
              </g>
            )}

            {/* Parallélogramme transformé */}
            {showParallelogram && (
              <g>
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

                {/* Labels des coins du parallélogramme */}
                {transformedCorners.map((corner, idx) => {
                  const proj = project(corner.x, corner.y);
                  const offset = 15;
                  return (
                    <text
                      key={`corner-${idx}`}
                      x={proj.x + (idx === 1 || idx === 2 ? offset : -offset)}
                      y={proj.y + (idx === 2 || idx === 3 ? offset : -offset)}
                      className="text-[9px] fill-blue-800 font-mono font-bold"
                      textAnchor={idx === 1 || idx === 2 ? "start" : "end"}
                    >
                      ({corner.x.toFixed(1)}, {corner.y.toFixed(1)})
                    </text>
                  );
                })}

                {/* Annotation de l'aire au centre du parallélogramme */}
                <text
                  x={project(
                    (transformedCorners[0].x + transformedCorners[2].x) / 2,
                    (transformedCorners[0].y + transformedCorners[2].y) / 2
                  ).x}
                  y={project(
                    (transformedCorners[0].x + transformedCorners[2].x) / 2,
                    (transformedCorners[0].y + transformedCorners[2].y) / 2
                  ).y}
                  className="text-sm fill-blue-900 font-bold"
                  textAnchor="middle"
                >
                  A = {Math.abs(det).toFixed(2)}
                </text>
              </g>
            )}

            {/* Vecteurs colonnes de la matrice */}
            <g>
              <defs>
                <marker id="arrowVec1" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto" markerUnits="strokeWidth">
                  <path d="M0,0 L0,6 L9,3 z" fill="#dc2626" />
                </marker>
                <marker id="arrowVec2" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto" markerUnits="strokeWidth">
                  <path d="M0,0 L0,6 L9,3 z" fill="#16a34a" />
                </marker>
              </defs>

              <line
                x1="0"
                y1="0"
                x2={project(currentMatrix[0][0], currentMatrix[1][0]).x}
                y2={project(currentMatrix[0][0], currentMatrix[1][0]).y}
                stroke="#dc2626"
                strokeWidth="4"
                opacity="0.9"
                markerEnd="url(#arrowVec1)"
              />
              <line
                x1="0"
                y1="0"
                x2={project(currentMatrix[0][1], currentMatrix[1][1]).x}
                y2={project(currentMatrix[0][1], currentMatrix[1][1]).y}
                stroke="#16a34a"
                strokeWidth="4"
                opacity="0.9"
                markerEnd="url(#arrowVec2)"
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

              {/* Labels et coordonnées des vecteurs */}
              <g>
                {/* Vecteur 1 (rouge) */}
                <rect
                  x={project(currentMatrix[0][0], currentMatrix[1][0]).x + 12}
                  y={project(currentMatrix[0][0], currentMatrix[1][0]).y - 20}
                  width="80"
                  height="28"
                  rx="4"
                  fill="white"
                  stroke="#dc2626"
                  strokeWidth="1.5"
                  opacity="0.95"
                />
                <text
                  x={project(currentMatrix[0][0], currentMatrix[1][0]).x + 18}
                  y={project(currentMatrix[0][0], currentMatrix[1][0]).y - 10}
                  className="text-[9px] fill-red-700 font-bold"
                >
                  v₁
                </text>
                <text
                  x={project(currentMatrix[0][0], currentMatrix[1][0]).x + 18}
                  y={project(currentMatrix[0][0], currentMatrix[1][0]).y - 1}
                  className="text-[8px] fill-red-600 font-mono"
                >
                  ({currentMatrix[0][0].toFixed(2)}, {currentMatrix[1][0].toFixed(2)})
                </text>

                {/* Vecteur 2 (vert) */}
                <rect
                  x={project(currentMatrix[0][1], currentMatrix[1][1]).x + 12}
                  y={project(currentMatrix[0][1], currentMatrix[1][1]).y - 20}
                  width="80"
                  height="28"
                  rx="4"
                  fill="white"
                  stroke="#16a34a"
                  strokeWidth="1.5"
                  opacity="0.95"
                />
                <text
                  x={project(currentMatrix[0][1], currentMatrix[1][1]).x + 18}
                  y={project(currentMatrix[0][1], currentMatrix[1][1]).y - 10}
                  className="text-[9px] fill-green-700 font-bold"
                >
                  v₂
                </text>
                <text
                  x={project(currentMatrix[0][1], currentMatrix[1][1]).x + 18}
                  y={project(currentMatrix[0][1], currentMatrix[1][1]).y - 1}
                  className="text-[8px] fill-green-600 font-mono"
                >
                  ({currentMatrix[0][1].toFixed(2)}, {currentMatrix[1][1].toFixed(2)})
                </text>
              </g>
            </g>

            {/* Origine avec label */}
            <circle cx="0" cy="0" r="4" fill="#18181b" />
            <text
              x="10"
              y="-10"
              className="text-[9px] fill-zinc-800 font-bold"
            >
              O (0, 0)
            </text>
          </g>
        </svg>

        {/* Légende enrichie */}
        <div className="absolute top-6 left-6 bg-white/95 backdrop-blur-md border border-zinc-200 rounded-xl px-5 py-4 shadow-lg space-y-3">
          <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-2">
            Visualisation
          </div>

          <div className="space-y-2.5">
            {showUnitSquare && (
              <div className="flex items-center space-x-3">
                <div className="w-7 h-7 bg-amber-400 bg-opacity-30 border-2 border-amber-500 rounded"></div>
                <div>
                  <div className="text-[10px] font-bold text-zinc-700">Carré unitaire</div>
                  <div className="text-[8px] text-zinc-500">Aire = 1</div>
                </div>
              </div>
            )}
            {showParallelogram && (
              <div className="flex items-center space-x-3">
                <div className="w-7 h-7 bg-blue-500 bg-opacity-40 border-2 border-blue-700 rounded"></div>
                <div>
                  <div className="text-[10px] font-bold text-zinc-700">Parallélogramme</div>
                  <div className="text-[8px] text-zinc-500">Aire = {Math.abs(det).toFixed(3)}</div>
                </div>
              </div>
            )}

            <div className="pt-2 border-t border-zinc-200">
              <div className="flex items-center space-x-2 mb-1">
                <div className="w-3 h-3 bg-red-600 rounded-full"></div>
                <span className="text-[9px] text-zinc-600">Vecteur v₁ (colonne 1)</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-600 rounded-full"></div>
                <span className="text-[9px] text-zinc-600">Vecteur v₂ (colonne 2)</span>
              </div>
            </div>
          </div>

          {/* Comparaison visuelle des aires */}
          {showUnitSquare && showParallelogram && (
            <div className="pt-3 border-t border-zinc-200">
              <div className="text-[9px] font-bold text-zinc-600 mb-2">Facteur d'échelle</div>
              <div className="space-y-1.5">
                <div className="flex items-center space-x-2">
                  <div className="w-16 h-3 bg-amber-500 rounded"></div>
                  <span className="text-[8px] text-zinc-500 font-mono">1.000</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div
                    className="h-3 bg-blue-600 rounded"
                    style={{ width: `${Math.min(Math.abs(det) * 64, 200)}px` }}
                  ></div>
                  <span className="text-[8px] text-zinc-700 font-mono font-bold">
                    {Math.abs(det).toFixed(3)}
                  </span>
                </div>
              </div>
            </div>
          )}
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
