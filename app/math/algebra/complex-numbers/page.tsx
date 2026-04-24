'use client';

import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import FormulaBox from '@/components/pedagogy/FormulaBox';
import GuidedExample from '@/components/pedagogy/GuidedExample';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Plus, RotateCw, ArrowLeftRight } from 'lucide-react';

export default function ComplexNumbersPage() {
  // --- ÉTAT DU CANVAS ---
  const [viewState, setViewState] = useState({ x: 0, y: 0, zoom: 150 });
  const [isPanning, setIsPanning] = useState(false);
  const [lastMousePos, setLastMousePos] = useState({ x: 0, y: 0 });
  const [operation, setOperation] = useState<'addition' | 'multiplication'>('multiplication');
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  // --- ÉTAT DES VECTEURS (valeurs complexes) ---
  const [z1, setZ1] = useState({ x: 0, y: 1, visible: true, color: '#2563eb' }); // bleu
  const [z2, setZ2] = useState({ x: 0, y: 1, visible: true, color: '#c026d3' }); // fuchsia
  const [draggedPoint, setDraggedPoint] = useState<'z1' | 'z2' | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const updateSize = () => setDimensions({ width: containerRef.current!.clientWidth, height: containerRef.current!.clientHeight });
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  // Calculs dérivés
  const z3 = useMemo(() => {
    if (operation === 'addition') {
      return {
        x: z1.x + z2.x,
        y: z1.y + z2.y,
        color: '#16a34a' // vert
      };
    } else {
      return {
        x: z1.x * z2.x - z1.y * z2.y,
        y: z1.x * z2.y + z1.y * z2.x,
        color: '#ea580c' // orange
      };
    }
  }, [z1, z2, operation]);

  const getAngle = (x: number, y: number) => {
    const angle = Math.atan2(y, x) * (180 / Math.PI);
    return angle;
  };

  const getNorm = (x: number, y: number) => Math.sqrt(x * x + y * y);

  const alpha = useMemo(() => getAngle(z1.x, z1.y), [z1]);
  const beta = useMemo(() => getAngle(z2.x, z2.y), [z2]);
  const gamma = useMemo(() => getAngle(z3.x, z3.y), [z3]);

  const norm1 = useMemo(() => getNorm(z1.x, z1.y), [z1]);
  const norm2 = useMemo(() => getNorm(z2.x, z2.y), [z2]);
  const norm3 = useMemo(() => getNorm(z3.x, z3.y), [z3]);

  // Calculer l'espacement des graduations selon le zoom
  const gridStep = useMemo(() => {
    if (viewState.zoom > 200) return 1;
    if (viewState.zoom > 100) return 2;
    if (viewState.zoom > 50) return 5;
    if (viewState.zoom > 10) return 10;
    if (viewState.zoom > 5) return 20;
    if (viewState.zoom > 1) return 50;
    return 100;
  }, [viewState.zoom]);

  // --- HANDLERS ---
  const handleMouseMove = (e: React.MouseEvent) => {
    if (isPanning) {
      setViewState(prev => ({ 
        ...prev, 
        x: prev.x + (e.clientX - lastMousePos.x), 
        y: prev.y + (e.clientY - lastMousePos.y) 
      }));
      setLastMousePos({ x: e.clientX, y: e.clientY });
    } else if (draggedPoint) {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      
      const mx = (e.clientX - rect.left - dimensions.width / 2 - viewState.x) / viewState.zoom;
      const my = (dimensions.height / 2 + viewState.y - (e.clientY - rect.top)) / viewState.zoom;

      // Snap ultra-fin (0.01) pour un drag fluide et précis
      const roundedX = Math.round(mx * 100) / 100;
      const roundedY = Math.round(my * 100) / 100;

      if (draggedPoint === 'z1') setZ1(prev => ({ ...prev, x: roundedX, y: roundedY }));
      if (draggedPoint === 'z2') setZ2(prev => ({ ...prev, x: roundedX, y: roundedY }));
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    const delta = e.deltaY > 0 ? 0.95 : 1.05; // Zoom plus doux
    const newZoom = Math.max(0.1, Math.min(500, viewState.zoom * delta));
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const mouseX = e.clientX - rect.left - dimensions.width / 2;
    const mouseY = e.clientY - rect.top - dimensions.height / 2;

    setViewState(prev => ({
      ...prev, zoom: newZoom,
      x: mouseX - (mouseX - prev.x) * (newZoom / prev.zoom),
      y: mouseY - (mouseY - prev.y) * (newZoom / prev.zoom)
    }));
  };

  const handleZoomButton = (direction: 'in' | 'out') => {
    const delta = direction === 'in' ? 1.2 : 0.8;
    const newZoom = Math.max(0.1, Math.min(500, viewState.zoom * delta));
    setViewState(prev => ({ ...prev, zoom: newZoom }));
  };

  return (
    <div className="flex h-full bg-white font-sans overflow-hidden select-none">
      <div className="flex flex-1 relative overflow-hidden">
        
        {/* Sidebar UX améliorée */}
        <aside className="w-80 border-r border-gray-200 bg-white flex flex-col z-20">
          {/* Header */}
          <div className="px-5 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-base font-semibold text-gray-900">Nombres complexes</h1>
                <p className="text-xs text-gray-500 mt-0.5">Plan complexe interactif</p>
              </div>
              <button
                onClick={() => {
                  setZ1({ x: 0, y: 1, visible: true, color: '#2563eb' });
                  setZ2({ x: 0, y: 1, visible: true, color: '#c026d3' });
                  setViewState({ x: 0, y: 0, zoom: 150 });
                }}
                className="text-xl text-gray-700 hover:text-gray-900 hover:bg-gray-50 px-2 py-1 rounded transition-all"
              >
              {/* Bouton "Réinitialiser" ("Rejet") */}
              <span>↺</span>
              <span className="sr-only">Réinitialiser</span>
         
              </button>
            </div>
          </div>

          {/* Toggle opération */}
          <div className="px-5 py-3 border-b border-gray-200 bg-gray-50">
            <div className="flex gap-2 bg-white rounded-lg p-1 shadow-sm border border-gray-200">
              <button
                onClick={() => setOperation('addition')}
                className={`flex-1 py-2 text-xs font-medium rounded-md transition-all ${
                  operation === 'addition'
                    ? 'bg-gray-900 text-white shadow-sm'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                Addition
              </button>
              <button
                onClick={() => setOperation('multiplication')}
                className={`flex-1 py-2 text-xs font-medium rounded-md transition-all ${
                  operation === 'multiplication'
                    ? 'bg-gray-900 text-white shadow-sm'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                Multiplication
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto py-4 px-5 space-y-5">

            {/* Section pédagogique */}
            <CollapsibleSection title="Comprendre les nombres complexes" icon={BookOpen}>
              <p className="mb-2">
                Un <strong>nombre complexe</strong> s'écrit <span className="font-mono">z = x + yi</span> où :
              </p>
              <ul className="list-disc list-inside space-y-1 mb-2">
                <li><strong>x</strong> est la partie réelle (axe horizontal)</li>
                <li><strong>y</strong> est la partie imaginaire (axe vertical)</li>
                <li><strong>i² = -1</strong> (unité imaginaire)</li>
              </ul>
              <p>
                Dans le plan, un nombre complexe est un <strong>point</strong> ou un <strong>vecteur</strong> partant de l'origine.
              </p>
            </CollapsibleSection>

            {/* Formules de l'opération en cours */}
            {operation === 'addition' && (
              <FormulaBox title="Addition">
                z₁ + z₂ = (x₁ + x₂) + (y₁ + y₂)i
              </FormulaBox>
            )}
            {operation === 'multiplication' && (
              <>
                <FormulaBox title="Multiplication">
                  z₁ × z₂ = (x₁x₂ - y₁y₂) + (x₁y₂ + x₂y₁)i
                </FormulaBox>
                <FormulaBox title="Forme d'Euler" variant="subtle">
                  e^(iθ) = cos(θ) + i·sin(θ)
                  <div className="mt-1 text-[10px] text-zinc-500">
                    Multiplier deux complexes additionne leurs arguments et multiplie leurs modules.
                  </div>
                </FormulaBox>
              </>
            )}

            {/* Exemples guidés */}
            <div className="space-y-2">
              <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-2">
                Exemples guidés
              </div>

              <GuidedExample
                title="Addition de vecteurs"
                description="Voir comment l'addition forme un parallélogramme"
                icon={Plus}
                onActivate={() => {
                  setOperation('addition');
                  setZ1({ x: 2, y: 1, visible: true, color: '#2563eb' });
                  setZ2({ x: 1, y: 2, visible: true, color: '#c026d3' });
                }}
              />

              <GuidedExample
                title="Rotation par multiplication"
                description="Multiplier par i fait tourner de 90°"
                icon={RotateCw}
                onActivate={() => {
                  setOperation('multiplication');
                  setZ1({ x: 2, y: 0, visible: true, color: '#2563eb' });
                  setZ2({ x: 0, y: 1, visible: true, color: '#c026d3' });
                }}
              />

              <GuidedExample
                title="Homothétie"
                description="Multiplier par un réel change la taille"
                icon={ArrowLeftRight}
                onActivate={() => {
                  setOperation('multiplication');
                  setZ1({ x: 1, y: 1, visible: true, color: '#2563eb' });
                  setZ2({ x: 2, y: 0, visible: true, color: '#c026d3' });
                }}
              />
            </div>

            {/* Variables */}
            <div className="space-y-3">
              {/* z₁ */}
              <div className="group">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: z1.color }}></div>
                  <span className="text-xs font-medium text-gray-700">z₁</span>
                </div>
                <div className="flex items-center gap-1.5 font-mono text-sm bg-gray-50 p-2 rounded-lg border border-gray-200 group-hover:border-gray-300 transition-colors">
                  <input
                    type="number"
                    step="0.1"
                    value={z1.x}
                    onChange={(e) => setZ1({...z1, x: parseFloat(e.target.value) || 0})}
                    className="w-16 px-2 py-1.5 bg-white border border-gray-200 rounded text-center focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none text-xs transition-all"
                  />
                  <span className="text-gray-400 text-xs">+</span>
                  <input
                    type="number"
                    step="0.1"
                    value={z1.y}
                    onChange={(e) => setZ1({...z1, y: parseFloat(e.target.value) || 0})}
                    className="w-16 px-2 py-1.5 bg-white border border-gray-200 rounded text-center focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none text-xs transition-all"
                  />
                  <span className="text-gray-700 text-xs font-medium">i</span>
                </div>
              </div>

              {/* z₂ */}
              <div className="group">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: z2.color }}></div>
                  <span className="text-xs font-medium text-gray-700">z₂</span>
                </div>
                <div className="flex items-center gap-1.5 font-mono text-sm bg-gray-50 p-2 rounded-lg border border-gray-200 group-hover:border-gray-300 transition-colors">
                  <input
                    type="number"
                    step="0.1"
                    value={z2.x}
                    onChange={(e) => setZ2({...z2, x: parseFloat(e.target.value) || 0})}
                    className="w-16 px-2 py-1.5 bg-white border border-gray-200 rounded text-center focus:border-fuchsia-500 focus:ring-1 focus:ring-fuchsia-500 outline-none text-xs transition-all"
                  />
                  <span className="text-gray-400 text-xs">+</span>
                  <input
                    type="number"
                    step="0.1"
                    value={z2.y}
                    onChange={(e) => setZ2({...z2, y: parseFloat(e.target.value) || 0})}
                    className="w-16 px-2 py-1.5 bg-white border border-gray-200 rounded text-center focus:border-fuchsia-500 focus:ring-1 focus:ring-fuchsia-500 outline-none text-xs transition-all"
                  />
                  <span className="text-gray-700 text-xs font-medium">i</span>
                </div>
              </div>

              {/* z₃ - Résultat */}
              <div className="pt-3 mt-1 border-t border-gray-200">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: z3.color }}></div>
                  <span className="text-xs font-medium text-gray-700">
                    z₃ = z₁ {operation === 'addition' ? '+' : '×'} z₂
                  </span>
                </div>
                <div className="bg-gray-900 text-white p-3 rounded-lg">
                  <div className="font-mono text-base font-semibold">
                    {z3.x.toFixed(2)} {z3.y >= 0 ? '+' : ''} {z3.y.toFixed(2)}i
                  </div>
                </div>
              </div>
            </div>

            {/* Propriétés */}
            <div className="space-y-3">
              {/* Modules */}
              <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                <div className="text-xs font-semibold text-gray-700 mb-2.5">Modules</div>
                <div className="space-y-2 text-xs font-mono">
                  <div className="flex items-center justify-between hover:bg-white px-2 py-1.5 rounded transition-colors">
                    <span className="text-gray-600">|z₁|</span>
                    <span className="text-gray-900 font-semibold">{norm1.toFixed(3)}</span>
                  </div>
                  <div className="flex items-center justify-between hover:bg-white px-2 py-1.5 rounded transition-colors">
                    <span className="text-gray-600">|z₂|</span>
                    <span className="text-gray-900 font-semibold">{norm2.toFixed(3)}</span>
                  </div>
                  <div className="flex items-center justify-between hover:bg-white px-2 py-1.5 rounded transition-colors">
                    <span className="text-gray-600">|z₃|</span>
                    <span className="text-gray-900 font-semibold">{norm3.toFixed(3)}</span>
                  </div>
                </div>
              </div>

              {/* Arguments */}
              <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                <div className="text-xs font-semibold text-gray-700 mb-2.5">Arguments</div>
                <div className="space-y-2 text-xs font-mono">
                  <div className="flex items-center justify-between hover:bg-white px-2 py-1.5 rounded transition-colors">
                    <span className="text-gray-600">arg(z₁)</span>
                    <span className="text-gray-900 font-semibold">{alpha.toFixed(1)}°</span>
                  </div>
                  <div className="flex items-center justify-between hover:bg-white px-2 py-1.5 rounded transition-colors">
                    <span className="text-gray-600">arg(z₂)</span>
                    <span className="text-gray-900 font-semibold">{beta.toFixed(1)}°</span>
                  </div>
                  <div className="flex items-center justify-between hover:bg-white px-2 py-1.5 rounded transition-colors">
                    <span className="text-gray-600">arg(z₃)</span>
                    <span className="text-gray-900 font-semibold">{gamma.toFixed(1)}°</span>
                  </div>
                </div>
              </div>

              {/* Théorème */}
              {operation === 'multiplication' && (
                <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
                  <div className="text-xs font-semibold text-blue-900 mb-2">Propriétés</div>
                  <div className="space-y-1 text-xs font-mono text-blue-800">
                    <div className="bg-white/60 px-2 py-1.5 rounded">|z₁ × z₂| = |z₁| × |z₂|</div>
                    <div className="bg-white/60 px-2 py-1.5 rounded">arg(z₁ × z₂) = arg(z₁) + arg(z₂)</div>
                  </div>
                </div>
              )}
            </div>

          </div>
        </aside>

        {/* Zone graphique - Fond cahier blanc */}
        <main
          ref={containerRef}
          className="flex-1 relative overflow-hidden"
          style={{ backgroundColor: '#fefefe' }}
          onMouseDown={(e) => { if(!hovered) { setIsPanning(true); setLastMousePos({ x: e.clientX, y: e.clientY }); } }}
          onMouseMove={handleMouseMove}
          onMouseUp={() => { setIsPanning(false); setDraggedPoint(null); }}
          onWheel={handleWheel}
        >
          <svg width="100%" height="100%" className={`cursor-${isPanning ? 'grabbing' : draggedPoint ? 'grabbing' : 'default'}`}>
            <defs>
              {/* Texture papier subtile */}
              <filter id="paperTexture">
                <feTurbulence type="fractalNoise" baseFrequency="1.2" numOctaves="3" result="noise"/>
                <feColorMatrix in="noise" type="saturate" values="0"/>
                <feComponentTransfer>
                  <feFuncA type="discrete" tableValues="0 0 0 0 0 0.005"/>
                </feComponentTransfer>
                <feBlend in="SourceGraphic" in2="noise" mode="multiply"/>
              </filter>

              {/* Lignes horizontales du cahier (lignes Seyes) */}
              <pattern id="notebookLines" width="10000" height="32" patternUnits="userSpaceOnUse">
                {/* Ligne principale (épaisse et bien visible) */}
                <line x1="0" y1="0" x2="10000" y2="0" stroke="#93b4d1" strokeWidth="1.2" />
                {/* Petites lignes intermédiaires */}
                <line x1="0" y1="8" x2="10000" y2="8" stroke="#bdd4e8" strokeWidth="0.6" />
                <line x1="0" y1="16" x2="10000" y2="16" stroke="#bdd4e8" strokeWidth="0.6" />
                <line x1="0" y1="24" x2="10000" y2="24" stroke="#bdd4e8" strokeWidth="0.6" />
              </pattern>

              {/* Flèches petites (style crayon) */}
              <filter id="shadow">
                <feDropShadow dx="0" dy="0.5" stdDeviation="1" floodOpacity="0.15"/>
              </filter>

              <marker id="arrowhead" markerWidth="6" markerHeight="6" refX="6" refY="3" orient="auto">
                <polygon points="0 0, 6 3, 0 6" fill="currentColor" />
              </marker>
            </defs>

            {/* Fond papier blanc avec texture */}
            <rect x="0" y="0" width="100%" height="100%" fill="#fefefe" filter="url(#paperTexture)" />

            {/* Lignes horizontales du cahier */}
            <rect x="0" y="0" width="100%" height="100%" fill="url(#notebookLines)" />

            {/* Marge rouge à gauche (comme un vrai cahier) */}
            <line x1="50" y1="0" x2="50" y2="100%" stroke="#ff6b6b" strokeWidth="1.5" opacity="0.4" />

            {/* Contenu mathématique */}
            <g transform={`translate(${dimensions.width/2 + viewState.x}, ${dimensions.height/2 + viewState.y})`}>
              {/* Axes - style crayon */}
              <line x1="-10000" y1="0" x2="10000" y2="0" stroke="#4a5568" strokeWidth="1.5" opacity="0.7" />
              <line x1="0" y1="-10000" x2="0" y2="10000" stroke="#4a5568" strokeWidth="1.5" opacity="0.7" />

              {/* Flèches des axes - petites */}
              <polygon points="10000,0 9985,-4 9985,4" fill="#4a5568" opacity="0.7" />
              <polygon points="0,-10000 -4,-9985 4,-9985" fill="#4a5568" opacity="0.7" />

              {/* Graduations adaptatives selon le zoom */}
              {Array.from({ length: 41 }, (_, idx) => (idx - 20) * gridStep).map((i) => {
                if (i === 0) return null; // Pas de graduation à l'origine
                return (
                  <g key={`grad-${i}`}>
                    {/* Graduations axe X */}
                    <line
                      x1={i * viewState.zoom} y1="-5"
                      x2={i * viewState.zoom} y2="5"
                      stroke="#6b7280" strokeWidth="1" opacity="0.6"
                    />
                    <text
                      x={i * viewState.zoom}
                      y="18"
                      className="text-[11px] font-mono select-none"
                      fill="#6b7280"
                      textAnchor="middle"
                      opacity="0.7"
                    >
                      {i}
                    </text>

                    {/* Graduations axe Y */}
                    <line
                      x1="-5" y1={-i * viewState.zoom}
                      x2="5" y2={-i * viewState.zoom}
                      stroke="#6b7280" strokeWidth="1" opacity="0.6"
                    />
                    <text
                      x="-18"
                      y={-i * viewState.zoom + 4}
                      className="text-[11px] font-mono select-none"
                      fill="#6b7280"
                      textAnchor="middle"
                      opacity="0.7"
                    >
                      {i}
                    </text>
                  </g>
                );
              })}

              {/* Origine O */}
              <text
                x="-15"
                y="18"
                className="text-xs font-mono select-none"
                fill="#6b7280"
                opacity="0.7"
              >
                O
              </text>

              {/* Cercle unitaire - tracé au compas */}
              <circle cx="0" cy="0" r={viewState.zoom} stroke="#0891b2" strokeWidth="1.5" fill="none" opacity="0.6" />

              {/* Arc pour l'angle de z₁ (rayon 0.22) */}
              {z1.visible && alpha !== 0 && (
                <g opacity="0.8">
                  <path
                    d={`M ${viewState.zoom * 0.22} 0 A ${viewState.zoom * 0.22} ${viewState.zoom * 0.22} 0 ${Math.abs(alpha) > 180 ? 1 : 0} ${alpha > 0 ? 0 : 1} ${Math.cos(alpha * Math.PI / 180) * viewState.zoom * 0.22} ${-Math.sin(alpha * Math.PI / 180) * viewState.zoom * 0.22}`}
                    stroke={z1.color}
                    strokeWidth="2"
                    fill="none"
                    strokeDasharray="4 2"
                  />
                  <text
                    x={Math.cos((alpha / 2) * Math.PI / 180) * viewState.zoom * 0.28}
                    y={-Math.sin((alpha / 2) * Math.PI / 180) * viewState.zoom * 0.28}
                    className="text-[10px] font-mono font-semibold"
                    fill={z1.color}
                    textAnchor="middle"
                  >
                    {alpha.toFixed(0)}°
                  </text>
                </g>
              )}

              {/* Arc pour l'angle de z₂ (rayon 0.34) */}
              {z2.visible && beta !== 0 && (
                <g opacity="0.8">
                  <path
                    d={`M ${viewState.zoom * 0.34} 0 A ${viewState.zoom * 0.34} ${viewState.zoom * 0.34} 0 ${Math.abs(beta) > 180 ? 1 : 0} ${beta > 0 ? 0 : 1} ${Math.cos(beta * Math.PI / 180) * viewState.zoom * 0.34} ${-Math.sin(beta * Math.PI / 180) * viewState.zoom * 0.34}`}
                    stroke={z2.color}
                    strokeWidth="2"
                    fill="none"
                    strokeDasharray="4 2"
                  />
                  <text
                    x={Math.cos((beta / 2) * Math.PI / 180) * viewState.zoom * 0.4}
                    y={-Math.sin((beta / 2) * Math.PI / 180) * viewState.zoom * 0.4}
                    className="text-[10px] font-mono font-semibold"
                    fill={z2.color}
                    textAnchor="middle"
                  >
                    {beta.toFixed(0)}°
                  </text>
                </g>
              )}

              {/* Vecteur z₁ - Style crayon */}
              {z1.visible && (
                <g>
                  <line x1="0" y1="0" x2={z1.x * viewState.zoom} y2={-z1.y * viewState.zoom}
                    stroke={z1.color} strokeWidth={hovered === 'z1' || draggedPoint === 'z1' ? "2.5" : "2"}
                    markerEnd="url(#arrowhead)" style={{color: z1.color}}
                    opacity="0.9" />

                  <circle
                    cx={z1.x * viewState.zoom} cy={-z1.y * viewState.zoom}
                    r={hovered === 'z1' || draggedPoint === 'z1' ? "5" : "4"}
                    fill={z1.color}
                    stroke="white"
                    strokeWidth="1.5"
                    className="cursor-grab active:cursor-grabbing"
                    onMouseDown={(e) => { e.stopPropagation(); setDraggedPoint('z1'); }}
                    onMouseEnter={() => setHovered('z1')} onMouseLeave={() => setHovered(null)}
                  />
                  <text x={z1.x * viewState.zoom + 10} y={-z1.y * viewState.zoom - 10}
                    className="text-xs font-mono select-none" fill={z1.color}>
                    z₁
                  </text>

                  {/* Label module |z₁| au milieu du vecteur (hover/drag) */}
                  {(hovered === 'z1' || draggedPoint === 'z1') && norm1 > 0.1 && (
                    <text
                      x={(z1.x * viewState.zoom) / 2 - 6}
                      y={-(z1.y * viewState.zoom) / 2 - 8}
                      className="text-[10px] font-mono font-bold select-none"
                      fill={z1.color}
                    >
                      |z₁|={norm1.toFixed(2)}
                    </text>
                  )}
                </g>
              )}

              {/* Vecteur z₂ - Style crayon */}
              {z2.visible && (
                <g>
                  <line x1="0" y1="0" x2={z2.x * viewState.zoom} y2={-z2.y * viewState.zoom}
                    stroke={z2.color} strokeWidth={hovered === 'z2' || draggedPoint === 'z2' ? "2.5" : "2"}
                    markerEnd="url(#arrowhead)" style={{color: z2.color}}
                    opacity="0.9" />

                  <circle
                    cx={z2.x * viewState.zoom} cy={-z2.y * viewState.zoom}
                    r={hovered === 'z2' || draggedPoint === 'z2' ? "5" : "4"}
                    fill={z2.color}
                    stroke="white"
                    strokeWidth="1.5"
                    className="cursor-grab active:cursor-grabbing"
                    onMouseDown={(e) => { e.stopPropagation(); setDraggedPoint('z2'); }}
                    onMouseEnter={() => setHovered('z2')} onMouseLeave={() => setHovered(null)}
                  />
                  <text x={z2.x * viewState.zoom + 10} y={-z2.y * viewState.zoom - 10}
                    className="text-xs font-mono select-none" fill={z2.color}>
                    z₂
                  </text>

                  {/* Label module |z₂| au milieu du vecteur (hover/drag) */}
                  {(hovered === 'z2' || draggedPoint === 'z2') && norm2 > 0.1 && (
                    <text
                      x={(z2.x * viewState.zoom) / 2 - 6}
                      y={-(z2.y * viewState.zoom) / 2 - 8}
                      className="text-[10px] font-mono font-bold select-none"
                      fill={z2.color}
                    >
                      |z₂|={norm2.toFixed(2)}
                    </text>
                  )}
                </g>
              )}

              {/* Construction géométrique */}
              {operation === 'addition' && z1.visible && z2.visible && (
                <g opacity="0.25">
                  <line x1={z1.x * viewState.zoom} y1={-z1.y * viewState.zoom}
                    x2={z3.x * viewState.zoom} y2={-z3.y * viewState.zoom}
                    stroke={z2.color} strokeWidth="1" strokeDasharray="3 2" />
                  <line x1={z2.x * viewState.zoom} y1={-z2.y * viewState.zoom}
                    x2={z3.x * viewState.zoom} y2={-z3.y * viewState.zoom}
                    stroke={z1.color} strokeWidth="1" strokeDasharray="3 2" />
                </g>
              )}

              {/* Vecteur z₃ (résultat) */}
              <g opacity="0.9">
                <line x1="0" y1="0" x2={z3.x * viewState.zoom} y2={-z3.y * viewState.zoom}
                  stroke={z3.color} strokeWidth="2.5" markerEnd="url(#arrowhead)"
                  style={{color: z3.color}} />
                <circle cx={z3.x * viewState.zoom} cy={-z3.y * viewState.zoom} r="4"
                  fill={z3.color} stroke="white" strokeWidth="1.5" />
                <text x={z3.x * viewState.zoom + 10} y={-z3.y * viewState.zoom - 10}
                  className="text-xs font-mono select-none" fill={z3.color}>
                  z₃
                </text>
              </g>

            </g>
          </svg>

          {/* Boutons de zoom */}
          <div className="absolute bottom-6 right-6 flex flex-col gap-2">
            <button
              onClick={() => handleZoomButton('in')}
              className="w-10 h-10 bg-white border border-gray-300 rounded-lg shadow-sm hover:bg-gray-50 hover:shadow-md transition-all flex items-center justify-center text-gray-700 font-semibold text-lg"
              title="Zoom avant"
            >
              +
            </button>
            <button
              onClick={() => handleZoomButton('out')}
              className="w-10 h-10 bg-white border border-gray-300 rounded-lg shadow-sm hover:bg-gray-50 hover:shadow-md transition-all flex items-center justify-center text-gray-700 font-semibold text-lg"
              title="Zoom arrière"
            >
              −
            </button>
            <div className="mt-1 px-2 py-1 bg-white border border-gray-200 rounded text-[10px] font-mono text-gray-600 text-center">
              {viewState.zoom.toFixed(1)}×
            </div>
          </div>

          {/* Indicateur de coordonnées pendant le drag */}
          {draggedPoint && (
            <div className="absolute top-6 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white px-4 py-2 rounded-lg shadow-lg">
              <div className="text-xs font-mono">
                <span className="font-semibold">{draggedPoint === 'z1' ? 'z₁' : 'z₂'}</span>
                {' = '}
                <span className="text-blue-300">
                  {(draggedPoint === 'z1' ? z1.x : z2.x).toFixed(2)}
                </span>
                {' + '}
                <span className="text-blue-300">
                  {(draggedPoint === 'z1' ? z1.y : z2.y).toFixed(2)}
                </span>
                <span className="text-blue-200">i</span>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
