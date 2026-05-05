'use client';

import ExperimentSidebar from '@/components/ExperimentSidebar';
import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import FormulaBox from '@/components/pedagogy/FormulaBox';
import { BookOpen } from 'lucide-react';
import { useState } from 'react';

type Point = { x: number; y: number };

type TrianglePreset = 'equilateral' | 'isosceles' | 'right' | 'scalene';

export default function TrianglesPage() {
  const [vertexA, setVertexA] = useState<Point>({ x: 200, y: 100 });
  const [vertexB, setVertexB] = useState<Point>({ x: 100, y: 300 });
  const [vertexC, setVertexC] = useState<Point>({ x: 400, y: 280 });
  const [showCentroid, setShowCentroid] = useState(true);
  const [showCircumcircle, setShowCircumcircle] = useState(true);
  const [showMedians, setShowMedians] = useState(false);
  const [showAltitudes, setShowAltitudes] = useState(false);
  const [showIncircle, setShowIncircle] = useState(false);
  const [showAngles, setShowAngles] = useState(false);
  const [draggedVertex, setDraggedVertex] = useState<'A' | 'B' | 'C' | null>(null);
  const [hoveredVertex, setHoveredVertex] = useState<'A' | 'B' | 'C' | null>(null);

  // Presets for different triangle types
  const applyPreset = (preset: TrianglePreset) => {
    const centerX = 300;
    const centerY = 300;
    const size = 150;

    switch (preset) {
      case 'equilateral':
        // Équilatéral (tous les côtés égaux)
        setVertexA({ x: centerX, y: centerY - size });
        setVertexB({ x: centerX - size * Math.sqrt(3) / 2, y: centerY + size / 2 });
        setVertexC({ x: centerX + size * Math.sqrt(3) / 2, y: centerY + size / 2 });
        break;
      case 'isosceles':
        // Isocèle (deux côtés égaux)
        setVertexA({ x: centerX, y: centerY - size });
        setVertexB({ x: centerX - size * 0.7, y: centerY + size * 0.6 });
        setVertexC({ x: centerX + size * 0.7, y: centerY + size * 0.6 });
        break;
      case 'right':
        // Rectangle (angle droit)
        setVertexA({ x: centerX - size * 0.8, y: centerY - size * 0.6 });
        setVertexB({ x: centerX - size * 0.8, y: centerY + size * 0.6 });
        setVertexC({ x: centerX + size * 0.8, y: centerY + size * 0.6 });
        break;
      case 'scalene':
        // Quelconque (tous les côtés différents)
        setVertexA({ x: centerX - size * 0.5, y: centerY - size * 0.8 });
        setVertexB({ x: centerX - size * 0.9, y: centerY + size * 0.5 });
        setVertexC({ x: centerX + size, y: centerY + size * 0.4 });
        break;
    }
  };

  // Calculate triangle properties
  const sideA = Math.sqrt((vertexB.x - vertexC.x) ** 2 + (vertexB.y - vertexC.y) ** 2);
  const sideB = Math.sqrt((vertexA.x - vertexC.x) ** 2 + (vertexA.y - vertexC.y) ** 2);
  const sideC = Math.sqrt((vertexA.x - vertexB.x) ** 2 + (vertexA.y - vertexB.y) ** 2);

  const perimeter = sideA + sideB + sideC;
  const s = perimeter / 2; // semi-perimeter
  const area = Math.sqrt(s * (s - sideA) * (s - sideB) * (s - sideC)); // Heron's formula

  // Angles (in degrees)
  const angleA = Math.acos((sideB ** 2 + sideC ** 2 - sideA ** 2) / (2 * sideB * sideC)) * (180 / Math.PI);
  const angleB = Math.acos((sideA ** 2 + sideC ** 2 - sideB ** 2) / (2 * sideA * sideC)) * (180 / Math.PI);
  const angleC = 180 - angleA - angleB;

  // Centroid (center of gravity)
  const centroid: Point = {
    x: (vertexA.x + vertexB.x + vertexC.x) / 3,
    y: (vertexA.y + vertexB.y + vertexC.y) / 3,
  };

  // Circumcenter and circumradius
  const D = 2 * (vertexA.x * (vertexB.y - vertexC.y) + vertexB.x * (vertexC.y - vertexA.y) + vertexC.x * (vertexA.y - vertexB.y));
  const circumcenter: Point = {
    x: ((vertexA.x ** 2 + vertexA.y ** 2) * (vertexB.y - vertexC.y) +
        (vertexB.x ** 2 + vertexB.y ** 2) * (vertexC.y - vertexA.y) +
        (vertexC.x ** 2 + vertexC.y ** 2) * (vertexA.y - vertexB.y)) / D,
    y: ((vertexA.x ** 2 + vertexA.y ** 2) * (vertexC.x - vertexB.x) +
        (vertexB.x ** 2 + vertexB.y ** 2) * (vertexA.x - vertexC.x) +
        (vertexC.x ** 2 + vertexC.y ** 2) * (vertexB.x - vertexA.x)) / D,
  };
  const circumradius = Math.sqrt((circumcenter.x - vertexA.x) ** 2 + (circumcenter.y - vertexA.y) ** 2);

  // Midpoints for medians
  const midAB: Point = { x: (vertexA.x + vertexB.x) / 2, y: (vertexA.y + vertexB.y) / 2 };
  const midBC: Point = { x: (vertexB.x + vertexC.x) / 2, y: (vertexB.y + vertexC.y) / 2 };
  const midCA: Point = { x: (vertexC.x + vertexA.x) / 2, y: (vertexC.y + vertexA.y) / 2 };

  // Incircle (inscribed circle) and incenter
  const incenter: Point = {
    x: (sideA * vertexA.x + sideB * vertexB.x + sideC * vertexC.x) / perimeter,
    y: (sideA * vertexA.y + sideB * vertexB.y + sideC * vertexC.y) / perimeter,
  };
  const inradius = area / s; // r = A / s

  // Altitudes and feet (orthogonal projections)
  // Foot of altitude from A to BC
  const footA: Point = (() => {
    const dx = vertexC.x - vertexB.x;
    const dy = vertexC.y - vertexB.y;
    const t = ((vertexA.x - vertexB.x) * dx + (vertexA.y - vertexB.y) * dy) / (dx * dx + dy * dy);
    return { x: vertexB.x + t * dx, y: vertexB.y + t * dy };
  })();

  // Foot of altitude from B to AC
  const footB: Point = (() => {
    const dx = vertexC.x - vertexA.x;
    const dy = vertexC.y - vertexA.y;
    const t = ((vertexB.x - vertexA.x) * dx + (vertexB.y - vertexA.y) * dy) / (dx * dx + dy * dy);
    return { x: vertexA.x + t * dx, y: vertexA.y + t * dy };
  })();

  // Foot of altitude from C to AB
  const footC: Point = (() => {
    const dx = vertexB.x - vertexA.x;
    const dy = vertexB.y - vertexA.y;
    const t = ((vertexC.x - vertexA.x) * dx + (vertexC.y - vertexA.y) * dy) / (dx * dx + dy * dy);
    return { x: vertexA.x + t * dx, y: vertexA.y + t * dy };
  })();

  return (
    <div className="flex h-full bg-white overflow-hidden" style={{ color: 'var(--color-foreground)' }}>
      {/* Sidebar sobre, redimensionnable et masquable */}
      <ExperimentSidebar title="Triangles" storageKey="triangles" defaultWidth={340} minWidth={280} maxWidth={520}>
        <ExperimentSidebar.Section title="Propriétés">
          <CollapsibleSection title="Vue d'ensemble" icon={BookOpen} defaultOpen={true}>
            <p className="mb-3">
              Le triangle est un polygone à trois côtés. La somme de ses angles intérieurs vaut toujours 180°.
            </p>
            <FormulaBox variant="highlight" title="Aire (Héron)">
              A = √(s(s-a)(s-b)(s-c))
            </FormulaBox>
            <p className="text-[10px] mt-2" style={{ opacity: 0.7 }}>
              où s = (a+b+c)/2 est le demi-périmètre
            </p>
          </CollapsibleSection>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Presets">
          <div className="grid grid-cols-2 gap-1">
            {[
              { key: 'equilateral' as const, name: 'Équilatéral' },
              { key: 'isosceles' as const, name: 'Isocèle' },
              { key: 'right' as const, name: 'Rectangle' },
              { key: 'scalene' as const, name: 'Quelconque' },
            ].map(({ key, name }) => (
              <button
                key={key}
                onClick={() => applyPreset(key)}
                className="px-2 py-1.5 text-xs border border-[rgba(30,58,95,0.25)] hover:bg-[rgba(30,58,95,0.06)] transition-colors"
                style={{ fontFamily: 'var(--font-pencil)', fontWeight: 700 }}
              >
                {name}
              </button>
            ))}
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Affichage">
          <div className="space-y-1.5 text-xs">
            {[
              { label: 'Centre de gravité', checked: showCentroid, set: setShowCentroid },
              { label: 'Cercle circonscrit', checked: showCircumcircle, set: setShowCircumcircle },
              { label: 'Cercle inscrit', checked: showIncircle, set: setShowIncircle },
              { label: 'Médianes', checked: showMedians, set: setShowMedians },
              { label: 'Hauteurs', checked: showAltitudes, set: setShowAltitudes },
              { label: "Arcs d'angles", checked: showAngles, set: setShowAngles },
            ].map(({ label, checked, set }) => (
              <label key={label} className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={checked} onChange={(e) => set(e.target.checked)} className="w-3.5 h-3.5 accent-[var(--color-primary)]" />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Mesures">
          <div className="space-y-1 text-xs font-mono">
            <div className="text-[11px] uppercase opacity-60" style={{ fontFamily: 'var(--font-pencil)', fontWeight: 700, letterSpacing: '0.05em' }}>Côtés</div>
            <div className="flex justify-between"><span className="opacity-70">a (BC)</span><span>{sideA.toFixed(1)} px</span></div>
            <div className="flex justify-between"><span className="opacity-70">b (AC)</span><span>{sideB.toFixed(1)} px</span></div>
            <div className="flex justify-between"><span className="opacity-70">c (AB)</span><span>{sideC.toFixed(1)} px</span></div>
            <div className="text-[11px] uppercase opacity-60 pt-1.5 mt-1 border-t border-dashed border-[rgba(30,58,95,0.25)]" style={{ fontFamily: 'var(--font-pencil)', fontWeight: 700, letterSpacing: '0.05em' }}>Angles</div>
            <div className="flex justify-between"><span className="opacity-70">∠A</span><span>{angleA.toFixed(1)}°</span></div>
            <div className="flex justify-between"><span className="opacity-70">∠B</span><span>{angleB.toFixed(1)}°</span></div>
            <div className="flex justify-between"><span className="opacity-70">∠C</span><span>{angleC.toFixed(1)}°</span></div>
            <div className="flex justify-between pt-1.5 mt-1 border-t border-dashed border-[rgba(30,58,95,0.25)]"><span className="opacity-70">Somme</span><span style={{ fontWeight: 700 }}>{(angleA + angleB + angleC).toFixed(1)}°</span></div>
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Calculs" noDivider>
          <div className="space-y-1 text-xs font-mono">
            <div className="flex justify-between"><span className="opacity-70">Périmètre</span><span>{perimeter.toFixed(1)} px</span></div>
            <div className="flex justify-between"><span className="opacity-70">Aire</span><span style={{ fontWeight: 700 }}>{area.toFixed(1)} px²</span></div>
            <div className="flex justify-between"><span className="opacity-70">Rayon circonscrit</span><span>{circumradius.toFixed(1)} px</span></div>
          </div>
        </ExperimentSidebar.Section>
      </ExperimentSidebar>

      {/* Main Canvas */}
      <main className="flex-1 relative overflow-hidden flex items-center justify-center" style={{ backgroundColor: 'var(--color-background)' }}>
        <svg className="w-full h-full" viewBox="0 0 600 600" preserveAspectRatio="xMidYMid meet">
          {/* Fond cahier Seyes (lignes horizontales réalistes) */}
          <defs>
            <pattern id="seyes-lines-triangles" width="100" height="32" patternUnits="userSpaceOnUse">
              {/* Lignes intermédiaires (2mm) */}
              <line x1="0" y1="8" x2="100" y2="8" stroke="#e8f1f8" strokeWidth="0.5" />
              <line x1="0" y1="16" x2="100" y2="16" stroke="#e8f1f8" strokeWidth="0.5" />
              <line x1="0" y1="24" x2="100" y2="24" stroke="#e8f1f8" strokeWidth="0.5" />
              {/* Ligne principale (8mm) */}
              <line x1="0" y1="32" x2="100" y2="32" stroke="#d1e3f5" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="600" height="600" fill="#fefefe" />
          <rect width="600" height="600" fill="url(#seyes-lines-triangles)" opacity="0.8" />

          {/* Circumcircle */}
          {showCircumcircle && (
            <>
              <circle
                cx={circumcenter.x}
                cy={circumcenter.y}
                r={circumradius}
                fill="none"
                stroke="var(--color-secondary)"
                strokeWidth="1.5"
                strokeDasharray="4,4"
                opacity="0.5"
                style={{ transition: 'all 0.3s ease' }}
              />
              <circle cx={circumcenter.x} cy={circumcenter.y} r="3" fill="var(--color-secondary)" style={{ transition: 'all 0.3s ease' }} />
              <text x={circumcenter.x + 10} y={circumcenter.y - 10} style={{ fill: 'var(--color-secondary)', fontSize: '11px', fontWeight: 'bold' }}>O</text>
            </>
          )}

          {/* Incircle */}
          {showIncircle && (
            <>
              <circle
                cx={incenter.x}
                cy={incenter.y}
                r={inradius}
                fill="none"
                stroke="#10b981"
                strokeWidth="1.5"
                strokeDasharray="4,4"
                opacity="0.6"
                style={{ transition: 'all 0.3s ease' }}
              />
              <circle cx={incenter.x} cy={incenter.y} r="3" fill="#10b981" style={{ transition: 'all 0.3s ease' }} />
              <text x={incenter.x + 10} y={incenter.y + 15} style={{ fill: '#10b981', fontSize: '11px', fontWeight: 'bold' }}>I</text>
            </>
          )}

          {/* Medians */}
          {showMedians && (
            <>
              <line x1={vertexA.x} y1={vertexA.y} x2={midBC.x} y2={midBC.y} stroke="var(--color-accent)" strokeWidth="1" opacity="0.6" strokeDasharray="3,3" />
              <line x1={vertexB.x} y1={vertexB.y} x2={midCA.x} y2={midCA.y} stroke="var(--color-accent)" strokeWidth="1" opacity="0.6" strokeDasharray="3,3" />
              <line x1={vertexC.x} y1={vertexC.y} x2={midAB.x} y2={midAB.y} stroke="var(--color-accent)" strokeWidth="1" opacity="0.6" strokeDasharray="3,3" />
            </>
          )}

          {/* Altitudes (heights) with feet */}
          {showAltitudes && (
            <>
              {/* Altitude from A to BC */}
              <line x1={vertexA.x} y1={vertexA.y} x2={footA.x} y2={footA.y} stroke="#8b5cf6" strokeWidth="1.5" opacity="0.7" />
              <circle cx={footA.x} cy={footA.y} r="3" fill="#8b5cf6" opacity="0.7" />
              {/* Right angle marker at footA */}
              <path
                d={`M ${footA.x - 6} ${footA.y - 6} L ${footA.x - 6} ${footA.y + 6} L ${footA.x + 6} ${footA.y + 6}`}
                fill="none"
                stroke="#8b5cf6"
                strokeWidth="1"
                opacity="0.4"
              />

              {/* Altitude from B to AC */}
              <line x1={vertexB.x} y1={vertexB.y} x2={footB.x} y2={footB.y} stroke="#8b5cf6" strokeWidth="1.5" opacity="0.7" />
              <circle cx={footB.x} cy={footB.y} r="3" fill="#8b5cf6" opacity="0.7" />

              {/* Altitude from C to AB */}
              <line x1={vertexC.x} y1={vertexC.y} x2={footC.x} y2={footC.y} stroke="#8b5cf6" strokeWidth="1.5" opacity="0.7" />
              <circle cx={footC.x} cy={footC.y} r="3" fill="#8b5cf6" opacity="0.7" />
            </>
          )}

          {/* Triangle */}
          <polygon
            points={`${vertexA.x},${vertexA.y} ${vertexB.x},${vertexB.y} ${vertexC.x},${vertexC.y}`}
            fill="rgba(5, 150, 105, 0.1)"
            stroke="var(--color-accent)"
            strokeWidth="2.5"
            style={{ transition: 'all 0.3s ease' }}
          />

          {/* Angle arcs */}
          {showAngles && (
            <>
              {/* Arc at vertex A */}
              <path
                d={(() => {
                  const radius = 25;
                  const angleToB = Math.atan2(vertexB.y - vertexA.y, vertexB.x - vertexA.x);
                  const angleToC = Math.atan2(vertexC.y - vertexA.y, vertexC.x - vertexA.x);
                  const startX = vertexA.x + radius * Math.cos(angleToB);
                  const startY = vertexA.y + radius * Math.sin(angleToB);
                  const endX = vertexA.x + radius * Math.cos(angleToC);
                  const endY = vertexA.y + radius * Math.sin(angleToC);
                  return `M ${startX} ${startY} A ${radius} ${radius} 0 0 1 ${endX} ${endY}`;
                })()}
                fill="none"
                stroke="#ef4444"
                strokeWidth="1.5"
                opacity="0.6"
              />

              {/* Arc at vertex B */}
              <path
                d={(() => {
                  const radius = 25;
                  const angleToA = Math.atan2(vertexA.y - vertexB.y, vertexA.x - vertexB.x);
                  const angleToC = Math.atan2(vertexC.y - vertexB.y, vertexC.x - vertexB.x);
                  const startX = vertexB.x + radius * Math.cos(angleToC);
                  const startY = vertexB.y + radius * Math.sin(angleToC);
                  const endX = vertexB.x + radius * Math.cos(angleToA);
                  const endY = vertexB.y + radius * Math.sin(angleToA);
                  return `M ${startX} ${startY} A ${radius} ${radius} 0 0 1 ${endX} ${endY}`;
                })()}
                fill="none"
                stroke="#3b82f6"
                strokeWidth="1.5"
                opacity="0.6"
              />

              {/* Arc at vertex C */}
              <path
                d={(() => {
                  const radius = 25;
                  const angleToA = Math.atan2(vertexA.y - vertexC.y, vertexA.x - vertexC.x);
                  const angleToB = Math.atan2(vertexB.y - vertexC.y, vertexB.x - vertexC.x);
                  const startX = vertexC.x + radius * Math.cos(angleToA);
                  const startY = vertexC.y + radius * Math.sin(angleToA);
                  const endX = vertexC.x + radius * Math.cos(angleToB);
                  const endY = vertexC.y + radius * Math.sin(angleToB);
                  return `M ${startX} ${startY} A ${radius} ${radius} 0 0 1 ${endX} ${endY}`;
                })()}
                fill="none"
                stroke="#f59e0b"
                strokeWidth="1.5"
                opacity="0.6"
              />
            </>
          )}

          {/* Vertices */}
          <circle
            cx={vertexA.x}
            cy={vertexA.y}
            r={hoveredVertex === 'A' || draggedVertex === 'A' ? "10" : "8"}
            fill="var(--color-accent)"
            stroke="white"
            strokeWidth={hoveredVertex === 'A' || draggedVertex === 'A' ? "2" : "0"}
            style={{ cursor: draggedVertex === 'A' ? 'grabbing' : 'grab', transition: 'all 0.2s' }}
            onMouseEnter={() => setHoveredVertex('A')}
            onMouseLeave={() => setHoveredVertex(null)}
            onMouseDown={(e) => {
              const svg = e.currentTarget.ownerSVGElement;
              if (!svg) return;
              setDraggedVertex('A');
              const handleMove = (me: MouseEvent) => {
                const rect = svg.getBoundingClientRect();
                const x = me.clientX - rect.left;
                const y = me.clientY - rect.top;
                setVertexA({ x: Math.max(50, Math.min(550, x)), y: Math.max(50, Math.min(550, y)) });
              };
              const handleUp = () => {
                setDraggedVertex(null);
                window.removeEventListener('mousemove', handleMove);
                window.removeEventListener('mouseup', handleUp);
              };
              window.addEventListener('mousemove', handleMove);
              window.addEventListener('mouseup', handleUp);
            }}
          />
          <text x={vertexA.x} y={vertexA.y - 15} textAnchor="middle" style={{ fill: 'var(--color-foreground)', fontSize: '14px', fontWeight: 'bold', pointerEvents: 'none' }}>A</text>

          <circle
            cx={vertexB.x}
            cy={vertexB.y}
            r={hoveredVertex === 'B' || draggedVertex === 'B' ? "10" : "8"}
            fill="var(--color-accent)"
            stroke="white"
            strokeWidth={hoveredVertex === 'B' || draggedVertex === 'B' ? "2" : "0"}
            style={{ cursor: draggedVertex === 'B' ? 'grabbing' : 'grab', transition: 'all 0.2s' }}
            onMouseEnter={() => setHoveredVertex('B')}
            onMouseLeave={() => setHoveredVertex(null)}
            onMouseDown={(e) => {
              const svg = e.currentTarget.ownerSVGElement;
              if (!svg) return;
              setDraggedVertex('B');
              const handleMove = (me: MouseEvent) => {
                const rect = svg.getBoundingClientRect();
                const x = me.clientX - rect.left;
                const y = me.clientY - rect.top;
                setVertexB({ x: Math.max(50, Math.min(550, x)), y: Math.max(50, Math.min(550, y)) });
              };
              const handleUp = () => {
                setDraggedVertex(null);
                window.removeEventListener('mousemove', handleMove);
                window.removeEventListener('mouseup', handleUp);
              };
              window.addEventListener('mousemove', handleMove);
              window.addEventListener('mouseup', handleUp);
            }}
          />
          <text x={vertexB.x} y={vertexB.y + 25} textAnchor="middle" style={{ fill: 'var(--color-foreground)', fontSize: '14px', fontWeight: 'bold', pointerEvents: 'none' }}>B</text>

          <circle
            cx={vertexC.x}
            cy={vertexC.y}
            r={hoveredVertex === 'C' || draggedVertex === 'C' ? "10" : "8"}
            fill="var(--color-accent)"
            stroke="white"
            strokeWidth={hoveredVertex === 'C' || draggedVertex === 'C' ? "2" : "0"}
            style={{ cursor: draggedVertex === 'C' ? 'grabbing' : 'grab', transition: 'all 0.2s' }}
            onMouseEnter={() => setHoveredVertex('C')}
            onMouseLeave={() => setHoveredVertex(null)}
            onMouseDown={(e) => {
              const svg = e.currentTarget.ownerSVGElement;
              if (!svg) return;
              setDraggedVertex('C');
              const handleMove = (me: MouseEvent) => {
                const rect = svg.getBoundingClientRect();
                const x = me.clientX - rect.left;
                const y = me.clientY - rect.top;
                setVertexC({ x: Math.max(50, Math.min(550, x)), y: Math.max(50, Math.min(550, y)) });
              };
              const handleUp = () => {
                setDraggedVertex(null);
                window.removeEventListener('mousemove', handleMove);
                window.removeEventListener('mouseup', handleUp);
              };
              window.addEventListener('mousemove', handleMove);
              window.addEventListener('mouseup', handleUp);
            }}
          />
          <text x={vertexC.x} y={vertexC.y + 25} textAnchor="middle" style={{ fill: 'var(--color-foreground)', fontSize: '14px', fontWeight: 'bold', pointerEvents: 'none' }}>C</text>

          {/* Centroid */}
          {showCentroid && (
            <>
              <circle cx={centroid.x} cy={centroid.y} r="6" fill="var(--color-destructive)" />
              <text x={centroid.x + 12} y={centroid.y + 5} style={{ fill: 'var(--color-destructive)', fontSize: '12px', fontWeight: 'bold' }}>G</text>
            </>
          )}

          {/* Drag feedback - Coordinates display */}
          {draggedVertex && (
            <g>
              <rect
                x="250"
                y="20"
                width="100"
                height="30"
                rx="4"
                fill="rgba(0,0,0,0.85)"
              />
              <text
                x="300"
                y="40"
                textAnchor="middle"
                style={{ fill: 'white', fontSize: '12px', fontWeight: 'bold', fontFamily: 'monospace' }}
              >
                {draggedVertex} = ({
                  draggedVertex === 'A' ? `${Math.round(vertexA.x)}, ${Math.round(vertexA.y)}` :
                  draggedVertex === 'B' ? `${Math.round(vertexB.x)}, ${Math.round(vertexB.y)}` :
                  `${Math.round(vertexC.x)}, ${Math.round(vertexC.y)}`
                })
              </text>
            </g>
          )}
        </svg>

        {/* Info panel */}
        <div className="absolute top-6 right-6 bg-white rounded-lg p-4 max-w-xs" style={{ border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-md)' }}>
          <h3 className="text-sm font-bold mb-2" style={{ color: 'var(--color-accent)', fontFamily: 'var(--font-fira-code)' }}>Triangle Interactif</h3>
          <p className="text-xs mb-3" style={{ color: 'var(--color-foreground)', opacity: 0.8 }}>
            Déplacez les sommets A, B, C pour modifier le triangle.
          </p>
          <div className="text-xs space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full" style={{ backgroundColor: 'var(--color-accent)' }}></div>
              <span>Sommets (déplaçables)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full" style={{ backgroundColor: 'var(--color-destructive)' }}></div>
              <span>Centre de gravité G</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full" style={{ backgroundColor: 'var(--color-secondary)' }}></div>
              <span>Centre du cercle O</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
