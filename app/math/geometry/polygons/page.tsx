'use client';

import { useState, useMemo, useCallback } from 'react';
import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import FormulaBox from '@/components/pedagogy/FormulaBox';
import { BookOpen, Ruler, Calculator } from 'lucide-react';

type Point = { x: number; y: number };

export default function RegularPolygonsPage() {
  const [sides, setSides] = useState(6);
  const [radius, setRadius] = useState(120);
  const [showCircumcircle, setShowCircumcircle] = useState(true);
  const [showIncircle, setShowIncircle] = useState(false);
  const [showDiagonals, setShowDiagonals] = useState(false);
  const [showAngles, setShowAngles] = useState(false);
  const [draggedVertex, setDraggedVertex] = useState<number | null>(null);
  const [hoveredVertex, setHoveredVertex] = useState<number | null>(null);

  const centerX = 300;
  const centerY = 300;

  // Calculate polygon vertices
  const vertices = useMemo(() => {
    const points: Point[] = [];
    for (let i = 0; i < sides; i++) {
      const angle = (i * 2 * Math.PI) / sides - Math.PI / 2; // Start from top
      const x = centerX + radius * Math.cos(angle);
      const y = centerY + radius * Math.sin(angle);
      points.push({ x, y });
    }
    return points;
  }, [sides, radius]);

  // Calculate geometric properties
  const properties = useMemo(() => {
    const sideLength = 2 * radius * Math.sin(Math.PI / sides);
    const perimeter = sides * sideLength;
    const apothem = radius * Math.cos(Math.PI / sides);
    const area = 0.5 * perimeter * apothem;
    const interiorAngle = ((sides - 2) * 180) / sides;
    const exteriorAngle = 360 / sides;
    const centralAngle = 360 / sides;
    const numDiagonals = (sides * (sides - 3)) / 2;

    return {
      sideLength,
      perimeter,
      area,
      interiorAngle,
      exteriorAngle,
      centralAngle,
      numDiagonals,
      inradius: apothem,
      circumradius: radius
    };
  }, [sides, radius]);

  // Generate path for polygon
  const polygonPath = useMemo(() => {
    if (vertices.length === 0) return '';
    const first = vertices[0];
    let path = `M ${first.x} ${first.y}`;
    for (let i = 1; i < vertices.length; i++) {
      path += ` L ${vertices[i].x} ${vertices[i].y}`;
    }
    path += ' Z';
    return path;
  }, [vertices]);

  // Presets for common polygons
  const applyPreset = useCallback((n: number) => {
    setSides(n);
    if (n === 3 || n === 4) {
      setShowCircumcircle(true);
      setShowIncircle(true);
      setShowDiagonals(false);
    } else if (n === 6) {
      setShowCircumcircle(true);
      setShowIncircle(false);
      setShowDiagonals(true);
    } else {
      setShowCircumcircle(true);
      setShowIncircle(false);
      setShowDiagonals(false);
    }
  }, []);

  // Get polygon name
  const getPolygonName = (n: number): string => {
    const names: Record<number, string> = {
      3: 'Triangle équilatéral',
      4: 'Carré',
      5: 'Pentagone',
      6: 'Hexagone',
      7: 'Heptagone',
      8: 'Octogone',
      9: 'Ennéagone',
      10: 'Décagone',
      11: 'Hendécagone',
      12: 'Dodécagone'
    };
    return names[n] || `Polygone à ${n} côtés`;
  };

  return (
    <div className="flex h-screen bg-white overflow-hidden" style={{ color: 'var(--color-foreground)' }}>
      {/* Sidebar */}
      <aside className="w-80 flex flex-col z-20" style={{ borderRight: '1px solid var(--color-border)', backgroundColor: 'var(--color-muted)' }}>
        <div className="px-6 py-8" style={{ borderBottom: '1px solid var(--color-border)' }}>
          <h1 className="text-xl font-light tracking-tight uppercase italic mb-1" style={{ fontFamily: 'var(--font-fira-sans)' }}>Polygones Réguliers</h1>
          <p className="text-[10px] uppercase tracking-widest font-bold" style={{ color: 'var(--color-primary)', opacity: 0.6 }}>Géométrie · Module P</p>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <CollapsibleSection title="Introduction" icon={BookOpen} defaultOpen={true}>
            <p className="mb-3 text-sm">
              Un polygone régulier a tous ses côtés égaux et tous ses angles égaux. Il possède une symétrie remarquable.
            </p>
            <FormulaBox variant="highlight" title="Angle intérieur">
              α = (n - 2) × 180° / n
            </FormulaBox>
            <p className="text-[10px] mt-2" style={{ opacity: 0.7 }}>
              où n est le nombre de côtés
            </p>
          </CollapsibleSection>

          <section className="space-y-3">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: 'var(--color-primary)' }}>Presets</h3>
            <div className="grid grid-cols-2 gap-2">
              {[
                { n: 3, name: 'Triangle' },
                { n: 4, name: 'Carré' },
                { n: 5, name: 'Pentagone' },
                { n: 6, name: 'Hexagone' },
                { n: 8, name: 'Octogone' },
                { n: 12, name: 'Dodécagone' }
              ].map(({ n, name }) => (
                <button
                  key={n}
                  onClick={() => applyPreset(n)}
                  className="px-3 py-2 text-xs font-medium rounded transition-all hover:bg-gray-100"
                  style={{
                    border: '1px solid var(--color-border)',
                    backgroundColor: sides === n ? 'var(--color-primary)' : 'transparent',
                    color: sides === n ? 'white' : 'inherit'
                  }}
                >
                  {name}
                </button>
              ))}
            </div>
          </section>

          <section className="space-y-3">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: 'var(--color-primary)' }}>Paramètres</h3>
            <div>
              <label className="block text-xs mb-2">
                Nombre de côtés: <span className="font-bold">{sides}</span>
              </label>
              <input
                type="range"
                min="3"
                max="12"
                value={sides}
                onChange={(e) => setSides(Number(e.target.value))}
                className="w-full"
              />
              <div className="mt-1 text-xs font-semibold" style={{ color: 'var(--color-primary)' }}>
                {getPolygonName(sides)}
              </div>
            </div>
            <div>
              <label className="block text-xs mb-2">
                Rayon: <span className="font-bold">{radius}px</span>
              </label>
              <input
                type="range"
                min="60"
                max="160"
                value={radius}
                onChange={(e) => setRadius(Number(e.target.value))}
                className="w-full"
              />
            </div>
          </section>

          <section className="space-y-3">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: 'var(--color-primary)' }}>Affichage</h3>
            <div className="space-y-2">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input type="checkbox" checked={showCircumcircle} onChange={(e) => setShowCircumcircle(e.target.checked)} className="rounded" />
                <span className="text-xs">Cercle circonscrit</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input type="checkbox" checked={showIncircle} onChange={(e) => setShowIncircle(e.target.checked)} className="rounded" />
                <span className="text-xs">Cercle inscrit</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input type="checkbox" checked={showDiagonals} onChange={(e) => setShowDiagonals(e.target.checked)} className="rounded" />
                <span className="text-xs">Diagonales</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input type="checkbox" checked={showAngles} onChange={(e) => setShowAngles(e.target.checked)} className="rounded" />
                <span className="text-xs">Arcs d&apos;angles</span>
              </label>
            </div>
          </section>

          <CollapsibleSection title="Mesures" icon={Ruler} defaultOpen={true}>
            <div className="space-y-2 text-xs font-mono">
              <div className="flex justify-between">
                <span>Côté</span>
                <span style={{ color: 'var(--color-secondary)' }}>{properties.sideLength.toFixed(1)} px</span>
              </div>
              <div className="flex justify-between">
                <span>Périmètre</span>
                <span style={{ color: 'var(--color-secondary)' }}>{properties.perimeter.toFixed(1)} px</span>
              </div>
              <div className="flex justify-between">
                <span>Aire</span>
                <span style={{ color: 'var(--color-accent)' }}>{properties.area.toFixed(1)} px²</span>
              </div>
              <div className="flex justify-between pt-2 mt-2" style={{ borderTop: '1px solid var(--color-border)' }}>
                <span>Angle int.</span>
                <span style={{ color: 'var(--color-accent)' }}>{properties.interiorAngle.toFixed(1)}°</span>
              </div>
              <div className="flex justify-between">
                <span>Diagonales</span>
                <span style={{ color: 'var(--color-accent)' }}>{properties.numDiagonals}</span>
              </div>
            </div>
          </CollapsibleSection>

          <CollapsibleSection title="Formules" icon={Calculator} defaultOpen={false}>
            <div className="space-y-3">
              <FormulaBox variant="default">
                Côté: c = 2R sin(π/n)
              </FormulaBox>
              <FormulaBox variant="default">
                Apothème: a = R cos(π/n)
              </FormulaBox>
              <FormulaBox variant="highlight">
                Aire: A = (n × R² × sin(2π/n)) / 2
              </FormulaBox>
            </div>
          </CollapsibleSection>
        </div>
      </aside>

      {/* Main Canvas */}
      <main className="flex-1 relative overflow-hidden flex items-center justify-center" style={{ backgroundColor: 'var(--color-background)' }}>
        <svg className="w-full h-full" viewBox="0 0 600 600" preserveAspectRatio="xMidYMid meet">
          {/* Fond cahier Seyes (lignes horizontales réalistes) */}
          <defs>
            <pattern id="seyes-lines-polygons" width="100" height="32" patternUnits="userSpaceOnUse">
              {/* Lignes intermédiaires (2mm) */}
              <line x1="0" y1="8" x2="100" y2="8" stroke="#e8f1f8" strokeWidth="0.5" />
              <line x1="0" y1="16" x2="100" y2="16" stroke="#e8f1f8" strokeWidth="0.5" />
              <line x1="0" y1="24" x2="100" y2="24" stroke="#e8f1f8" strokeWidth="0.5" />
              {/* Ligne principale (8mm) */}
              <line x1="0" y1="32" x2="100" y2="32" stroke="#d1e3f5" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="600" height="600" fill="#fefefe" />
          <rect width="600" height="600" fill="url(#seyes-lines-polygons)" opacity="0.8" />

          {/* Center point */}
          <circle cx={centerX} cy={centerY} r="3" fill="var(--color-foreground)" opacity="0.5" />
          <text x={centerX + 10} y={centerY - 10} fontSize="10" fontWeight="bold" fill="var(--color-foreground)" opacity="0.5">
            O
          </text>

          {/* Circumcircle */}
          {showCircumcircle && (
            <circle
              cx={centerX}
              cy={centerY}
              r={radius}
              fill="none"
              stroke="var(--color-secondary)"
              strokeWidth="1.5"
              strokeDasharray="4,4"
              opacity="0.5"
              style={{ transition: 'all 0.3s ease' }}
            />
          )}

          {/* Incircle (apothem) */}
          {showIncircle && (
            <>
              <circle
                cx={centerX}
                cy={centerY}
                r={properties.inradius}
                fill="none"
                stroke="#10b981"
                strokeWidth="1.5"
                strokeDasharray="4,4"
                opacity="0.6"
                style={{ transition: 'all 0.3s ease' }}
              />
              {/* Apothem line */}
              {(() => {
                const midX = (vertices[0].x + vertices[1].x) / 2;
                const midY = (vertices[0].y + vertices[1].y) / 2;
                return (
                  <>
                    <line
                      x1={centerX}
                      y1={centerY}
                      x2={midX}
                      y2={midY}
                      stroke="#10b981"
                      strokeWidth="1.5"
                      strokeDasharray="3,3"
                      opacity="0.7"
                    />
                    <circle cx={midX} cy={midY} r="3" fill="#10b981" />
                    <text
                      x={(centerX + midX) / 2 + 15}
                      y={(centerY + midY) / 2}
                      fontSize="11"
                      fill="#10b981"
                      fontWeight="600"
                    >
                      a
                    </text>
                  </>
                );
              })()}
            </>
          )}

          {/* Diagonals */}
          {showDiagonals && vertices.map((v1, i) =>
            vertices.slice(i + 2, sides - (i === 0 ? 1 : 0)).map((v2, j) => (
              <line
                key={`diag-${i}-${j}`}
                x1={v1.x}
                y1={v1.y}
                x2={v2.x}
                y2={v2.y}
                stroke="var(--color-muted-foreground)"
                strokeWidth="1"
                opacity="0.2"
              />
            ))
          )}

          {/* Polygon */}
          <path
            d={polygonPath}
            fill="rgba(5, 150, 105, 0.1)"
            stroke="var(--color-accent)"
            strokeWidth="2.5"
            style={{ transition: 'all 0.3s ease' }}
          />

          {/* Angle arcs */}
          {showAngles && vertices.map((vertex, index) => {
            const prev = vertices[(index - 1 + sides) % sides];
            const next = vertices[(index + 1) % sides];
            const angle1 = Math.atan2(prev.y - vertex.y, prev.x - vertex.x);
            const angle2 = Math.atan2(next.y - vertex.y, next.x - vertex.x);
            const arcRadius = 20;
            const startX = vertex.x + arcRadius * Math.cos(angle1);
            const startY = vertex.y + arcRadius * Math.sin(angle1);
            const endX = vertex.x + arcRadius * Math.cos(angle2);
            const endY = vertex.y + arcRadius * Math.sin(angle2);

            return (
              <path
                key={`angle-${index}`}
                d={`M ${startX} ${startY} A ${arcRadius} ${arcRadius} 0 0 1 ${endX} ${endY}`}
                fill="none"
                stroke="#f59e0b"
                strokeWidth="1.5"
                opacity="0.6"
              />
            );
          })}

          {/* Vertices - Draggable */}
          {vertices.map((vertex, index) => {
            const isActive = hoveredVertex === index || draggedVertex === index;

            return (
              <g key={index}>
                <circle
                  cx={vertex.x}
                  cy={vertex.y}
                  r={isActive ? "10" : "8"}
                  fill="var(--color-accent)"
                  stroke="white"
                  strokeWidth={isActive ? "2" : "0"}
                  style={{
                    cursor: draggedVertex === index ? 'grabbing' : 'grab',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={() => setHoveredVertex(index)}
                  onMouseLeave={() => setHoveredVertex(null)}
                  onMouseDown={(e) => {
                    const svg = e.currentTarget.ownerSVGElement;
                    if (!svg) return;
                    setDraggedVertex(index);

                    const handleMove = () => {
                      // Note: For regular polygons, dragging vertices would require
                      // recalculating the radius, which is handled by the slider
                      // This is more for visual feedback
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
                <text
                  x={vertex.x}
                  y={vertex.y - 15}
                  textAnchor="middle"
                  style={{
                    fill: 'var(--color-foreground)',
                    fontSize: '12px',
                    fontWeight: 'bold',
                    pointerEvents: 'none'
                  }}
                >
                  V{index}
                </text>
              </g>
            );
          })}

          {/* Drag feedback */}
          {draggedVertex !== null && (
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
                style={{
                  fill: 'white',
                  fontSize: '12px',
                  fontWeight: 'bold',
                  fontFamily: 'monospace'
                }}
              >
                V{draggedVertex} déplacé
              </text>
            </g>
          )}
        </svg>

        {/* Info panel */}
        <div className="absolute top-6 right-6 bg-white rounded-lg p-4 max-w-xs" style={{ border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-md)' }}>
          <h3 className="text-sm font-bold mb-2" style={{ color: 'var(--color-accent)', fontFamily: 'var(--font-fira-code)' }}>
            Polygone Interactif
          </h3>
          <p className="text-xs mb-3" style={{ color: 'var(--color-foreground)', opacity: 0.8 }}>
            Utilisez les contrôles de la sidebar pour modifier le polygone. Explorez les presets ou ajustez manuellement.
          </p>
          <div className="text-xs space-y-2">
            <div className="flex items-start gap-2">
              <div className="w-4 h-4 rounded-full mt-0.5" style={{ backgroundColor: 'var(--color-accent)' }}></div>
              <span>Sommets V0, V1, ..., V{sides-1}</span>
            </div>
            <div className="flex items-start gap-2">
              <div className="w-4 h-4 rounded-full mt-0.5" style={{ backgroundColor: 'var(--color-secondary)' }}></div>
              <span>Cercle circonscrit (rayon R)</span>
            </div>
            <div className="flex items-start gap-2">
              <div className="w-4 h-4 rounded-full mt-0.5" style={{ backgroundColor: '#10b981' }}></div>
              <span>Cercle inscrit (apothème a)</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
