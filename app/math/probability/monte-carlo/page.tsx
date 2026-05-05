'use client';

import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  BookOpen,
  Play,
  Pause,
  RotateCw,
  Zap
} from 'lucide-react';
import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import GuidedExample from '@/components/pedagogy/GuidedExample';

interface Point {
  x: number;
  y: number;
  isInside: boolean;
}

export default function MonteCarloPage() {
  const [points, setPoints] = useState<Point[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [speed, setSpeed] = useState(10); // points per frame
  const [maxPoints, setMaxPoints] = useState(10000);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Calculate π estimation
  const estimation = useMemo(() => {
    if (points.length === 0) {
      return { pi: 0, insideCount: 0, outsideCount: 0, error: 0 };
    }

    const insideCount = points.filter(p => p.isInside).length;
    const outsideCount = points.length - insideCount;
    const pi = (insideCount / points.length) * 4;
    const error = Math.abs(pi - Math.PI);

    return { pi, insideCount, outsideCount, error };
  }, [points]);

  // Add random points
  const addPoints = useCallback((count: number) => {
    setPoints(prev => {
      if (prev.length >= maxPoints) {
        setIsRunning(false);
        return prev;
      }

      const newPoints: Point[] = [];
      const toAdd = Math.min(count, maxPoints - prev.length);

      for (let i = 0; i < toAdd; i++) {
        const x = Math.random() * 2 - 1; // -1 to 1
        const y = Math.random() * 2 - 1; // -1 to 1
        const distance = Math.sqrt(x * x + y * y);
        const isInside = distance <= 1;

        newPoints.push({ x, y, isInside });
      }

      return [...prev, ...newPoints];
    });
  }, [maxPoints]);

  // Start/pause animation
  const toggleRunning = useCallback(() => {
    setIsRunning(prev => !prev);
  }, []);

  // Reset simulation
  const reset = useCallback(() => {
    setPoints([]);
    setIsRunning(false);
  }, []);

  // Fast forward to target
  const fastForward = useCallback((target: number) => {
    setPoints([]);
    const newPoints: Point[] = [];

    for (let i = 0; i < target; i++) {
      const x = Math.random() * 2 - 1;
      const y = Math.random() * 2 - 1;
      const distance = Math.sqrt(x * x + y * y);
      const isInside = distance <= 1;

      newPoints.push({ x, y, isInside });
    }

    setPoints(newPoints);
    setIsRunning(false);
  }, []);

  // Animation loop
  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        addPoints(speed);
      }, 50);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, speed, addPoints]);

  // Example presets
  const example100 = useCallback(() => {
    reset();
    setTimeout(() => fastForward(100), 100);
  }, [reset, fastForward]);

  const example1000 = useCallback(() => {
    reset();
    setTimeout(() => fastForward(1000), 100);
  }, [reset, fastForward]);

  const example10000 = useCallback(() => {
    reset();
    setTimeout(() => fastForward(10000), 100);
  }, [reset, fastForward]);

  // Convergence history (sample every 100 points for performance)
  const convergenceData = useMemo(() => {
    const data: { n: number; pi: number }[] = [];
    let insideCount = 0;

    points.forEach((point, index) => {
      if (point.isInside) insideCount++;

      // Sample every 10 points for first 100, then every 100
      const sampleInterval = index < 100 ? 10 : 100;
      if ((index + 1) % sampleInterval === 0) {
        const pi = (insideCount / (index + 1)) * 4;
        data.push({ n: index + 1, pi });
      }
    });

    return data;
  }, [points]);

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
            href="/math/probability"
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
            <span style={{ fontSize: '0.95rem' }}>Retour à Probabilités</span>
          </Link>
          <h1 style={{
            fontSize: '2rem',
            fontWeight: 700,
            margin: 0,
            fontFamily: 'var(--font-fira-code)'
          }}>
            Méthode Monte Carlo
          </h1>
          <p style={{
            fontSize: '1.1rem',
            opacity: 0.95,
            margin: 'var(--space-sm) 0 0 0',
            fontWeight: 300
          }}>
            Estimation de π par simulation aléatoire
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
            {/* Controls */}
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
                Contrôles
              </h3>

              <button
                onClick={toggleRunning}
                disabled={points.length >= maxPoints}
                style={{
                  width: '100%',
                  padding: 'var(--space-md)',
                  backgroundColor: points.length >= maxPoints ? 'var(--color-muted)' : (isRunning ? 'var(--color-secondary)' : 'var(--color-accent)'),
                  color: points.length >= maxPoints ? 'var(--color-muted-foreground)' : 'white',
                  border: 'none',
                  borderRadius: 'var(--radius-md)',
                  cursor: points.length >= maxPoints ? 'not-allowed' : 'pointer',
                  fontSize: '1rem',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 'var(--space-sm)',
                  transition: `all var(--transition-base)`,
                  marginBottom: 'var(--space-sm)'
                }}
              >
                {isRunning ? <Pause size={18} /> : <Play size={18} />}
                {isRunning ? 'Pause' : 'Démarrer'}
              </button>

              <button
                onClick={reset}
                style={{
                  width: '100%',
                  padding: 'var(--space-sm)',
                  backgroundColor: 'transparent',
                  color: 'var(--color-destructive)',
                  border: `1px solid var(--color-destructive)`,
                  borderRadius: 'var(--radius-md)',
                  cursor: 'pointer',
                  fontSize: '0.9rem',
                  fontWeight: 500,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 'var(--space-sm)',
                  transition: `all var(--transition-base)`
                }}
              >
                <RotateCw size={16} />
                Réinitialiser
              </button>
            </div>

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
                {/* Speed */}
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '0.85rem',
                    fontWeight: 500,
                    marginBottom: 'var(--space-xs)',
                    color: 'var(--color-muted-foreground)'
                  }}>
                    Vitesse: {speed} points/frame
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="100"
                    value={speed}
                    onChange={(e) => setSpeed(Number(e.target.value))}
                    style={{ width: '100%' }}
                  />
                </div>

                {/* Max Points */}
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '0.85rem',
                    fontWeight: 500,
                    marginBottom: 'var(--space-xs)',
                    color: 'var(--color-muted-foreground)'
                  }}>
                    Maximum: {maxPoints.toLocaleString()} points
                  </label>
                  <input
                    type="range"
                    min="100"
                    max="50000"
                    step="100"
                    value={maxPoints}
                    onChange={(e) => {
                      setMaxPoints(Number(e.target.value));
                      if (points.length > Number(e.target.value)) {
                        setPoints(prev => prev.slice(0, Number(e.target.value)));
                      }
                    }}
                    style={{ width: '100%' }}
                  />
                </div>
              </div>
            </div>

            {/* Statistics */}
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
                Statistiques
              </h3>

              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 'var(--space-md)',
                fontSize: '0.9rem'
              }}>
                <div>
                  <div style={{
                    color: 'var(--color-muted-foreground)',
                    marginBottom: 'var(--space-xs)',
                    fontSize: '0.8rem'
                  }}>
                    Points générés
                  </div>
                  <div style={{
                    fontFamily: 'var(--font-fira-code)',
                    fontSize: '1.3rem',
                    fontWeight: 700,
                    color: 'var(--color-foreground)'
                  }}>
                    {points.length.toLocaleString()}
                  </div>
                </div>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 'var(--space-sm)'
                }}>
                  <div style={{
                    padding: 'var(--space-sm)',
                    backgroundColor: 'var(--color-accent)',
                    color: 'white',
                    borderRadius: 'var(--radius-md)',
                    textAlign: 'center'
                  }}>
                    <div style={{ fontSize: '0.75rem', opacity: 0.9 }}>Dans cercle</div>
                    <div style={{ fontWeight: 700, fontFamily: 'var(--font-fira-code)' }}>
                      {estimation.insideCount}
                    </div>
                  </div>

                  <div style={{
                    padding: 'var(--space-sm)',
                    backgroundColor: 'var(--color-secondary)',
                    color: 'white',
                    borderRadius: 'var(--radius-md)',
                    textAlign: 'center'
                  }}>
                    <div style={{ fontSize: '0.75rem', opacity: 0.9 }}>Hors cercle</div>
                    <div style={{ fontWeight: 700, fontFamily: 'var(--font-fira-code)' }}>
                      {estimation.outsideCount}
                    </div>
                  </div>
                </div>

                <div style={{
                  padding: 'var(--space-sm)',
                  backgroundColor: 'var(--color-muted)',
                  borderRadius: 'var(--radius-md)'
                }}>
                  <div style={{
                    fontSize: '0.75rem',
                    color: 'var(--color-muted-foreground)',
                    marginBottom: 'var(--space-xs)'
                  }}>
                    Rapport
                  </div>
                  <div style={{
                    fontFamily: 'var(--font-fira-code)',
                    fontSize: '0.9rem',
                    fontWeight: 600
                  }}>
                    {points.length > 0 ? (estimation.insideCount / points.length).toFixed(4) : '0.0000'}
                  </div>
                </div>
              </div>
            </div>

            {/* π Estimation */}
            <div style={{
              backgroundColor: points.length > 0 ? 'var(--color-accent)' : 'var(--color-muted)',
              color: points.length > 0 ? 'white' : 'var(--color-foreground)',
              borderRadius: 'var(--radius-lg)',
              padding: 'var(--space-lg)',
              boxShadow: 'var(--shadow-md)'
            }}>
              <h3 style={{
                fontSize: '1rem',
                fontWeight: 600,
                marginBottom: 'var(--space-sm)',
                fontFamily: 'var(--font-fira-code)',
                opacity: 0.95
              }}>
                Estimation de π
              </h3>

              <div style={{
                fontSize: '2.5rem',
                fontWeight: 700,
                textAlign: 'center',
                fontFamily: 'var(--font-fira-code)',
                padding: 'var(--space-md)',
                marginBottom: 'var(--space-sm)'
              }}>
                {points.length > 0 ? estimation.pi.toFixed(6) : '—'}
              </div>

              <div style={{
                textAlign: 'center',
                fontSize: '0.85rem',
                opacity: 0.9,
                marginBottom: 'var(--space-sm)'
              }}>
                π réel ≈ 3.141593
              </div>

              {points.length > 0 && (
                <div style={{
                  textAlign: 'center',
                  fontSize: '0.9rem',
                  padding: 'var(--space-sm)',
                  backgroundColor: 'rgba(255, 255, 255, 0.2)',
                  borderRadius: 'var(--radius-md)'
                }}>
                  Erreur: {(estimation.error * 100 / Math.PI).toFixed(2)}%
                </div>
              )}
            </div>
          </aside>

          {/* Main Canvas Area */}
          <div>
            {/* Circle Visualization */}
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
                Simulation Monte Carlo
              </h3>

              <svg
                viewBox="-1.1 -1.1 2.2 2.2"
                style={{
                  width: '100%',
                  maxWidth: '600px',
                  height: 'auto',
                  margin: '0 auto',
                  display: 'block',
                  backgroundColor: 'white',
                  borderRadius: 'var(--radius-md)',
                  border: `1px solid var(--color-border)`,
                  aspectRatio: '1'
                }}
              >
                {/* Square boundary */}
                <rect
                  x="-1"
                  y="-1"
                  width="2"
                  height="2"
                  fill="none"
                  stroke="var(--color-border)"
                  strokeWidth="0.01"
                />

                {/* Circle */}
                <circle
                  cx="0"
                  cy="0"
                  r="1"
                  fill="none"
                  stroke="var(--color-primary)"
                  strokeWidth="0.015"
                />

                {/* Quarter circle shading (for visual reference) */}
                <path
                  d="M 0 0 L 1 0 A 1 1 0 0 0 0 -1 Z"
                  fill="var(--color-accent)"
                  opacity="0.1"
                />

                {/* Points (sample for performance) */}
                {points.slice(0, 5000).map((point, index) => (
                  <circle
                    key={index}
                    cx={point.x}
                    cy={point.y}
                    r="0.01"
                    fill={point.isInside ? 'var(--color-accent)' : 'var(--color-secondary)'}
                    opacity={points.length > 1000 ? 0.6 : 0.8}
                  />
                ))}

                {/* Axes */}
                <line x1="-1" y1="0" x2="1" y2="0" stroke="var(--color-muted-foreground)" strokeWidth="0.005" opacity="0.3" />
                <line x1="0" y1="-1" x2="0" y2="1" stroke="var(--color-muted-foreground)" strokeWidth="0.005" opacity="0.3" />

                {/* Pedagogical annotations */}
                {/* Top-left : formula and live ratio */}
                <g>
                  <rect x="-1.08" y="-1.08" width="0.95" height="0.32" rx="0.02"
                    fill="white" stroke="var(--color-primary)" strokeWidth="0.005" opacity="0.95" />
                  <text x="-1.04" y="-1.02" fontSize="0.05" fontFamily="var(--font-fira-sans)"
                    fill="var(--color-primary)" fontWeight="700">
                    π ≈ 4 × (n_dans / n_total)
                  </text>
                  <text x="-1.04" y="-0.95" fontSize="0.045" fontFamily="var(--font-fira-code)"
                    fill="#1F2937">
                    = 4 × ({estimation.insideCount}/{points.length || '—'})
                  </text>
                  <text x="-1.04" y="-0.88" fontSize="0.06" fontFamily="var(--font-fira-code)"
                    fill="var(--color-accent)" fontWeight="700">
                    π̂ = {points.length > 0 ? estimation.pi.toFixed(5) : '—'}
                  </text>
                </g>

                {/* Top-right : geometric reason */}
                <g>
                  <rect x="0.13" y="-1.08" width="0.95" height="0.24" rx="0.02"
                    fill="#FEF3C7" stroke="#F59E0B" strokeWidth="0.005" opacity="0.95" />
                  <text x="0.17" y="-1.02" fontSize="0.045" fontFamily="var(--font-fira-sans)"
                    fill="#92400E" fontWeight="700">
                    Aire(disque)/Aire(carré) = π/4
                  </text>
                  <text x="0.17" y="-0.94" fontSize="0.04" fontFamily="var(--font-fira-sans)"
                    fill="#78350F" fontStyle="italic">
                    π = 4 · (points dans le disque)
                  </text>
                </g>

                {/* Bottom : convergence rate (1/√N) */}
                {points.length > 0 && (
                  <g>
                    <rect x="-1.08" y="0.86" width="2.16" height="0.22" rx="0.02"
                      fill="#EFF6FF" stroke="#3B82F6" strokeWidth="0.005" opacity="0.95" />
                    <text x="-1.04" y="0.94" fontSize="0.045" fontFamily="var(--font-fira-sans)"
                      fill="#1E40AF" fontWeight="700">
                      Erreur |π̂ − π| = {estimation.error.toFixed(5)}
                    </text>
                    <text x="-1.04" y="1.01" fontSize="0.04" fontFamily="var(--font-fira-code)"
                      fill="#1E3A8A">
                      Convergence ∼ 1/√N  →  {points.length > 0 ? `1/√${points.length} ≈ ${(1/Math.sqrt(points.length)).toFixed(5)}` : '—'}
                    </text>
                  </g>
                )}
              </svg>

              <div style={{
                display: 'flex',
                justifyContent: 'center',
                gap: 'var(--space-lg)',
                marginTop: 'var(--space-lg)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                  <div style={{
                    width: '12px',
                    height: '12px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--color-accent)'
                  }} />
                  <span style={{ fontSize: '0.85rem' }}>Dans le cercle</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                  <div style={{
                    width: '12px',
                    height: '12px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--color-secondary)'
                  }} />
                  <span style={{ fontSize: '0.85rem' }}>Hors du cercle</span>
                </div>
              </div>
            </div>

            {/* Convergence Chart */}
            {convergenceData.length > 0 && (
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
                  Convergence vers π
                </h3>

                <svg
                  viewBox="0 0 800 300"
                  style={{
                    width: '100%',
                    height: 'auto',
                    backgroundColor: 'white',
                    borderRadius: 'var(--radius-md)',
                    border: `1px solid var(--color-border)`
                  }}
                >
                  {/* Axes */}
                  <line x1="60" y1="250" x2="760" y2="250" stroke="var(--color-border)" strokeWidth="2" />
                  <line x1="60" y1="50" x2="60" y2="250" stroke="var(--color-border)" strokeWidth="2" />

                  {/* π reference line */}
                  <line
                    x1="60"
                    y1={250 - ((Math.PI - 2) / 2) * 200}
                    x2="760"
                    y2={250 - ((Math.PI - 2) / 2) * 200}
                    stroke="var(--color-accent)"
                    strokeWidth="2"
                    strokeDasharray="5,5"
                    opacity="0.5"
                  />

                  {/* Convergence curve */}
                  {convergenceData.length > 1 && (
                    <path
                      d={convergenceData.map((point, index) => {
                        const x = 60 + (Math.log(point.n) / Math.log(maxPoints)) * 700;
                        const y = 250 - ((point.pi - 2) / 2) * 200;
                        const clampedY = Math.max(50, Math.min(250, y));
                        return `${index === 0 ? 'M' : 'L'} ${x} ${clampedY}`;
                      }).join(' ')}
                      fill="none"
                      stroke="var(--color-primary)"
                      strokeWidth="2.5"
                    />
                  )}

                  {/* Labels */}
                  <text x="410" y="285" fontSize="14" fill="var(--color-foreground)" fontWeight="600" textAnchor="middle">
                    Nombre de points (échelle log)
                  </text>
                  <text x="25" y="150" fontSize="14" fill="var(--color-foreground)" fontWeight="600" textAnchor="middle" transform="rotate(-90 25 150)">
                    Estimation de π
                  </text>

                  {/* Y-axis labels */}
                  <text x="50" y="255" fontSize="12" fill="var(--color-foreground)" textAnchor="end">2.0</text>
                  <text x="50" y={250 - ((Math.PI - 2) / 2) * 200 + 5} fontSize="12" fill="var(--color-accent)" textAnchor="end" fontWeight="700">π</text>
                  <text x="50" y="55" fontSize="12" fill="var(--color-foreground)" textAnchor="end">4.0</text>
                </svg>
              </div>
            )}

            {/* Theory Sections */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-md)'
            }}>
              <CollapsibleSection title="Comprendre la méthode Monte Carlo" icon={BookOpen}>
                <div style={{
                  lineHeight: 1.7,
                  fontSize: '0.95rem',
                  color: 'var(--color-foreground)'
                }}>
                  <p style={{ marginTop: 0 }}>
                    La <strong>méthode Monte Carlo</strong> utilise des échantillons aléatoires répétés
                    pour obtenir des résultats numériques. Le nom vient du casino de Monte-Carlo,
                    en référence au caractère aléatoire des jeux de hasard.
                  </p>

                  <h4 style={{
                    fontSize: '1rem',
                    fontWeight: 600,
                    marginTop: 'var(--space-lg)',
                    marginBottom: 'var(--space-sm)',
                    color: 'var(--color-primary)'
                  }}>
                    Principe de l'estimation de π
                  </h4>

                  <p>
                    On génère des points aléatoires dans un carré de côté 2 (de -1 à 1 sur chaque axe).
                    On compte combien tombent dans le cercle inscrit de rayon 1.
                  </p>

                  <div style={{
                    backgroundColor: 'var(--color-muted)',
                    padding: 'var(--space-md)',
                    borderRadius: 'var(--radius-md)',
                    fontFamily: 'var(--font-fira-code)',
                    fontSize: '0.9rem',
                    margin: 'var(--space-md) 0',
                    lineHeight: 1.8
                  }}>
                    Aire du carré = 4<br />
                    Aire du cercle = π × 1² = π<br />
                    Rapport = π / 4<br />
                    <br />
                    π ≈ 4 × (points dans cercle) / (points totaux)
                  </div>

                  <h4 style={{
                    fontSize: '1rem',
                    fontWeight: 600,
                    marginTop: 'var(--space-lg)',
                    marginBottom: 'var(--space-sm)',
                    color: 'var(--color-primary)'
                  }}>
                    Convergence
                  </h4>

                  <p>
                    Plus on génère de points, plus l'estimation s'approche de la vraie valeur de π.
                    L'erreur diminue proportionnellement à 1/√n, où n est le nombre de points.
                    C'est relativement lent, mais la méthode fonctionne pour des problèmes très complexes.
                  </p>

                  <h4 style={{
                    fontSize: '1rem',
                    fontWeight: 600,
                    marginTop: 'var(--space-lg)',
                    marginBottom: 'var(--space-sm)',
                    color: 'var(--color-primary)'
                  }}>
                    Applications
                  </h4>

                  <ul style={{ paddingLeft: 'var(--space-lg)' }}>
                    <li style={{ marginBottom: 'var(--space-sm)' }}>
                      Physique : simulation de particules, neutrons
                    </li>
                    <li style={{ marginBottom: 'var(--space-sm)' }}>
                      Finance : évaluation d'options, gestion de risque
                    </li>
                    <li style={{ marginBottom: 'var(--space-sm)' }}>
                      Infographie : rendu photo-réaliste (ray tracing)
                    </li>
                    <li>
                      IA : algorithmes d'apprentissage par renforcement
                    </li>
                  </ul>

                  <p style={{ marginBottom: 0 }}>
                    La méthode Monte Carlo est particulièrement utile quand les calculs analytiques
                    sont impossibles ou trop complexes.
                  </p>
                </div>
              </CollapsibleSection>

              <CollapsibleSection title="Exemples guidés" icon={BookOpen} defaultOpen={false}>
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 'var(--space-md)'
                }}>
                  <GuidedExample
                    title="100 points"
                    description="Estimation grossière avec peu de points"
                    onActivate={example100}
                    icon={Zap}
                  />
                  <GuidedExample
                    title="1 000 points"
                    description="Meilleure approximation"
                    onActivate={example1000}
                    icon={Zap}
                  />
                  <GuidedExample
                    title="10 000 points"
                    description="Haute précision avec beaucoup de points"
                    onActivate={example10000}
                    icon={Zap}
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
