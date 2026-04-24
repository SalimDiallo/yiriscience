'use client';

import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import GuidedExample from '@/components/pedagogy/GuidedExample';
import {
    BookOpen,
    Calculator,
    Infinity,
    Lightbulb,
    Play,
    Snowflake,
    Sparkles,
    Target,
    Triangle,
    Zap
} from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';

type Point = { x: number; y: number };
type FractalType = 'sierpinski' | 'koch' | 'tree';

export default function FractalsPage() {
  const [fractalType, setFractalType] = useState<FractalType>('sierpinski');
  const [iterations, setIterations] = useState(4);
  const [animate, setAnimate] = useState(false);

  // Sierpinski Triangle
  const sierpinskiTriangles = useMemo(() => {
    const triangles: Point[][] = [];

    const drawSierpinski = (p1: Point, p2: Point, p3: Point, depth: number) => {
      if (depth === 0) {
        triangles.push([p1, p2, p3]);
        return;
      }

      // Calculate midpoints
      const mid1: Point = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
      const mid2: Point = { x: (p2.x + p3.x) / 2, y: (p2.y + p3.y) / 2 };
      const mid3: Point = { x: (p3.x + p1.x) / 2, y: (p3.y + p1.y) / 2 };

      // Recursively draw three smaller triangles
      drawSierpinski(p1, mid1, mid3, depth - 1);
      drawSierpinski(mid1, p2, mid2, depth - 1);
      drawSierpinski(mid3, mid2, p3, depth - 1);
    };

    const baseTriangle: Point[] = [
      { x: 400, y: 100 },
      { x: 100, y: 600 },
      { x: 700, y: 600 }
    ];

    drawSierpinski(
      baseTriangle[0],
      baseTriangle[1],
      baseTriangle[2],
      iterations
    );

    return triangles;
  }, [iterations]);

  // Koch Snowflake
  const kochCurve = useMemo(() => {
    const kochSegment = (p1: Point, p2: Point, depth: number): Point[] => {
      if (depth === 0) {
        return [p1, p2];
      }

      // Divide segment into three equal parts
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;

      const a: Point = { x: p1.x + dx / 3, y: p1.y + dy / 3 };
      const b: Point = { x: p1.x + 2 * dx / 3, y: p1.y + 2 * dy / 3 };

      // Calculate peak of equilateral triangle
      const angle = Math.atan2(dy, dx);
      const length = Math.sqrt(dx * dx + dy * dy) / 3;
      const peak: Point = {
        x: a.x + length * Math.cos(angle - Math.PI / 3),
        y: a.y + length * Math.sin(angle - Math.PI / 3)
      };

      // Recursively apply to each segment
      const seg1 = kochSegment(p1, a, depth - 1);
      const seg2 = kochSegment(a, peak, depth - 1);
      const seg3 = kochSegment(peak, b, depth - 1);
      const seg4 = kochSegment(b, p2, depth - 1);

      return [
        ...seg1.slice(0, -1),
        ...seg2.slice(0, -1),
        ...seg3.slice(0, -1),
        ...seg4
      ];
    };

    // Start with an equilateral triangle
    const size = 500;
    const centerX = 400;
    const centerY = 380;
    const height = size * Math.sqrt(3) / 2;

    const p1: Point = { x: centerX, y: centerY - 2 * height / 3 };
    const p2: Point = { x: centerX - size / 2, y: centerY + height / 3 };
    const p3: Point = { x: centerX + size / 2, y: centerY + height / 3 };

    const side1 = kochSegment(p1, p2, iterations);
    const side2 = kochSegment(p2, p3, iterations);
    const side3 = kochSegment(p3, p1, iterations);

    return [...side1.slice(0, -1), ...side2.slice(0, -1), ...side3];
  }, [iterations]);

  // Fractal Tree
  const fractalTree = useMemo(() => {
    const branches: { x1: number; y1: number; x2: number; y2: number; depth: number }[] = [];

    const drawBranch = (
      x: number,
      y: number,
      length: number,
      angle: number,
      depth: number
    ) => {
      if (depth === 0) return;

      const x2 = x + length * Math.cos(angle);
      const y2 = y + length * Math.sin(angle);

      branches.push({ x1: x, y1: y, x2, y2, depth });

      const newLength = length * 0.67;
      const angleOffset = Math.PI / 6; // 30 degrees

      drawBranch(x2, y2, newLength, angle - angleOffset, depth - 1);
      drawBranch(x2, y2, newLength, angle + angleOffset, depth - 1);
    };

    drawBranch(400, 650, 120, -Math.PI / 2, iterations);

    return branches;
  }, [iterations]);

  // Calculate fractal properties
  const properties = useMemo(() => {
    let triangleCount = 0;
    let perimeter = 0;
    let area = 0;

    if (fractalType === 'sierpinski') {
      triangleCount = Math.pow(3, iterations);
      // Each iteration multiplies perimeter by 3/2
      const basePerimeter = 600 + 600 + 600 * Math.sqrt(2);
      perimeter = basePerimeter * Math.pow(1.5, iterations);
      // Area decreases by 3/4 each iteration
      const baseArea = 0.5 * 600 * 500;
      area = baseArea * Math.pow(0.75, iterations);
    } else if (fractalType === 'koch') {
      // Koch snowflake properties
      const basePerimeter = 3 * 500;
      perimeter = basePerimeter * Math.pow(4 / 3, iterations);
      const baseArea = (Math.sqrt(3) / 4) * 500 * 500;
      area = baseArea * (1 + (3 / 9) * (1 - Math.pow(4 / 9, iterations)) / (1 - 4 / 9));
    } else if (fractalType === 'tree') {
      triangleCount = Math.pow(2, iterations) - 1;
    }

    return { triangleCount, perimeter, area };
  }, [fractalType, iterations]);

  const exampleSierpinski = useCallback(() => {
    setFractalType('sierpinski');
    setIterations(5);
  }, []);

  const exampleKoch = useCallback(() => {
    setFractalType('koch');
    setIterations(4);
  }, []);

  const exampleTree = useCallback(() => {
    setFractalType('tree');
    setIterations(8);
  }, []);

  return (
    <div className="min-h-screen" style={{
      backgroundColor: 'var(--color-background)',
      color: 'var(--color-foreground)'
    }}>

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
            {/* Fractal Type */}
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
                Type de fractale
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                {[
                  { type: 'sierpinski' as FractalType, label: 'Triangle de Sierpiński', icon: Triangle },
                  { type: 'koch' as FractalType, label: 'Flocon de Koch', icon: Snowflake },
                  { type: 'tree' as FractalType, label: 'Arbre fractal', icon: Triangle }
                ].map(({ type, label, icon: Icon }) => (
                  <button
                    key={type}
                    onClick={() => setFractalType(type)}
                    style={{
                      padding: 'var(--space-sm) var(--space-md)',
                      backgroundColor: fractalType === type ? 'var(--color-primary)' : 'transparent',
                      color: fractalType === type ? 'var(--color-on-primary)' : 'var(--color-foreground)',
                      border: `1px solid ${fractalType === type ? 'var(--color-primary)' : 'var(--color-border)'}`,
                      borderRadius: 'var(--radius-md)',
                      cursor: 'pointer',
                      fontSize: '0.9rem',
                      fontWeight: 500,
                      textAlign: 'left',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 'var(--space-sm)',
                      transition: `all var(--transition-base)`
                    }}
                  >
                    <Icon size={16} />
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Iterations */}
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
                Itérations
              </h3>

              <div>
                <label style={{
                  display: 'block',
                  fontSize: '0.85rem',
                  fontWeight: 500,
                  marginBottom: 'var(--space-xs)',
                  color: 'var(--color-muted-foreground)'
                }}>
                  Profondeur: {iterations}
                </label>
                <input
                  type="range"
                  min="0"
                  max={fractalType === 'tree' ? 10 : 7}
                  value={iterations}
                  onChange={(e) => setIterations(Number(e.target.value))}
                  style={{ width: '100%' }}
                />
                <div style={{
                  marginTop: 'var(--space-sm)',
                  fontSize: '0.75rem',
                  color: 'var(--color-muted-foreground)'
                }}>
                  {fractalType === 'sierpinski' && 'Nombre de triangles augmente exponentiellement'}
                  {fractalType === 'koch' && 'Le périmètre tend vers l\'infini'}
                  {fractalType === 'tree' && 'Nombre de branches double à chaque niveau'}
                </div>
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
                {fractalType === 'sierpinski' && (
                  <>
                    <div style={{
                      padding: 'var(--space-sm)',
                      backgroundColor: 'var(--color-accent)',
                      color: 'white',
                      borderRadius: 'var(--radius-md)'
                    }}>
                      <div style={{ opacity: 0.9, fontSize: '0.75rem', marginBottom: 'var(--space-xs)' }}>
                        Triangles
                      </div>
                      <div style={{ fontWeight: 700, fontFamily: 'var(--font-fira-code)', fontSize: '1.1rem' }}>
                        {properties.triangleCount.toLocaleString()}
                      </div>
                    </div>

                    <div style={{
                      padding: 'var(--space-sm)',
                      backgroundColor: 'var(--color-muted)',
                      borderRadius: 'var(--radius-md)'
                    }}>
                      <div style={{ marginBottom: 'var(--space-xs)' }}>Aire</div>
                      <div style={{ fontWeight: 700, fontFamily: 'var(--font-fira-code)' }}>
                        {properties.area.toFixed(0)} px²
                      </div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--color-muted-foreground)', marginTop: 'var(--space-xs)' }}>
                        → 0 quand n → ∞
                      </div>
                    </div>
                  </>
                )}

                {fractalType === 'koch' && (
                  <>
                    <div style={{
                      padding: 'var(--space-sm)',
                      backgroundColor: 'var(--color-accent)',
                      color: 'white',
                      borderRadius: 'var(--radius-md)'
                    }}>
                      <div style={{ opacity: 0.9, fontSize: '0.75rem', marginBottom: 'var(--space-xs)' }}>
                        Périmètre
                      </div>
                      <div style={{ fontWeight: 700, fontFamily: 'var(--font-fira-code)', fontSize: '1.1rem' }}>
                        {properties.perimeter.toFixed(0)} px
                      </div>
                      <div style={{ fontSize: '0.7rem', opacity: 0.9, marginTop: 'var(--space-xs)' }}>
                        → ∞ quand n → ∞
                      </div>
                    </div>

                    <div style={{
                      padding: 'var(--space-sm)',
                      backgroundColor: 'var(--color-muted)',
                      borderRadius: 'var(--radius-md)'
                    }}>
                      <div style={{ marginBottom: 'var(--space-xs)' }}>Aire</div>
                      <div style={{ fontWeight: 700, fontFamily: 'var(--font-fira-code)' }}>
                        {properties.area.toFixed(0)} px²
                      </div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--color-muted-foreground)', marginTop: 'var(--space-xs)' }}>
                        Converge vers une limite finie
                      </div>
                    </div>
                  </>
                )}

                {fractalType === 'tree' && (
                  <div style={{
                    padding: 'var(--space-sm)',
                    backgroundColor: 'var(--color-accent)',
                    color: 'white',
                    borderRadius: 'var(--radius-md)'
                  }}>
                    <div style={{ opacity: 0.9, fontSize: '0.75rem', marginBottom: 'var(--space-xs)' }}>
                      Branches
                    </div>
                    <div style={{ fontWeight: 700, fontFamily: 'var(--font-fira-code)', fontSize: '1.1rem' }}>
                      {properties.triangleCount.toLocaleString()}
                    </div>
                    <div style={{ fontSize: '0.7rem', opacity: 0.9, marginTop: 'var(--space-xs)' }}>
                      = 2ⁿ - 1
                    </div>
                  </div>
                )}

                <div style={{
                  padding: 'var(--space-sm)',
                  backgroundColor: 'var(--color-secondary)',
                  color: 'white',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '0.8rem'
                }}>
                  <strong>Dimension fractale</strong><br />
                  {fractalType === 'sierpinski' && 'D ≈ 1.585 (log 3 / log 2)'}
                  {fractalType === 'koch' && 'D ≈ 1.262 (log 4 / log 3)'}
                  {fractalType === 'tree' && 'Dimension variable selon l\'angle'}
                </div>
              </div>
            </div>
          </aside>

          {/* Main Canvas Area */}
          <div>
            {/* Fractal Visualization */}
            <div style={{
              backgroundColor: 'var(--color-surface)',
              borderRadius: 'var(--radius-lg)',
              padding: 'var(--space-xl)',
              boxShadow: 'var(--shadow-md)',
              marginBottom: 'var(--space-lg)'
            }}>
              <h3 style={{
                fontSize: '1.1rem',
                fontWeight: 600,
                marginBottom: 'var(--space-lg)',
                fontFamily: 'var(--font-fira-code)'
              }}>
                {fractalType === 'sierpinski' && 'Triangle de Sierpiński'}
                {fractalType === 'koch' && 'Flocon de Koch'}
                {fractalType === 'tree' && 'Arbre Fractal'}
              </h3>

              <svg
                viewBox="0 0 800 700"
                style={{
                  width: '100%',
                  height: 'auto',
                  minHeight: '500px',
                  backgroundColor: 'white',
                  borderRadius: 'var(--radius-md)',
                  border: `1px solid var(--color-border)`
                }}
              >
                {fractalType === 'sierpinski' && (
                  <>
                    {sierpinskiTriangles.map((triangle, index) => (
                      <polygon
                        key={index}
                        points={triangle.map(p => `${p.x},${p.y}`).join(' ')}
                        fill="var(--color-accent)"
                        stroke="var(--color-primary)"
                        strokeWidth="0.5"
                        opacity="0.8"
                      />
                    ))}
                  </>
                )}

                {fractalType === 'koch' && (
                  <polyline
                    points={kochCurve.map(p => `${p.x},${p.y}`).join(' ')}
                    fill="var(--color-accent)"
                    fillOpacity="0.2"
                    stroke="var(--color-primary)"
                    strokeWidth="2"
                  />
                )}

                {fractalType === 'tree' && (
                  <>
                    {fractalTree.map((branch, index) => {
                      const colorIntensity = branch.depth / iterations;
                      return (
                        <line
                          key={index}
                          x1={branch.x1}
                          y1={branch.y1}
                          x2={branch.x2}
                          y2={branch.y2}
                          stroke={branch.depth === 1 ? 'var(--color-accent)' : 'var(--color-primary)'}
                          strokeWidth={Math.max(1, branch.depth * 0.8)}
                          opacity={0.6 + colorIntensity * 0.4}
                        />
                      );
                    })}
                  </>
                )}
              </svg>
            </div>

            {/* Theory Sections */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-md)'
            }}>
              <CollapsibleSection title="Comprendre les fractales" icon={BookOpen}>
                <div style={{
                  lineHeight: 1.7,
                  fontSize: '0.95rem',
                  color: 'var(--color-foreground)'
                }}>
                  <p style={{ marginTop: 0 }}>
                    Une <strong>fractale</strong> est un objet géométrique qui présente une structure similaire
                    à toutes les échelles. Le terme a été inventé par Benoît Mandelbrot en 1975.
                  </p>

                  <h4 style={{
                    fontSize: '1rem',
                    fontWeight: 600,
                    marginTop: 'var(--space-lg)',
                    marginBottom: 'var(--space-sm)',
                    color: 'var(--color-primary)'
                  }}>
                    Propriétés fondamentales
                  </h4>

                  <ul style={{ paddingLeft: 'var(--space-lg)' }}>
                    <li style={{ marginBottom: 'var(--space-sm)' }}>
                      <strong>Auto-similarité :</strong> Chaque partie ressemble à l'ensemble
                    </li>
                    <li style={{ marginBottom: 'var(--space-sm)' }}>
                      <strong>Dimension fractionnaire :</strong> Entre 1D (ligne) et 2D (surface)
                    </li>
                    <li style={{ marginBottom: 'var(--space-sm)' }}>
                      <strong>Complexité infinie :</strong> Détails à toutes les échelles
                    </li>
                    <li>
                      <strong>Construction récursive :</strong> Générée par itérations successives
                    </li>
                  </ul>

                  <h4 style={{
                    fontSize: '1rem',
                    fontWeight: 600,
                    marginTop: 'var(--space-lg)',
                    marginBottom: 'var(--space-sm)',
                    color: 'var(--color-primary)'
                  }}>
                    Paradoxes fascinants
                  </h4>

                  <div style={{
                    backgroundColor: 'var(--color-muted)',
                    padding: 'var(--space-md)',
                    borderRadius: 'var(--radius-md)',
                    margin: 'var(--space-md) 0'
                  }}>
                    <p style={{ margin: 0, marginBottom: 'var(--space-sm)' }}>
                      <strong>Triangle de Sierpiński :</strong> Aire tend vers 0, mais périmètre infini
                    </p>
                    <p style={{ margin: 0 }}>
                      <strong>Flocon de Koch :</strong> Périmètre infini dans une aire finie
                    </p>
                  </div>

                  <h4 style={{
                    fontSize: '1rem',
                    fontWeight: 600,
                    marginTop: 'var(--space-lg)',
                    marginBottom: 'var(--space-sm)',
                    color: 'var(--color-primary)'
                  }}>
                    Applications
                  </h4>

                  <p>
                    Les fractales apparaissent dans la nature (côtes, nuages, arbres, poumons) et sont
                    utilisées en compression d'images, génération de terrains 3D, analyse boursière,
                    et modélisation de phénomènes chaotiques.
                  </p>

                  <p style={{ marginBottom: 0 }}>
                    La dimension fractale mesure la "rugosité" d'un objet. Par exemple, une côte maritime
                    a une dimension fractale entre 1 (ligne droite) et 2 (surface), typiquement autour de 1.25.
                  </p>
                </div>
              </CollapsibleSection>

              <CollapsibleSection title="Dimension fractale" icon={Calculator} defaultOpen={false}>
                <div style={{
                  lineHeight: 1.7,
                  fontSize: '0.9rem',
                  color: 'var(--color-foreground)'
                }}>
                  <p style={{ marginTop: 0 }}>
                    La <strong>dimension fractale</strong> (ou dimension de Hausdorff) mesure comment un objet "remplit" l'espace.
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
                        color: '#1E40AF',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 'var(--space-xs)'
                      }}>
                        <Triangle size={16} />
                        Triangle de Sierpiński
                      </h4>
                      <div style={{
                        fontFamily: 'var(--font-fira-code)',
                        fontSize: '0.85rem',
                        marginBottom: 'var(--space-xs)'
                      }}>
                        D = log(3) / log(2) ≈ 1.585
                      </div>
                      <p style={{ marginTop: 'var(--space-xs)', marginBottom: 0, fontSize: '0.85rem', color: '#1E40AF' }}>
                        3 copies à l'échelle 1/2 → dimension entre 1D et 2D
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
                        color: '#15803D',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 'var(--space-xs)'
                      }}>
                        <Snowflake size={16} />
                        Flocon de Koch
                      </h4>
                      <div style={{
                        fontFamily: 'var(--font-fira-code)',
                        fontSize: '0.85rem',
                        marginBottom: 'var(--space-xs)'
                      }}>
                        D = log(4) / log(3) ≈ 1.262
                      </div>
                      <p style={{ marginTop: 'var(--space-xs)', marginBottom: 0, fontSize: '0.85rem', color: '#15803D' }}>
                        4 copies à l'échelle 1/3 → courbe plus "lisse" que Sierpiński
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
                        Formule générale
                      </h4>
                      <div style={{
                        fontFamily: 'var(--font-fira-code)',
                        fontSize: '0.85rem',
                        lineHeight: 1.8
                      }}>
                        <div>D = log(N) / log(r)</div>
                        <div style={{ marginTop: 'var(--space-xs)', fontSize: '0.8rem', fontFamily: 'var(--font-fira-sans)' }}>
                          où N = nombre de copies, r = facteur de réduction
                        </div>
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
                        Interprétation
                      </h4>
                      <ul style={{ margin: 0, paddingLeft: 'var(--space-lg)', fontSize: '0.85rem', lineHeight: 1.6 }}>
                        <li>D = 1 : ligne droite</li>
                        <li>1 {'<'} D {'<'} 2 : courbe fractale</li>
                        <li>D = 2 : surface plane</li>
                        <li>Plus D est élevé, plus l'objet "remplit" l'espace</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </CollapsibleSection>

              <CollapsibleSection title="Propriétés mathématiques" icon={Lightbulb} defaultOpen={false}>
                <div style={{
                  lineHeight: 1.7,
                  fontSize: '0.9rem',
                  color: 'var(--color-foreground)'
                }}>
                  <p style={{ marginTop: 0 }}>
                    Les fractales possèdent des <strong>propriétés mathématiques remarquables</strong> qui défient l'intuition.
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
                      <div style={{ fontWeight: 600, marginBottom: 'var(--space-xs)', display: 'flex', alignItems: 'center', gap: 'var(--space-xs)' }}>
                        <Infinity size={16} />
                        Paradoxe du périmètre infini
                      </div>
                      <p style={{ margin: 0, fontSize: '0.85rem' }}>
                        Le flocon de Koch a un <strong>périmètre infini</strong> mais une <strong>aire finie</strong> (8/5 de l'aire du triangle initial).
                        À chaque itération, le périmètre est multiplié par 4/3.
                      </p>
                    </div>

                    <div style={{
                      padding: 'var(--space-sm)',
                      backgroundColor: '#F9FAFB',
                      borderRadius: 'var(--radius-md)',
                      borderLeft: '3px solid var(--color-accent)'
                    }}>
                      <div style={{ fontWeight: 600, marginBottom: 'var(--space-xs)', display: 'flex', alignItems: 'center', gap: 'var(--space-xs)' }}>
                        <Zap size={16} />
                        Auto-similarité stricte
                      </div>
                      <p style={{ margin: 0, fontSize: '0.85rem' }}>
                        Chaque <strong>partie</strong> d'une fractale est une <strong>copie réduite</strong> de l'ensemble.
                        Le zoom sur n'importe quelle région révèle la même structure (propriété d'invariance d'échelle).
                      </p>
                    </div>

                    <div style={{
                      padding: 'var(--space-sm)',
                      backgroundColor: '#F9FAFB',
                      borderRadius: 'var(--radius-md)',
                      borderLeft: '3px solid #F59E0B'
                    }}>
                      <div style={{ fontWeight: 600, marginBottom: 'var(--space-xs)', display: 'flex', alignItems: 'center', gap: 'var(--space-xs)' }}>
                        <Sparkles size={16} />
                        Complexité infinie
                      </div>
                      <p style={{ margin: 0, fontSize: '0.85rem' }}>
                        Les fractales ont une <strong>longueur infinie de détails</strong>. Plus on zoome, plus on découvre de structure.
                        Le triangle de Sierpiński a une aire qui tend vers 0 mais un périmètre qui tend vers l'infini.
                      </p>
                    </div>

                    <div style={{
                      padding: 'var(--space-sm)',
                      backgroundColor: '#F9FAFB',
                      borderRadius: 'var(--radius-md)',
                      borderLeft: '3px solid #EC4899'
                    }}>
                      <div style={{ fontWeight: 600, marginBottom: 'var(--space-xs)' }}>
                        Construction récursive
                      </div>
                      <p style={{ margin: 0, fontSize: '0.85rem' }}>
                        Les fractales sont générées par l'<strong>application répétée</strong> d'une règle simple.
                        Cette récursivité est analogue aux fonctions mathématiques qui s'appellent elles-mêmes.
                      </p>
                    </div>
                  </div>
                </div>
              </CollapsibleSection>

              <CollapsibleSection title="Applications dans la nature et la technologie" icon={Sparkles} defaultOpen={false}>
                <div style={{
                  lineHeight: 1.7,
                  fontSize: '0.9rem',
                  color: 'var(--color-foreground)'
                }}>
                  <p style={{ marginTop: 0 }}>
                    Les fractales apparaissent <strong>partout dans la nature</strong> et ont des applications technologiques variées.
                  </p>

                  <h4 style={{
                    fontSize: '0.95rem',
                    fontWeight: 600,
                    marginTop: 'var(--space-md)',
                    marginBottom: 'var(--space-sm)',
                    color: 'var(--color-primary)'
                  }}>
                    Dans la nature
                  </h4>

                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 'var(--space-sm)',
                    marginBottom: 'var(--space-lg)'
                  }}>
                    <div style={{
                      padding: 'var(--space-md)',
                      backgroundColor: '#EFF6FF',
                      border: '1px solid #BFDBFE',
                      borderRadius: 'var(--radius-md)'
                    }}>
                      <div style={{ fontWeight: 600, color: '#1E40AF', marginBottom: 'var(--space-xs)' }}>
                        • Végétaux
                      </div>
                      <p style={{ margin: 0, fontSize: '0.85rem', color: '#1E40AF' }}>
                        Fougères, brocolis romanesco, arbres (branches), chou-fleur. Structure fractale optimale pour la photosynthèse.
                      </p>
                    </div>

                    <div style={{
                      padding: 'var(--space-md)',
                      backgroundColor: '#F0FDF4',
                      border: '1px solid #BBF7D0',
                      borderRadius: 'var(--radius-md)'
                    }}>
                      <div style={{ fontWeight: 600, color: '#15803D', marginBottom: 'var(--space-xs)' }}>
                        • Géologie et géographie
                      </div>
                      <p style={{ margin: 0, fontSize: '0.85rem', color: '#15803D' }}>
                        Côtes maritimes, montagnes, rivières ramifiées. Les côtes ont une dimension fractale ≈ 1.25.
                      </p>
                    </div>

                    <div style={{
                      padding: 'var(--space-md)',
                      backgroundColor: '#FEF3C7',
                      border: '1px solid #FDE68A',
                      borderRadius: 'var(--radius-md)'
                    }}>
                      <div style={{ fontWeight: 600, color: '#92400E', marginBottom: 'var(--space-xs)' }}>
                        • Biologie et anatomie
                      </div>
                      <p style={{ margin: 0, fontSize: '0.85rem', color: '#92400E' }}>
                        Poumons (alvéoles), système circulatoire, neurones. Optimisation de la surface dans un volume minimal.
                      </p>
                    </div>

                    <div style={{
                      padding: 'var(--space-md)',
                      backgroundColor: '#FDF2F8',
                      border: '1px solid #FBCFE8',
                      borderRadius: 'var(--radius-md)'
                    }}>
                      <div style={{ fontWeight: 600, color: '#9F1239', marginBottom: 'var(--space-xs)' }}>
                        • Météorologie
                      </div>
                      <p style={{ margin: 0, fontSize: '0.85rem', color: '#9F1239' }}>
                        Nuages, flocons de neige (symétrie hexagonale fractale), turbulences atmosphériques.
                      </p>
                    </div>
                  </div>

                  <h4 style={{
                    fontSize: '0.95rem',
                    fontWeight: 600,
                    marginTop: 'var(--space-md)',
                    marginBottom: 'var(--space-sm)',
                    color: 'var(--color-primary)'
                  }}>
                    En technologie
                  </h4>

                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 'var(--space-sm)'
                  }}>
                    <div style={{
                      padding: 'var(--space-md)',
                      backgroundColor: '#EFF6FF',
                      border: '1px solid #BFDBFE',
                      borderRadius: 'var(--radius-md)'
                    }}>
                      <div style={{ fontWeight: 600, color: '#1E40AF', marginBottom: 'var(--space-xs)' }}>
                        • Compression d'images
                      </div>
                      <p style={{ margin: 0, fontSize: '0.85rem', color: '#1E40AF' }}>
                        Algorithmes de compression fractale : stocke l'image comme un ensemble de transformations auto-similaires.
                      </p>
                    </div>

                    <div style={{
                      padding: 'var(--space-md)',
                      backgroundColor: '#F0FDF4',
                      border: '1px solid #BBF7D0',
                      borderRadius: 'var(--radius-md)'
                    }}>
                      <div style={{ fontWeight: 600, color: '#15803D', marginBottom: 'var(--space-xs)' }}>
                        • Infographie et jeux vidéo
                      </div>
                      <p style={{ margin: 0, fontSize: '0.85rem', color: '#15803D' }}>
                        Génération procédurale de terrains 3D, montagnes, arbres. Minecraft, No Man's Sky utilisent des fractales.
                      </p>
                    </div>

                    <div style={{
                      padding: 'var(--space-md)',
                      backgroundColor: '#FEF3C7',
                      border: '1px solid #FDE68A',
                      borderRadius: 'var(--radius-md)'
                    }}>
                      <div style={{ fontWeight: 600, color: '#92400E', marginBottom: 'var(--space-xs)' }}>
                        • Antennes et télécommunications
                      </div>
                      <p style={{ margin: 0, fontSize: '0.85rem', color: '#92400E' }}>
                        Antennes fractales : compactes et multi-bandes. Utilisées dans les téléphones mobiles.
                      </p>
                    </div>

                    <div style={{
                      padding: 'var(--space-md)',
                      backgroundColor: '#FDF2F8',
                      border: '1px solid #FBCFE8',
                      borderRadius: 'var(--radius-md)'
                    }}>
                      <div style={{ fontWeight: 600, color: '#9F1239', marginBottom: 'var(--space-xs)' }}>
                        • Finance et marchés
                      </div>
                      <p style={{ margin: 0, fontSize: '0.85rem', color: '#9F1239' }}>
                        Modélisation des fluctuations boursières, analyse des séries temporelles chaotiques.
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
                    title="Triangle de Sierpiński"
                    description="La fractale la plus célèbre : auto-similarité parfaite"
                    onActivate={exampleSierpinski}
                    icon={Triangle}
                  />
                  <GuidedExample
                    title="Flocon de Koch"
                    description="Périmètre infini dans une aire finie"
                    onActivate={exampleKoch}
                    icon={Snowflake}
                  />
                  <GuidedExample
                    title="Arbre fractal"
                    description="Modélisation de structures naturelles ramifiées"
                    onActivate={exampleTree}
                    icon={Play}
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
