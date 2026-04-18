'use client';

import React, { useState, useMemo, useCallback } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  BookOpen,
  Calculator,
  Circle,
  Lightbulb,
  Play,
  Ruler,
  Target
} from 'lucide-react';
import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import GuidedExample from '@/components/pedagogy/GuidedExample';

type Point = { x: number; y: number };

export default function RegularPolygonsPage() {
  const [sides, setSides] = useState(6);
  const [radius, setRadius] = useState(120);
  const [showCircumcircle, setShowCircumcircle] = useState(true);
  const [showIncircle, setShowIncircle] = useState(false);
  const [showDiagonals, setShowDiagonals] = useState(false);
  const [showAngles, setShowAngles] = useState(false);

  // Calculate polygon vertices
  const vertices = useMemo(() => {
    const points: Point[] = [];
    for (let i = 0; i < sides; i++) {
      const angle = (i * 2 * Math.PI) / sides - Math.PI / 2; // Start from top
      const x = 250 + radius * Math.cos(angle);
      const y = 250 + radius * Math.sin(angle);
      points.push({ x, y });
    }
    return points;
  }, [sides, radius]);

  // Calculate geometric properties
  const properties = useMemo(() => {
    // Side length using law of cosines
    const sideLength = 2 * radius * Math.sin(Math.PI / sides);

    // Perimeter
    const perimeter = sides * sideLength;

    // Area = (1/2) * perimeter * apothem
    const apothem = radius * Math.cos(Math.PI / sides);
    const area = 0.5 * perimeter * apothem;

    // Angles
    const interiorAngle = ((sides - 2) * 180) / sides;
    const exteriorAngle = 360 / sides;
    const centralAngle = 360 / sides;

    // Number of diagonals
    const numDiagonals = (sides * (sides - 3)) / 2;

    // Inradius (apothem)
    const inradius = apothem;

    // Circumradius
    const circumradius = radius;

    return {
      sideLength,
      perimeter,
      area,
      interiorAngle,
      exteriorAngle,
      centralAngle,
      numDiagonals,
      inradius,
      circumradius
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

  // Example presets
  const triangle = useCallback(() => {
    setSides(3);
    setShowCircumcircle(true);
    setShowIncircle(true);
    setShowDiagonals(false);
  }, []);

  const hexagon = useCallback(() => {
    setSides(6);
    setShowCircumcircle(true);
    setShowIncircle(false);
    setShowDiagonals(true);
  }, []);

  const dodecagon = useCallback(() => {
    setSides(12);
    setShowCircumcircle(true);
    setShowIncircle(true);
    setShowDiagonals(false);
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
      12: 'Dodécagone',
      15: 'Pentédécagone',
      20: 'Icosagone',
      24: 'Icosikaïtétragone',
      30: 'Triacontagone',
      36: 'Triacontakaiexagone'
    };
    return names[n] || `Polygone à ${n} côtés`;
  };

  return (
    <div className="min-h-screen" style={{
      backgroundColor: 'var(--color-background)',
      color: 'var(--color-foreground)'
    }}>
      {/* Header */}
      <header style={{
        backgroundColor: 'var(--color-primary)',
        color: 'var(--color-on-primary)',
        padding: 'var(--space-lg) var(--space-xl)',
        boxShadow: 'var(--shadow-md)'
      }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
          <Link
            href="/math/geometry"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 'var(--space-sm)',
              color: 'var(--color-on-primary)',
              textDecoration: 'none',
              marginBottom: 'var(--space-md)',
              opacity: 0.9,
              transition: `opacity var(--transition-base)`
            }}
            onMouseEnter={(e) => e.currentTarget.style.opacity = '1'}
            onMouseLeave={(e) => e.currentTarget.style.opacity = '0.9'}
          >
            <ArrowLeft size={20} />
            <span style={{ fontSize: '0.95rem' }}>Retour à Géométrie</span>
          </Link>
          <h1 style={{
            fontSize: '2rem',
            fontWeight: 700,
            margin: 0,
            fontFamily: 'var(--font-fira-code)'
          }}>
            Polygones Réguliers
          </h1>
          <p style={{
            fontSize: '1.1rem',
            opacity: 0.95,
            margin: 'var(--space-sm) 0 0 0',
            fontWeight: 300
          }}>
            Propriétés géométriques et construction
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main style={{
        maxWidth: '1400px',
        margin: '0 auto',
        padding: 'var(--space-xl)'
      }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '350px 1fr',
          gap: 'var(--space-xl)',
          alignItems: 'start'
        }}>
          {/* Sidebar */}
          <aside>
            {/* Parameters */}
            <div style={{
              backgroundColor: 'var(--color-surface)',
              borderRadius: 'var(--radius-lg)',
              padding: 'var(--space-lg)',
              boxShadow: 'var(--shadow-sm)',
              marginBottom: 'var(--space-lg)'
            }}>
              <h3 style={{
                fontSize: '1rem',
                fontWeight: 600,
                marginBottom: 'var(--space-md)',
                fontFamily: 'var(--font-fira-code)'
              }}>
                Paramètres
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
                {/* Number of Sides */}
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '0.85rem',
                    fontWeight: 500,
                    marginBottom: 'var(--space-xs)',
                    color: 'var(--color-muted-foreground)'
                  }}>
                    Nombre de côtés: {sides}
                  </label>
                  <input
                    type="range"
                    min="3"
                    max="36"
                    value={sides}
                    onChange={(e) => setSides(Number(e.target.value))}
                    style={{ width: '100%' }}
                  />
                  <div style={{
                    marginTop: 'var(--space-xs)',
                    fontSize: '0.9rem',
                    fontWeight: 600,
                    color: 'var(--color-primary)'
                  }}>
                    {getPolygonName(sides)}
                  </div>
                </div>

                {/* Radius */}
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '0.85rem',
                    fontWeight: 500,
                    marginBottom: 'var(--space-xs)',
                    color: 'var(--color-muted-foreground)'
                  }}>
                    Rayon: {radius}px
                  </label>
                  <input
                    type="range"
                    min="50"
                    max="200"
                    value={radius}
                    onChange={(e) => setRadius(Number(e.target.value))}
                    style={{ width: '100%' }}
                  />
                </div>
              </div>
            </div>

            {/* Visibility Toggles */}
            <div style={{
              backgroundColor: 'var(--color-surface)',
              borderRadius: 'var(--radius-lg)',
              padding: 'var(--space-lg)',
              boxShadow: 'var(--shadow-sm)',
              marginBottom: 'var(--space-lg)'
            }}>
              <h3 style={{
                fontSize: '1rem',
                fontWeight: 600,
                marginBottom: 'var(--space-md)',
                fontFamily: 'var(--font-fira-code)'
              }}>
                Affichage
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
                {[
                  { label: 'Cercle circonscrit', value: showCircumcircle, setter: setShowCircumcircle },
                  { label: 'Cercle inscrit', value: showIncircle, setter: setShowIncircle },
                  { label: 'Diagonales', value: showDiagonals, setter: setShowDiagonals },
                  { label: 'Angles', value: showAngles, setter: setShowAngles }
                ].map(({ label, value, setter }) => (
                  <label
                    key={label}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 'var(--space-sm)',
                      padding: 'var(--space-sm)',
                      backgroundColor: value ? 'var(--color-muted)' : 'transparent',
                      borderRadius: 'var(--radius-md)',
                      cursor: 'pointer',
                      transition: `all var(--transition-base)`
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={value}
                      onChange={(e) => setter(e.target.checked)}
                      style={{ cursor: 'pointer' }}
                    />
                    <span style={{ fontSize: '0.9rem' }}>{label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Properties */}
            <div style={{
              backgroundColor: 'var(--color-surface)',
              borderRadius: 'var(--radius-lg)',
              padding: 'var(--space-lg)',
              boxShadow: 'var(--shadow-sm)'
            }}>
              <h3 style={{
                fontSize: '1rem',
                fontWeight: 600,
                marginBottom: 'var(--space-md)',
                fontFamily: 'var(--font-fira-code)'
              }}>
                Propriétés
              </h3>

              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 'var(--space-sm)',
                fontSize: '0.85rem'
              }}>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr auto',
                  gap: 'var(--space-sm)',
                  padding: 'var(--space-sm)',
                  backgroundColor: 'var(--color-muted)',
                  borderRadius: 'var(--radius-md)'
                }}>
                  <span>Côté</span>
                  <span style={{ fontWeight: 700, fontFamily: 'var(--font-fira-code)' }}>
                    {properties.sideLength.toFixed(2)}
                  </span>
                </div>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr auto',
                  gap: 'var(--space-sm)',
                  padding: 'var(--space-sm)',
                  backgroundColor: 'var(--color-muted)',
                  borderRadius: 'var(--radius-md)'
                }}>
                  <span>Périmètre</span>
                  <span style={{ fontWeight: 700, fontFamily: 'var(--font-fira-code)' }}>
                    {properties.perimeter.toFixed(2)}
                  </span>
                </div>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr auto',
                  gap: 'var(--space-sm)',
                  padding: 'var(--space-sm)',
                  backgroundColor: 'var(--color-muted)',
                  borderRadius: 'var(--radius-md)'
                }}>
                  <span>Aire</span>
                  <span style={{ fontWeight: 700, fontFamily: 'var(--font-fira-code)' }}>
                    {properties.area.toFixed(2)}
                  </span>
                </div>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr auto',
                  gap: 'var(--space-sm)',
                  padding: 'var(--space-sm)',
                  backgroundColor: 'var(--color-accent)',
                  color: 'white',
                  borderRadius: 'var(--radius-md)'
                }}>
                  <span>Angle intérieur</span>
                  <span style={{ fontWeight: 700, fontFamily: 'var(--font-fira-code)' }}>
                    {properties.interiorAngle.toFixed(1)}°
                  </span>
                </div>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr auto',
                  gap: 'var(--space-sm)',
                  padding: 'var(--space-sm)',
                  backgroundColor: 'var(--color-muted)',
                  borderRadius: 'var(--radius-md)'
                }}>
                  <span>Angle extérieur</span>
                  <span style={{ fontWeight: 700, fontFamily: 'var(--font-fira-code)' }}>
                    {properties.exteriorAngle.toFixed(1)}°
                  </span>
                </div>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr auto',
                  gap: 'var(--space-sm)',
                  padding: 'var(--space-sm)',
                  backgroundColor: 'var(--color-muted)',
                  borderRadius: 'var(--radius-md)'
                }}>
                  <span>Angle au centre</span>
                  <span style={{ fontWeight: 700, fontFamily: 'var(--font-fira-code)' }}>
                    {properties.centralAngle.toFixed(1)}°
                  </span>
                </div>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr auto',
                  gap: 'var(--space-sm)',
                  padding: 'var(--space-sm)',
                  backgroundColor: 'var(--color-muted)',
                  borderRadius: 'var(--radius-md)'
                }}>
                  <span>Apothème</span>
                  <span style={{ fontWeight: 700, fontFamily: 'var(--font-fira-code)' }}>
                    {properties.inradius.toFixed(2)}
                  </span>
                </div>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr auto',
                  gap: 'var(--space-sm)',
                  padding: 'var(--space-sm)',
                  backgroundColor: 'var(--color-muted)',
                  borderRadius: 'var(--radius-md)'
                }}>
                  <span>Diagonales</span>
                  <span style={{ fontWeight: 700, fontFamily: 'var(--font-fira-code)' }}>
                    {properties.numDiagonals}
                  </span>
                </div>
              </div>
            </div>
          </aside>

          {/* Main Canvas Area */}
          <div>
            {/* Polygon Visualization */}
            <div style={{
              backgroundColor: 'var(--color-surface)',
              borderRadius: 'var(--radius-lg)',
              padding: 'var(--space-xl)',
              boxShadow: 'var(--shadow-md)',
              marginBottom: 'var(--space-lg)'
            }}>
              <svg
                viewBox="0 0 500 500"
                style={{
                  width: '100%',
                  height: 'auto',
                  minHeight: '500px',
                  backgroundColor: 'white',
                  borderRadius: 'var(--radius-md)',
                  border: `1px solid var(--color-border)`
                }}
              >
                {/* Grid background */}
                <defs>
                  <pattern id="grid-polygon" width="20" height="20" patternUnits="userSpaceOnUse">
                    <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#F3F4F6" strokeWidth="0.5" />
                  </pattern>
                  <marker id="arrowX-poly" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto" markerUnits="strokeWidth">
                    <path d="M0,0 L0,6 L8,3 z" fill="#6B7280" />
                  </marker>
                  <marker id="arrowY-poly" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto" markerUnits="strokeWidth">
                    <path d="M0,0 L0,6 L8,3 z" fill="#6B7280" />
                  </marker>
                </defs>
                <rect x="0" y="0" width="500" height="500" fill="url(#grid-polygon)" />

                {/* Axes avec flèches */}
                <line x1="20" y1="250" x2="480" y2="250" stroke="#9CA3AF" strokeWidth="1.5" markerEnd="url(#arrowX-poly)" opacity="0.6" />
                <line x1="250" y1="480" x2="250" y2="20" stroke="#9CA3AF" strokeWidth="1.5" markerEnd="url(#arrowY-poly)" opacity="0.6" />

                {/* Labels des axes */}
                <text x="465" y="240" fontSize="12" fontWeight="bold" fill="#6B7280">x</text>
                <text x="260" y="30" fontSize="12" fontWeight="bold" fill="#6B7280">y</text>

                {/* Marqueurs sur les axes */}
                {[100, 200, 300, 400].map(x => x !== 250 && (
                  <g key={`x-mark-${x}`}>
                    <line x1={x} y1="248" x2={x} y2="252" stroke="#9CA3AF" strokeWidth="1" />
                    <text x={x} y="265" fontSize="9" fill="#9CA3AF" textAnchor="middle" fontFamily="monospace">
                      {x - 250}
                    </text>
                  </g>
                ))}
                {[100, 200, 300, 400].map(y => y !== 250 && (
                  <g key={`y-mark-${y}`}>
                    <line x1="248" y1={y} x2="252" y2={y} stroke="#9CA3AF" strokeWidth="1" />
                    <text x="235" y={y + 3} fontSize="9" fill="#9CA3AF" textAnchor="end" fontFamily="monospace">
                      {250 - y}
                    </text>
                  </g>
                ))}

                {/* Center point with label */}
                <circle cx="250" cy="250" r="4" fill="var(--color-foreground)" />
                <text x="260" y="240" fontSize="10" fontWeight="bold" fill="var(--color-foreground)">
                  O (0, 0)
                </text>

                {/* Circumcircle */}
                {showCircumcircle && (
                  <circle
                    cx="250"
                    cy="250"
                    r={radius}
                    fill="none"
                    stroke="var(--color-secondary)"
                    strokeWidth="2"
                    strokeDasharray="5,5"
                    opacity="0.5"
                  />
                )}

                {/* Incircle (apothem) */}
                {showIncircle && (
                  <circle
                    cx="250"
                    cy="250"
                    r={properties.inradius}
                    fill="none"
                    stroke="var(--color-accent)"
                    strokeWidth="2"
                    strokeDasharray="5,5"
                    opacity="0.5"
                  />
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
                  fill="var(--color-accent)"
                  fillOpacity="0.2"
                  stroke="var(--color-primary)"
                  strokeWidth="3"
                />

                {/* Vertices with coordinates */}
                {vertices.map((vertex, index) => {
                  const coordX = Math.round(vertex.x - 250);
                  const coordY = Math.round(250 - vertex.y);
                  const offsetX = vertex.x > 250 ? 10 : vertex.x < 250 ? -10 : 0;
                  const offsetY = vertex.y < 250 ? -15 : vertex.y > 250 ? 15 : -15;

                  return (
                    <g key={index}>
                      <circle
                        cx={vertex.x}
                        cy={vertex.y}
                        r="5"
                        fill="var(--color-primary)"
                      />
                      {/* Vertex number */}
                      <text
                        x={vertex.x}
                        y={vertex.y - 25}
                        textAnchor="middle"
                        fontSize="13"
                        fontWeight="700"
                        fill="var(--color-primary)"
                        fontFamily="var(--font-fira-code)"
                      >
                        V{index}
                      </text>
                      {/* Coordinates */}
                      <rect
                        x={vertex.x + offsetX + (offsetX > 0 ? 0 : offsetX < 0 ? -60 : -30)}
                        y={vertex.y + offsetY - 7}
                        width="60"
                        height="14"
                        rx="2"
                        fill="white"
                        stroke="var(--color-primary)"
                        strokeWidth="1"
                        opacity="0.95"
                      />
                      <text
                        x={vertex.x + offsetX + (offsetX > 0 ? 30 : offsetX < 0 ? -30 : 0)}
                        y={vertex.y + offsetY + 3}
                        textAnchor="middle"
                        fontSize="8"
                        fill="var(--color-primary)"
                        fontFamily="monospace"
                        fontWeight="600"
                      >
                        ({coordX}, {coordY})
                      </text>
                    </g>
                  );
                })}

                {/* Angles */}
                {showAngles && vertices.map((vertex, index) => {
                  const prev = vertices[(index - 1 + sides) % sides];
                  const next = vertices[(index + 1) % sides];

                  // Calculate angle arc
                  const angle1 = Math.atan2(prev.y - vertex.y, prev.x - vertex.x);
                  const angle2 = Math.atan2(next.y - vertex.y, next.x - vertex.x);

                  const arcRadius = 25;
                  const startX = vertex.x + arcRadius * Math.cos(angle1);
                  const startY = vertex.y + arcRadius * Math.sin(angle1);
                  const endX = vertex.x + arcRadius * Math.cos(angle2);
                  const endY = vertex.y + arcRadius * Math.sin(angle2);

                  const largeArc = Math.abs(angle2 - angle1) > Math.PI ? 1 : 0;

                  return (
                    <path
                      key={`angle-${index}`}
                      d={`M ${startX} ${startY} A ${arcRadius} ${arcRadius} 0 ${largeArc} 1 ${endX} ${endY}`}
                      fill="none"
                      stroke="var(--color-accent)"
                      strokeWidth="2"
                    />
                  );
                })}

                {/* Apothem line (from center to middle of one side) */}
                {showIncircle && (() => {
                  const midX = (vertices[0].x + vertices[1].x) / 2;
                  const midY = (vertices[0].y + vertices[1].y) / 2;

                  return (
                    <>
                      <line
                        x1="250"
                        y1="250"
                        x2={midX}
                        y2={midY}
                        stroke="var(--color-accent)"
                        strokeWidth="2"
                        strokeDasharray="3,3"
                      />
                      <circle cx={midX} cy={midY} r="3" fill="var(--color-accent)" />
                      <text
                        x={(250 + midX) / 2}
                        y={(250 + midY) / 2 - 10}
                        fontSize="12"
                        fill="var(--color-accent)"
                        fontWeight="600"
                      >
                        apothème
                      </text>
                    </>
                  );
                })()}
              </svg>
            </div>

            {/* Theory Sections */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-md)'
            }}>
              <CollapsibleSection title="Comprendre les polygones réguliers" icon={BookOpen}>
                <div style={{
                  lineHeight: 1.7,
                  fontSize: '0.95rem',
                  color: 'var(--color-foreground)'
                }}>
                  <p style={{ marginTop: 0 }}>
                    Un <strong>polygone régulier</strong> est un polygone dont tous les côtés ont la même longueur
                    et tous les angles intérieurs sont égaux. Ces figures possèdent une symétrie remarquable.
                  </p>

                  <h4 style={{
                    fontSize: '1rem',
                    fontWeight: 600,
                    marginTop: 'var(--space-lg)',
                    marginBottom: 'var(--space-sm)',
                    color: 'var(--color-primary)'
                  }}>
                    Formules importantes
                  </h4>

                  <div style={{
                    backgroundColor: 'var(--color-muted)',
                    padding: 'var(--space-md)',
                    borderRadius: 'var(--radius-md)',
                    fontFamily: 'var(--font-fira-code)',
                    fontSize: '0.85rem',
                    margin: 'var(--space-md) 0',
                    lineHeight: 2
                  }}>
                    <div><strong>Angle intérieur</strong> = (n - 2) × 180° / n</div>
                    <div><strong>Angle extérieur</strong> = 360° / n</div>
                    <div><strong>Angle au centre</strong> = 360° / n</div>
                    <div><strong>Nombre de diagonales</strong> = n(n - 3) / 2</div>
                    <div><strong>Aire</strong> = (1/2) × périmètre × apothème</div>
                  </div>

                  <h4 style={{
                    fontSize: '1rem',
                    fontWeight: 600,
                    marginTop: 'var(--space-lg)',
                    marginBottom: 'var(--space-sm)',
                    color: 'var(--color-primary)'
                  }}>
                    Cercles associés
                  </h4>

                  <ul style={{ paddingLeft: 'var(--space-lg)' }}>
                    <li style={{ marginBottom: 'var(--space-sm)' }}>
                      <strong>Cercle circonscrit :</strong> Passe par tous les sommets
                    </li>
                    <li style={{ marginBottom: 'var(--space-sm)' }}>
                      <strong>Cercle inscrit :</strong> Tangent à tous les côtés
                    </li>
                    <li>
                      <strong>Apothème :</strong> Distance du centre au milieu d'un côté (rayon du cercle inscrit)
                    </li>
                  </ul>

                  <h4 style={{
                    fontSize: '1rem',
                    fontWeight: 600,
                    marginTop: 'var(--space-lg)',
                    marginBottom: 'var(--space-sm)',
                    color: 'var(--color-primary)'
                  }}>
                    Exemples remarquables
                  </h4>

                  <ul style={{ paddingLeft: 'var(--space-lg)' }}>
                    <li style={{ marginBottom: 'var(--space-sm)' }}>
                      <strong>Triangle équilatéral :</strong> 3 côtés, angles de 60°
                    </li>
                    <li style={{ marginBottom: 'var(--space-sm)' }}>
                      <strong>Carré :</strong> 4 côtés, angles de 90°
                    </li>
                    <li style={{ marginBottom: 'var(--space-sm)' }}>
                      <strong>Hexagone :</strong> 6 côtés, angles de 120° (pavage du plan)
                    </li>
                    <li>
                      <strong>Octogone :</strong> 8 côtés, angles de 135° (panneaux STOP)
                    </li>
                  </ul>

                  <p style={{ marginBottom: 0 }}>
                    Les polygones réguliers apparaissent fréquemment dans la nature (cristaux, alvéoles d'abeilles)
                    et en architecture pour leurs propriétés esthétiques et structurelles.
                  </p>
                </div>
              </CollapsibleSection>

              <CollapsibleSection title="Relations trigonométriques" icon={Calculator} defaultOpen={false}>
                <div style={{
                  lineHeight: 1.7,
                  fontSize: '0.9rem',
                  color: 'var(--color-foreground)'
                }}>
                  <p style={{ marginTop: 0 }}>
                    Les dimensions d'un polygone régulier sont liées par des <strong>relations trigonométriques</strong>.
                  </p>

                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 'var(--space-md)',
                    marginTop: 'var(--space-md)'
                  }}>
                    <div style={{
                      padding: 'var(--space-md)',
                      backgroundColor: '#EFF6FF',
                      border: '1px solid #BFDBFE',
                      borderRadius: 'var(--radius-md)'
                    }}>
                      <h4 style={{
                        fontSize: '0.95rem',
                        fontWeight: 600,
                        marginTop: 0,
                        marginBottom: 'var(--space-sm)',
                        color: '#1E40AF'
                      }}>
                        Longueur du côté
                      </h4>
                      <div style={{
                        fontFamily: 'var(--font-fira-code)',
                        fontSize: '0.85rem',
                        marginBottom: 'var(--space-xs)'
                      }}>
                        c = 2R × sin(π/n)
                      </div>
                      <p style={{ marginTop: 'var(--space-xs)', marginBottom: 0, fontSize: '0.85rem', color: '#1E40AF' }}>
                        où R = rayon du cercle circonscrit, n = nombre de côtés
                      </p>
                    </div>

                    <div style={{
                      padding: 'var(--space-md)',
                      backgroundColor: '#F0FDF4',
                      border: '1px solid #BBF7D0',
                      borderRadius: 'var(--radius-md)'
                    }}>
                      <h4 style={{
                        fontSize: '0.95rem',
                        fontWeight: 600,
                        marginTop: 0,
                        marginBottom: 'var(--space-sm)',
                        color: '#15803D'
                      }}>
                        Apothème
                      </h4>
                      <div style={{
                        fontFamily: 'var(--font-fira-code)',
                        fontSize: '0.85rem',
                        marginBottom: 'var(--space-xs)'
                      }}>
                        a = R × cos(π/n)
                      </div>
                      <p style={{ marginTop: 'var(--space-xs)', marginBottom: 0, fontSize: '0.85rem', color: '#15803D' }}>
                        L'apothème est la distance du centre au milieu d'un côté
                      </p>
                    </div>

                    <div style={{
                      padding: 'var(--space-md)',
                      backgroundColor: '#FEF3C7',
                      border: '1px solid #FDE68A',
                      borderRadius: 'var(--radius-md)'
                    }}>
                      <h4 style={{
                        fontSize: '0.95rem',
                        fontWeight: 600,
                        marginTop: 0,
                        marginBottom: 'var(--space-sm)',
                        color: '#92400E'
                      }}>
                        Aire
                      </h4>
                      <div style={{
                        fontFamily: 'var(--font-fira-code)',
                        fontSize: '0.85rem',
                        lineHeight: 1.8
                      }}>
                        <div>A = (1/2) × périmètre × apothème</div>
                        <div>A = (n × c × a) / 2</div>
                        <div>A = (n × R² × sin(2π/n)) / 2</div>
                      </div>
                    </div>

                    <div style={{
                      padding: 'var(--space-md)',
                      backgroundColor: '#FDF2F8',
                      border: '1px solid #FBCFE8',
                      borderRadius: 'var(--radius-md)'
                    }}>
                      <h4 style={{
                        fontSize: '0.95rem',
                        fontWeight: 600,
                        marginTop: 0,
                        marginBottom: 'var(--space-sm)',
                        color: '#9F1239'
                      }}>
                        Relation apothème-côté
                      </h4>
                      <div style={{
                        fontFamily: 'var(--font-fira-code)',
                        fontSize: '0.85rem'
                      }}>
                        a = c / (2 × tan(π/n))
                      </div>
                    </div>
                  </div>
                </div>
              </CollapsibleSection>

              <CollapsibleSection title="Propriétés de symétrie" icon={Lightbulb} defaultOpen={false}>
                <div style={{
                  lineHeight: 1.7,
                  fontSize: '0.9rem',
                  color: 'var(--color-foreground)'
                }}>
                  <p style={{ marginTop: 0 }}>
                    Les polygones réguliers possèdent une <strong>symétrie remarquable</strong>.
                  </p>

                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 'var(--space-md)',
                    marginTop: 'var(--space-md)'
                  }}>
                    <div style={{
                      padding: 'var(--space-sm)',
                      backgroundColor: '#F9FAFB',
                      borderRadius: 'var(--radius-md)',
                      borderLeft: '3px solid var(--color-primary)'
                    }}>
                      <div style={{ fontWeight: 600, marginBottom: 'var(--space-xs)' }}>
                        Symétries axiales
                      </div>
                      <ul style={{ margin: 0, paddingLeft: 'var(--space-lg)', fontSize: '0.85rem' }}>
                        <li>Si n est impair : n axes de symétrie (passant par un sommet et le milieu du côté opposé)</li>
                        <li>Si n est pair : n axes de symétrie (n/2 passant par des sommets opposés, n/2 par des milieux de côtés)</li>
                      </ul>
                    </div>

                    <div style={{
                      padding: 'var(--space-sm)',
                      backgroundColor: '#F9FAFB',
                      borderRadius: 'var(--radius-md)',
                      borderLeft: '3px solid var(--color-accent)'
                    }}>
                      <div style={{ fontWeight: 600, marginBottom: 'var(--space-xs)' }}>
                        Symétrie de rotation
                      </div>
                      <ul style={{ margin: 0, paddingLeft: 'var(--space-lg)', fontSize: '0.85rem' }}>
                        <li>Centre de symétrie : le centre du polygone</li>
                        <li>Angles de rotation : multiples de 360°/n</li>
                        <li>Ordre de symétrie : n (le polygone coïncide avec lui-même n fois en tournant de 360°)</li>
                      </ul>
                    </div>

                    <div style={{
                      padding: 'var(--space-sm)',
                      backgroundColor: '#F9FAFB',
                      borderRadius: 'var(--radius-md)',
                      borderLeft: '3px solid #F59E0B'
                    }}>
                      <div style={{ fontWeight: 600, marginBottom: 'var(--space-xs)' }}>
                        Groupe de symétrie
                      </div>
                      <p style={{ margin: 0, fontSize: '0.85rem' }}>
                        Le groupe diédral D<sub>n</sub> contient 2n symétries : n rotations et n réflexions.
                        C'est un concept fondamental en théorie des groupes.
                      </p>
                    </div>
                  </div>
                </div>
              </CollapsibleSection>

              <CollapsibleSection title="Applications pratiques" icon={Ruler} defaultOpen={false}>
                <div style={{
                  lineHeight: 1.7,
                  fontSize: '0.9rem',
                  color: 'var(--color-foreground)'
                }}>
                  <p style={{ marginTop: 0 }}>
                    Les polygones réguliers apparaissent dans de nombreux domaines.
                  </p>

                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 'var(--space-sm)',
                    marginTop: 'var(--space-md)'
                  }}>
                    <div style={{
                      padding: 'var(--space-md)',
                      backgroundColor: '#EFF6FF',
                      border: '1px solid #BFDBFE',
                      borderRadius: 'var(--radius-md)'
                    }}>
                      <div style={{ fontWeight: 600, color: '#1E40AF', marginBottom: 'var(--space-xs)' }}>
                        • Architecture et construction
                      </div>
                      <p style={{ margin: 0, fontSize: '0.85rem', color: '#1E40AF' }}>
                        Tours, dômes, pavillons octogonaux. L'hexagone est optimal pour paver le plan (alvéoles).
                      </p>
                    </div>

                    <div style={{
                      padding: 'var(--space-md)',
                      backgroundColor: '#F0FDF4',
                      border: '1px solid #BBF7D0',
                      borderRadius: 'var(--radius-md)'
                    }}>
                      <div style={{ fontWeight: 600, color: '#15803D', marginBottom: 'var(--space-xs)' }}>
                        • Nature et biologie
                      </div>
                      <p style={{ margin: 0, fontSize: '0.85rem', color: '#15803D' }}>
                        Cristaux (hexagones), flocons de neige, structure cellulaire (hexagones).
                      </p>
                    </div>

                    <div style={{
                      padding: 'var(--space-md)',
                      backgroundColor: '#FEF3C7',
                      border: '1px solid #FDE68A',
                      borderRadius: 'var(--radius-md)'
                    }}>
                      <div style={{ fontWeight: 600, color: '#92400E', marginBottom: 'var(--space-xs)' }}>
                        • Design et symboles
                      </div>
                      <p style={{ margin: 0, fontSize: '0.85rem', color: '#92400E' }}>
                        Panneaux STOP (octogone), logos, art islamique, rosaces.
                      </p>
                    </div>

                    <div style={{
                      padding: 'var(--space-md)',
                      backgroundColor: '#FDF2F8',
                      border: '1px solid #FBCFE8',
                      borderRadius: 'var(--radius-md)'
                    }}>
                      <div style={{ fontWeight: 600, color: '#9F1239', marginBottom: 'var(--space-xs)' }}>
                        • Jeux et sports
                      </div>
                      <p style={{ margin: 0, fontSize: '0.85rem', color: '#9F1239' }}>
                        Ballon de football (pentagones et hexagones), dés (icosaèdre régulier = 20 faces).
                      </p>
                    </div>
                  </div>
                </div>
              </CollapsibleSection>

              <CollapsibleSection title="Exemples guidés" icon={Target} defaultOpen={false}>
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 'var(--space-md)'
                }}>
                  <GuidedExample
                    title="Triangle équilatéral"
                    description="La base : 3 côtés égaux, 3 angles de 60°"
                    onActivate={triangle}
                    icon={Play}
                  />
                  <GuidedExample
                    title="Hexagone régulier"
                    description="6 côtés, structure des alvéoles d'abeilles"
                    onActivate={hexagon}
                    icon={Play}
                  />
                  <GuidedExample
                    title="Dodécagone"
                    description="12 côtés, proche du cercle"
                    onActivate={dodecagon}
                    icon={Circle}
                  />
                </div>
              </CollapsibleSection>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
