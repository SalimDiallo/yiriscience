'use client';

import ExperimentSidebar from '@/components/ExperimentSidebar';
import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import FormulaBox from '@/components/pedagogy/FormulaBox';
import GuidedExample from '@/components/pedagogy/GuidedExample';
import { RotateCcw } from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';

type Matrix = number[][];

export default function MatricesPage() {
  // --- ÉTAT ---
  const [matrixSize, setMatrixSize] = useState<2 | 3>(2);
  const [viewMode, setViewMode] = useState<'2D' | '3D'>('2D');
  const [matrixA, setMatrixA] = useState<Matrix>([[1, 0, 0], [0, 1, 0], [0, 0, 1]]);
  const [matrixB, setMatrixB] = useState<Matrix>([[1.2, 0.2, 0.1], [-0.3, 1.1, 0.2], [0.1, 0.2, 1]]);
  const [viewState, setViewState] = useState({ x: 0, y: 0, zoom: 120, rotX: -0.4, rotY: 0.6 });
  const [isPanning, setIsPanning] = useState(false);
  const [lastMousePos, setLastMousePos] = useState({ x: 0, y: 0 });
  const [activeCell, setActiveCell] = useState<{ r: number, c: number } | null>(null);
  const [visibleLayers, setVisibleLayers] = useState({ A: true, B: true, C: true });
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [draggedVector, setDraggedVector] = useState<{ matrix: 'A' | 'B', col: number } | null>(null);
  const [hoveredVector, setHoveredVector] = useState<{ matrix: 'A' | 'B', col: number } | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const updateSize = () => setDimensions({ width: containerRef.current!.clientWidth, height: containerRef.current!.clientHeight });
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  // --- CALCULS ---
  const matrixC = useMemo(() => {
    const size = 3; // On travaille toujours sur du 3x3 en interne pour simplifier
    const result = Array(3).fill(0).map(() => Array(3).fill(0));
    for (let i = 0; i < size; i++) {
      for (let j = 0; j < size; j++) {
        let sum = 0;
        for (let k = 0; k < size; k++) {
          sum += matrixA[i][k] * matrixB[k][j];
        }
        result[i][j] = sum;
      }
    }
    return result;
  }, [matrixA, matrixB]);

  // --- MOTEUR DE PROJECTION ---
  const project = (x: number, y: number, z: number) => {
    if (viewMode === '2D') return { x: x * viewState.zoom, y: -y * viewState.zoom };
    // Projection 3D
    let nx = x * Math.cos(viewState.rotY) + z * Math.sin(viewState.rotY);
    let nz = -x * Math.sin(viewState.rotY) + z * Math.cos(viewState.rotY);
    let ny = y * Math.cos(viewState.rotX) - nz * Math.sin(viewState.rotX);
    return { x: nx * viewState.zoom, y: -ny * viewState.zoom };
  };

  // --- HELPERS DESSIN ---
  const renderParallelogram = (m: Matrix, color: string, opacity: number) => {
    if (matrixSize === 2) {
      const p0 = project(0, 0, 0);
      const p1 = project(m[0][0], m[1][0], 0);
      const p2 = project(m[0][0] + m[0][1], m[1][0] + m[1][1], 0);
      const p3 = project(m[0][1], m[1][1], 0);
      return <path d={`M ${p0.x} ${p0.y} L ${p1.x} ${p1.y} L ${p2.x} ${p2.y} L ${p3.x} ${p3.y} Z`} fill={color} opacity={opacity} />;
    }

    const v1 = [m[0][0], m[1][0], m[2][0]];
    const v2 = [m[0][1], m[1][1], m[2][1]];
    const v3 = [m[0][2], m[1][2], m[2][2]];
    const faces = [
      [ [0,0,0], v1, [v1[0]+v2[0], v1[1]+v2[1], v1[2]+v2[2]], v2 ],
      [ v3, [v3[0]+v1[0], v3[1]+v1[1], v3[2]+v1[2]], [v3[0]+v1[0]+v2[0], v3[1]+v1[1]+v2[1], v3[2]+v1[2]+v2[2]], [v3[0]+v2[0], v3[1]+v2[1], v3[2]+v2[2]] ],
      [ [0,0,0], v1, [v1[0]+v3[0], v1[1]+v3[1], v1[2]+v3[2]], v3 ],
      [ v2, [v2[0]+v1[0], v2[1]+v1[1], v2[2]+v1[2]], [v2[0]+v1[0]+v3[0], v2[1]+v1[1]+v3[1], v2[2]+v1[2]+v3[2]], [v2[0]+v3[0], v2[1]+v3[1], v2[2]+v3[2]] ],
      [ [0,0,0], v2, [v2[0]+v3[0], v2[1]+v3[1], v2[2]+v3[2]], v3 ],
      [ v1, [v1[0]+v2[0], v1[1]+v2[1], v1[2]+v2[2]], [v1[0]+v2[0]+v3[0], v1[1]+v2[1]+v3[1], v1[2]+v2[2]+v3[2]], [v1[0]+v3[0], v1[1]+v3[1], v1[2]+v3[2]] ]
    ];
    return (
      <g>
        {faces.map((f, i) => {
          const pts = f.map(p => project(p[0], p[1], p[2]));
          return <path key={i} d={`M ${pts[0].x} ${pts[0].y} L ${pts[1].x} ${pts[1].y} L ${pts[2].x} ${pts[2].y} L ${pts[3].x} ${pts[3].y} Z`} fill={color} opacity={opacity / 2} stroke={color} strokeWidth="0.5" strokeOpacity={opacity} />;
        })}
      </g>
    );
  };

  // --- HANDLERS ---
  const handleMouseMove = (e: React.MouseEvent) => {
    if (isPanning && !draggedVector) {
      if (viewMode === '3D') {
        setViewState(prev => ({ 
          ...prev, 
          rotY: prev.rotY + (e.clientX - lastMousePos.x) * 0.01,
          rotX: prev.rotX + (e.clientY - lastMousePos.y) * 0.01
        }));
      } else {
        setViewState(prev => ({ ...prev, x: prev.x + (e.clientX - lastMousePos.x), y: prev.y + (e.clientY - lastMousePos.y) }));
      }
      setLastMousePos({ x: e.clientX, y: e.clientY });
    } else if (draggedVector) {
      const dx = (e.clientX - lastMousePos.x) / viewState.zoom;
      const dy = (e.clientY - lastMousePos.y) / viewState.zoom;

      if (viewMode === '2D') {
        // En 2D, mapping direct (absolu)
        const rect = containerRef.current?.getBoundingClientRect();
        if (!rect) return;
        const mx = (e.clientX - rect.left - dimensions.width / 2 - viewState.x) / viewState.zoom;
        const my = (dimensions.height / 2 + viewState.y - (e.clientY - rect.top)) / viewState.zoom;
        const roundedX = Math.round(mx * 10) / 10;
        const roundedY = Math.round(my * 10) / 10;
        
        const targetM = draggedVector.matrix === 'A' ? matrixA : matrixB;
        const newM = targetM.map(r => [...r]);
        newM[0][draggedVector.col] = roundedX;
        newM[1][draggedVector.col] = roundedY;
        if (draggedVector.matrix === 'A') setMatrixA(newM); else setMatrixB(newM);
      } else {
        // En 3D, mapping incrémental (delta)
        // Heuristique simple de dé-projection :
        const dX = dx * Math.cos(viewState.rotY);
        const dY = -dy * Math.cos(viewState.rotX);
        const dZ = dx * Math.sin(viewState.rotY);

        const targetM = draggedVector.matrix === 'A' ? matrixA : matrixB;
        const newM = targetM.map(r => [...r]);
        newM[0][draggedVector.col] += dX;
        newM[1][draggedVector.col] += dY;
        if (matrixSize === 3) newM[2][draggedVector.col] += dZ;
        
        if (draggedVector.matrix === 'A') setMatrixA(newM); else setMatrixB(newM);
      }
      setLastMousePos({ x: e.clientX, y: e.clientY });
    }
  };

  return (
    <div className="flex h-full bg-[#fefefe] font-sans overflow-hidden select-none text-zinc-900">
      {/* Sidebar sobre, redimensionnable et masquable */}
      <ExperimentSidebar
        title="Produit matriciel"
        storageKey="matrices"
        defaultWidth={340}
        minWidth={280}
        maxWidth={520}
      >
        {/* Mode + dimension */}
        <ExperimentSidebar.Section title="Espace">
          <div className="flex border border-[rgba(30,58,95,0.25)]">
            <button
              onClick={() => setViewMode('2D')}
              className={`flex-1 py-1.5 text-xs transition-colors ${viewMode === '2D' ? 'bg-[var(--color-primary)] text-white' : 'hover:bg-[rgba(30,58,95,0.06)]'}`}
              style={{ fontFamily: 'var(--font-pencil)', fontWeight: 700 }}
            >
              Plan 2D
            </button>
            <button
              onClick={() => setViewMode('3D')}
              className={`flex-1 py-1.5 text-xs transition-colors border-l border-[rgba(30,58,95,0.25)] ${viewMode === '3D' ? 'bg-[var(--color-primary)] text-white' : 'hover:bg-[rgba(30,58,95,0.06)]'}`}
              style={{ fontFamily: 'var(--font-pencil)', fontWeight: 700 }}
            >
              Espace 3D
            </button>
          </div>
          <div className="mt-2 flex border border-[rgba(30,58,95,0.25)]">
            <button
              onClick={() => setMatrixSize(2)}
              className={`flex-1 py-1.5 text-xs transition-colors ${matrixSize === 2 ? 'bg-[var(--color-primary)] text-white' : 'hover:bg-[rgba(30,58,95,0.06)]'}`}
              style={{ fontFamily: 'var(--font-pencil)', fontWeight: 700 }}
            >
              2×2
            </button>
            <button
              onClick={() => setMatrixSize(3)}
              className={`flex-1 py-1.5 text-xs transition-colors border-l border-[rgba(30,58,95,0.25)] ${matrixSize === 3 ? 'bg-[var(--color-primary)] text-white' : 'hover:bg-[rgba(30,58,95,0.06)]'}`}
              style={{ fontFamily: 'var(--font-pencil)', fontWeight: 700 }}
            >
              3×3
            </button>
          </div>
        </ExperimentSidebar.Section>

        {/* Matrice A */}
        <ExperimentSidebar.Section>
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-2">
              <span className="inline-block w-2 h-2 bg-blue-500" />
              <span className="text-sm" style={{ fontFamily: 'var(--font-pencil)', fontWeight: 700 }}>Matrice A</span>
            </div>
            <button
              onClick={() => setVisibleLayers(p => ({ ...p, A: !p.A }))}
              className={`text-[10px] uppercase ${visibleLayers.A ? 'text-blue-600' : 'opacity-40'}`}
            >
              {visibleLayers.A ? 'Visible' : 'Masqué'}
            </button>
          </div>
          <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${matrixSize}, 1fr)` }}>
            {matrixA.slice(0, matrixSize).map((row, i) => row.slice(0, matrixSize).map((val, j) => (
              <input
                key={`a-${i}-${j}`}
                type="number"
                step="0.1"
                value={val}
                className={`h-8 px-1 text-center bg-transparent border outline-none font-mono text-[11px] transition-colors ${activeCell?.r === i ? 'border-blue-500' : 'border-[rgba(30,58,95,0.25)]'} focus:border-[var(--color-primary)]`}
                onChange={(e) => {
                  const newM = matrixA.map(r => [...r]);
                  newM[i][j] = parseFloat(e.target.value) || 0;
                  setMatrixA(newM);
                }}
              />
            )))}
          </div>
        </ExperimentSidebar.Section>

        {/* Matrice B */}
        <ExperimentSidebar.Section>
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-2">
              <span className="inline-block w-2 h-2 bg-fuchsia-500" />
              <span className="text-sm" style={{ fontFamily: 'var(--font-pencil)', fontWeight: 700 }}>Matrice B</span>
            </div>
            <button
              onClick={() => setVisibleLayers(p => ({ ...p, B: !p.B }))}
              className={`text-[10px] uppercase ${visibleLayers.B ? 'text-fuchsia-600' : 'opacity-40'}`}
            >
              {visibleLayers.B ? 'Visible' : 'Masqué'}
            </button>
          </div>
          <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${matrixSize}, 1fr)` }}>
            {matrixB.slice(0, matrixSize).map((row, i) => row.slice(0, matrixSize).map((val, j) => (
              <input
                key={`b-${i}-${j}`}
                type="number"
                step="0.1"
                value={val}
                className={`h-8 px-1 text-center bg-transparent border outline-none font-mono text-[11px] transition-colors ${activeCell?.c === j ? 'border-fuchsia-500' : 'border-[rgba(30,58,95,0.25)]'} focus:border-[var(--color-primary)]`}
                onChange={(e) => {
                  const newM = matrixB.map(r => [...r]);
                  newM[i][j] = parseFloat(e.target.value) || 0;
                  setMatrixB(newM);
                }}
              />
            )))}
          </div>
        </ExperimentSidebar.Section>

        {/* Résultat C */}
        <ExperimentSidebar.Section>
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-2">
              <span className="inline-block w-2 h-2 bg-zinc-900" />
              <span className="text-sm" style={{ fontFamily: 'var(--font-pencil)', fontWeight: 700 }}>C = A × B</span>
            </div>
            <button
              onClick={() => setVisibleLayers(p => ({ ...p, C: !p.C }))}
              className={`text-[10px] uppercase ${visibleLayers.C ? '' : 'opacity-40'}`}
            >
              {visibleLayers.C ? 'Visible' : 'Masqué'}
            </button>
          </div>
          <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${matrixSize}, 1fr)` }}>
            {matrixC.slice(0, matrixSize).map((row, i) => row.slice(0, matrixSize).map((val, j) => (
              <button
                key={`c-${i}-${j}`}
                onClick={() => setActiveCell(activeCell?.r === i && activeCell?.c === j ? null : { r: i, c: j })}
                className={`h-9 flex items-center justify-center font-mono text-[11px] border transition-colors ${activeCell?.r === i && activeCell?.c === j ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)]' : 'border-[rgba(30,58,95,0.25)] hover:bg-[rgba(30,58,95,0.06)]'}`}
                style={{ fontWeight: 700 }}
              >
                {val.toFixed(2)}
              </button>
            )))}
          </div>
        </ExperimentSidebar.Section>

        {/* Théorie */}
        <ExperimentSidebar.Section title="Comprendre">
          <CollapsibleSection title="Le produit matriciel" defaultOpen={false}>
            <p className="mb-3 text-xs">
              Le produit <strong>C = A × B</strong> se calcule en multipliant chaque <strong>ligne de A</strong> par chaque <strong>colonne de B</strong>.
            </p>
            <FormulaBox variant="highlight" title="Formule générale">
              C[i,j] = Σ A[i,k] × B[k,j]
            </FormulaBox>
            <p className="mt-3 text-xs">
              C[i,j] est le produit scalaire de la <strong>ligne i de A</strong> et la <strong>colonne j de B</strong>.
            </p>
            <div className="mt-3 px-2 py-1.5 border-l-2 border-amber-500 text-[11px]">
              ⚠ <strong>Non-commutativité</strong> : A × B ≠ B × A
            </div>
          </CollapsibleSection>
        </ExperimentSidebar.Section>

        {/* Exemples guidés */}
        <ExperimentSidebar.Section title="Exemples">
          <div className="space-y-2">
            <GuidedExample
              title="Rotation 90°"
              description="Rotation anti-horaire dans le plan"
              onActivate={() => {
                setMatrixA([[0, -1, 0], [1, 0, 0], [0, 0, 1]]);
                setMatrixB([[1, 0, 0], [0, 1, 0], [0, 0, 1]]);
                setMatrixSize(2);
              }}
            />
            <GuidedExample
              title="Mise à l'échelle"
              description="2× horizontal, 1.5× vertical"
              onActivate={() => {
                setMatrixA([[2, 0, 0], [0, 1.5, 0], [0, 0, 1]]);
                setMatrixB([[1, 0, 0], [0, 1, 0], [0, 0, 1]]);
                setMatrixSize(2);
              }}
            />
            <GuidedExample
              title="Réflexion horizontale"
              description="Miroir selon l'axe vertical"
              onActivate={() => {
                setMatrixA([[-1, 0, 0], [0, 1, 0], [0, 0, 1]]);
                setMatrixB([[1, 0, 0], [0, 1, 0], [0, 0, 1]]);
                setMatrixSize(2);
              }}
            />
            <GuidedExample
              title="Transformation composée"
              description="Rotation puis mise à l'échelle (non-commutatif)"
              onActivate={() => {
                setMatrixA([[0, -1, 0], [1, 0, 0], [0, 0, 1]]);
                setMatrixB([[2, 0, 0], [0, 1.5, 0], [0, 0, 1]]);
                setMatrixSize(2);
              }}
            />
          </div>
        </ExperimentSidebar.Section>

        {/* Reset */}
        <ExperimentSidebar.Section noDivider>
          <button
            onClick={() => {
              setMatrixA([[1, 0, 0], [0, 1, 0], [0, 0, 1]]);
              setMatrixB([[1, 0, 0], [0, 1, 0], [0, 0, 1]]);
            }}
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
        className="flex-1 relative overflow-hidden bg-[#fefefe]"
        onMouseDown={(e) => { setLastMousePos({ x: e.clientX, y: e.clientY }); setIsPanning(true); }}
        onMouseMove={handleMouseMove}
        onMouseUp={() => { setIsPanning(false); setDraggedVector(null); }}
        onMouseLeave={() => { setIsPanning(false); setDraggedVector(null); }}
        onWheel={(e) => setViewState(p => ({ ...p, zoom: Math.max(10, Math.min(500, p.zoom * (e.deltaY > 0 ? 0.95 : 1.05))) }))}
      >
        <svg width="100%" height="100%">
          <defs>
            <filter id="paperTexture"><feTurbulence type="fractalNoise" baseFrequency="1.2" numOctaves="3" result="noise"/><feColorMatrix in="noise" type="saturate" values="0"/><feComponentTransfer><feFuncA type="discrete" tableValues="0 0 0 0 0 0.005"/></feComponentTransfer><feBlend in="SourceGraphic" in2="noise" mode="multiply"/></filter>
            <pattern id="seyes" width="10000" height="32" patternUnits="userSpaceOnUse"><line x1="0" y1="0" x2="10000" y2="0" stroke="#93b4d1" strokeWidth="1.2" /><line x1="0" y1="8" x2="10000" y2="8" stroke="#bdd4e8" strokeWidth="0.6" /><line x1="0" y1="16" x2="10000" y2="16" stroke="#bdd4e8" strokeWidth="0.6" /><line x1="0" y1="24" x2="10000" y2="24" stroke="#bdd4e8" strokeWidth="0.6" /></pattern>
            <marker id="arr-blue" markerWidth="6" markerHeight="6" refX="6" refY="3" orient="auto"><polygon points="0 0, 6 3, 0 6" fill="#3b82f6" /></marker>
            <marker id="arr-fuchsia" markerWidth="6" markerHeight="6" refX="6" refY="3" orient="auto"><polygon points="0 0, 6 3, 0 6" fill="#d946ef" /></marker>
            <marker id="arr-zinc" markerWidth="6" markerHeight="6" refX="6" refY="3" orient="auto"><polygon points="0 0, 6 3, 0 6" fill="#18181b" /></marker>
          </defs>

          <rect x="0" y="0" width="100%" height="100%" fill="#fefefe" filter="url(#paperTexture)" />
          <rect x="0" y="0" width="100%" height="100%" fill="url(#seyes)" />
          <line x1="50" y1="0" x2="50" y2="100%" stroke="#ff6b6b" strokeWidth="1.5" opacity="0.4" />

          <g transform={`translate(${dimensions.width/2 + (viewMode === '2D' ? viewState.x : 0)}, ${dimensions.height/2 + (viewMode === '2D' ? viewState.y : 0)})`}>
            {/* Surfaces */}
            {visibleLayers.B && renderParallelogram(matrixB, "#d946ef", 0.08)}
            {visibleLayers.A && renderParallelogram(matrixA, "#3b82f6", 0.08)}
            {visibleLayers.C && renderParallelogram(matrixC, "#18181b", 0.12)}

            {/* Axes */}
            <g opacity="0.3">
              <line x1={project(-100,0,0).x} y1={project(-100,0,0).y} x2={project(100,0,0).x} y2={project(100,0,0).y} stroke="#4a5568" strokeWidth="1" />
              <line x1={project(0,-100,0).x} y1={project(0,-100,0).y} x2={project(0,100,0).x} y2={project(0,100,0).y} stroke="#4a5568" strokeWidth="1" />
              {viewMode === '3D' && <line x1={project(0,0,-100).x} y1={project(0,0,-100).y} x2={project(0,0,100).x} y2={project(0,0,100).y} stroke="#4a5568" strokeWidth="1" />}
            </g>

            {/* Vecteurs B */}
            {visibleLayers.B && (
              <g>
                {[0, 1, 2].slice(0, matrixSize).map(col => {
                  const p = project(matrixB[0][col], matrixB[1][col], matrixB[2][col]);
                  const isActive = (hoveredVector?.matrix === 'B' && hoveredVector.col === col) || (draggedVector?.matrix === 'B' && draggedVector.col === col);
                  return (
                    <g key={`b-v-${col}`}>
                      <line x1="0" y1="0" x2={p.x} y2={p.y} stroke="#d946ef" strokeWidth={isActive ? "2" : "1.5"} markerEnd="url(#arr-fuchsia)" opacity="0.6" />
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r={isActive ? "6" : "5"}
                        fill="#d946ef"
                        stroke="white"
                        strokeWidth="1.5"
                        className="cursor-grab active:cursor-grabbing"
                        onMouseDown={(e) => { e.stopPropagation(); setLastMousePos({x: e.clientX, y: e.clientY}); setDraggedVector({ matrix: 'B', col }); }}
                        onMouseEnter={() => setHoveredVector({ matrix: 'B', col })}
                        onMouseLeave={() => setHoveredVector(null)}
                      />
                      <text x={p.x + 8} y={p.y + 12} className="text-[10px] font-mono font-bold fill-fuchsia-600 select-none">
                        b{['₁', '₂', '₃'][col]}
                      </text>
                    </g>
                  );
                })}
              </g>
            )}

            {/* Vecteurs A */}
            {visibleLayers.A && (
              <g>
                {[0, 1, 2].slice(0, matrixSize).map(col => {
                  const p = project(matrixA[0][col], matrixA[1][col], matrixA[2][col]);
                  const isActive = (hoveredVector?.matrix === 'A' && hoveredVector.col === col) || (draggedVector?.matrix === 'A' && draggedVector.col === col);
                  return (
                    <g key={`a-v-${col}`}>
                      <line x1="0" y1="0" x2={p.x} y2={p.y} stroke="#3b82f6" strokeWidth={isActive ? "2" : "1.5"} markerEnd="url(#arr-blue)" opacity="0.6" />
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r={isActive ? "6" : "5"}
                        fill="#3b82f6"
                        stroke="white"
                        strokeWidth="1.5"
                        className="cursor-grab active:cursor-grabbing"
                        onMouseDown={(e) => { e.stopPropagation(); setLastMousePos({x: e.clientX, y: e.clientY}); setDraggedVector({ matrix: 'A', col }); }}
                        onMouseEnter={() => setHoveredVector({ matrix: 'A', col })}
                        onMouseLeave={() => setHoveredVector(null)}
                      />
                      <text x={p.x + 8} y={p.y - 6} className="text-[10px] font-mono font-bold fill-blue-600 select-none">
                        a{['₁', '₂', '₃'][col]}
                      </text>
                    </g>
                  );
                })}
              </g>
            )}

            {/* Vecteurs C */}
            {visibleLayers.C && (
              <g>
                {[0, 1, 2].slice(0, matrixSize).map(col => {
                  const p = project(matrixC[0][col], matrixC[1][col], matrixC[2][col]);
                  return (
                    <g key={`c-v-${col}`}>
                      <line x1="0" y1="0" x2={p.x} y2={p.y} stroke="#18181b" strokeWidth="2.5" markerEnd="url(#arr-zinc)" />
                      <text x={p.x + 5} y={p.y - 5} className="text-[10px] font-bold fill-zinc-600">{['i\'', 'j\'', 'k\''][col]}</text>
                    </g>
                  );
                })}
              </g>
            )}

            <text x="-12" y="16" className="text-[11px] font-mono fill-zinc-400">O</text>
          </g>
        </svg>

        {/* HUD de Contrôle */}
        <div className="absolute top-6 left-1/2 transform -translate-x-1/2 flex items-center bg-white/80 backdrop-blur-md border border-zinc-100 rounded-full px-4 py-1.5 shadow-sm space-x-4">
           <button onClick={() => setVisibleLayers(p => ({...p, A: !p.A}))} className={`flex items-center space-x-2 px-2 py-0.5 rounded-full transition-all ${visibleLayers.A ? 'bg-blue-50' : 'opacity-30'}`}>
             <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
             <span className="text-[9px] font-bold text-blue-700 uppercase tracking-widest">Matrice A</span>
           </button>
           <div className="text-zinc-300 text-xs">×</div>
           <button onClick={() => setVisibleLayers(p => ({...p, B: !p.B}))} className={`flex items-center space-x-2 px-2 py-0.5 rounded-full transition-all ${visibleLayers.B ? 'bg-fuchsia-50' : 'opacity-30'}`}>
             <div className="w-1.5 h-1.5 rounded-full bg-fuchsia-500"></div>
             <span className="text-[9px] font-bold text-fuchsia-700 uppercase tracking-widest">Matrice B</span>
           </button>
           <div className="text-zinc-300 text-xs">=</div>
           <button onClick={() => setVisibleLayers(p => ({...p, C: !p.C}))} className={`flex items-center space-x-2 px-2 py-0.5 rounded-full transition-all ${visibleLayers.C ? 'bg-zinc-100' : 'opacity-30'}`}>
             <div className="w-1.5 h-1.5 rounded-full bg-zinc-900"></div>
             <span className="text-[9px] font-bold text-zinc-900 uppercase tracking-widest">Résultat C</span>
           </button>
        </div>
      </main>
    </div>
  );
}
