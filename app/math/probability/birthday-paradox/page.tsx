'use client';

import React, { useState, useMemo, useCallback } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  BookOpen,
  Play,
  RotateCw,
  Users
} from 'lucide-react';
import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import GuidedExample from '@/components/pedagogy/GuidedExample';

interface SimulationResult {
  numPeople: number;
  hadMatch: boolean;
  matchingPair?: { person1: number; person2: number; birthday: number };
}

export default function BirthdayParadoxPage() {
  const [numPeople, setNumPeople] = useState(23);
  const [numSimulations, setNumSimulations] = useState(1000);
  const [simulations, setSimulations] = useState<SimulationResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [showBirthdays, setShowBirthdays] = useState(false);
  const [currentBirthdays, setCurrentBirthdays] = useState<number[]>([]);

  // Run Monte Carlo simulation
  const runSimulation = useCallback(() => {
    setIsRunning(true);
    const results: SimulationResult[] = [];

    for (let sim = 0; sim < numSimulations; sim++) {
      const birthdays: number[] = [];

      // Generate random birthdays for numPeople people
      for (let i = 0; i < numPeople; i++) {
        birthdays.push(Math.floor(Math.random() * 365));
      }

      // Check for duplicates
      let hadMatch = false;
      let matchingPair: { person1: number; person2: number; birthday: number } | undefined;

      for (let i = 0; i < birthdays.length; i++) {
        for (let j = i + 1; j < birthdays.length; j++) {
          if (birthdays[i] === birthdays[j]) {
            hadMatch = true;
            matchingPair = { person1: i, person2: j, birthday: birthdays[i] };
            break;
          }
        }
        if (hadMatch) break;
      }

      results.push({ numPeople, hadMatch, matchingPair });
    }

    setSimulations(results);
    setIsRunning(false);
  }, [numPeople, numSimulations]);

  // Generate single set of birthdays for visualization
  const generateBirthdays = useCallback(() => {
    const birthdays: number[] = [];
    for (let i = 0; i < numPeople; i++) {
      birthdays.push(Math.floor(Math.random() * 365));
    }
    setCurrentBirthdays(birthdays);
    setShowBirthdays(true);
  }, [numPeople]);

  // Statistics
  const statistics = useMemo(() => {
    if (simulations.length === 0) {
      return { matchRate: 0, totalMatches: 0, theoreticalProb: 0 };
    }

    const totalMatches = simulations.filter(s => s.hadMatch).length;
    const matchRate = totalMatches / simulations.length;

    // Theoretical probability: 1 - (365!/(365-n)!) / 365^n
    // Using complement: P(no match) = (365/365) * (364/365) * (363/365) * ... * ((365-n+1)/365)
    let probNoMatch = 1;
    for (let i = 0; i < numPeople; i++) {
      probNoMatch *= (365 - i) / 365;
    }
    const theoreticalProb = 1 - probNoMatch;

    return { matchRate, totalMatches, theoreticalProb };
  }, [simulations, numPeople]);

  // Generate data for probability chart
  const chartData = useMemo(() => {
    const data: { people: number; probability: number }[] = [];

    for (let n = 1; n <= 70; n++) {
      let probNoMatch = 1;
      for (let i = 0; i < n; i++) {
        probNoMatch *= (365 - i) / 365;
      }
      const probability = 1 - probNoMatch;
      data.push({ people: n, probability });
    }

    return data;
  }, []);

  const clearSimulation = useCallback(() => {
    setSimulations([]);
    setCurrentBirthdays([]);
    setShowBirthdays(false);
  }, []);

  const example23 = useCallback(() => {
    setNumPeople(23);
    setNumSimulations(1000);
    setSimulations([]);
  }, []);

  const example50 = useCallback(() => {
    setNumPeople(50);
    setNumSimulations(1000);
    setSimulations([]);
  }, []);

  const example70 = useCallback(() => {
    setNumPeople(70);
    setNumSimulations(1000);
    setSimulations([]);
  }, []);

  // Find duplicates in current birthdays
  const duplicates = useMemo(() => {
    if (currentBirthdays.length === 0) return [];

    const dupes: { day: number; people: number[] }[] = [];
    const seen: Record<number, number[]> = {};

    currentBirthdays.forEach((day, index) => {
      if (!seen[day]) {
        seen[day] = [];
      }
      seen[day].push(index);
    });

    Object.entries(seen).forEach(([day, people]) => {
      if (people.length > 1) {
        dupes.push({ day: parseInt(day), people });
      }
    });

    return dupes;
  }, [currentBirthdays]);

  // Convert day number to month/day string
  const formatDay = (dayOfYear: number): string => {
    const monthDays = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    const monthNames = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];

    let remaining = dayOfYear;
    for (let i = 0; i < monthDays.length; i++) {
      if (remaining < monthDays[i]) {
        return `${remaining + 1} ${monthNames[i]}`;
      }
      remaining -= monthDays[i];
    }
    return `${dayOfYear}`;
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
            Paradoxe des Anniversaires
          </h1>
          <p style={{
            fontSize: '1.1rem',
            opacity: 0.95,
            margin: 'var(--space-sm) 0 0 0',
            fontWeight: 300
          }}>
            Probabilité de coïncidences et intuition mathématique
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
                fontFamily: 'var(--font-fira-code)',
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-sm)'
              }}>
                <Users size={18} />
                Paramètres
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
                {/* Number of People */}
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '0.85rem',
                    fontWeight: 500,
                    marginBottom: 'var(--space-xs)',
                    color: 'var(--color-muted-foreground)'
                  }}>
                    Nombre de personnes: {numPeople}
                  </label>
                  <input
                    type="range"
                    min="2"
                    max="100"
                    value={numPeople}
                    onChange={(e) => {
                      setNumPeople(Number(e.target.value));
                      setSimulations([]);
                      setShowBirthdays(false);
                    }}
                    style={{ width: '100%' }}
                  />
                </div>

                {/* Number of Simulations */}
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '0.85rem',
                    fontWeight: 500,
                    marginBottom: 'var(--space-xs)',
                    color: 'var(--color-muted-foreground)'
                  }}>
                    Simulations: {numSimulations}
                  </label>
                  <input
                    type="range"
                    min="100"
                    max="10000"
                    step="100"
                    value={numSimulations}
                    onChange={(e) => {
                      setNumSimulations(Number(e.target.value));
                      setSimulations([]);
                    }}
                    style={{ width: '100%' }}
                  />
                </div>
              </div>
            </div>

            {/* Controls */}
            <div style={{
              backgroundColor: 'var(--color-surface)',
              borderRadius: 'var(--radius-lg)',
              padding: 'var(--space-lg)',
              boxShadow: 'var(--shadow-sm)',
              marginBottom: 'var(--space-lg)'
            }}>
              <button
                onClick={runSimulation}
                disabled={isRunning}
                style={{
                  width: '100%',
                  padding: 'var(--space-md)',
                  backgroundColor: isRunning ? 'var(--color-muted)' : 'var(--color-accent)',
                  color: isRunning ? 'var(--color-muted-foreground)' : 'white',
                  border: 'none',
                  borderRadius: 'var(--radius-md)',
                  cursor: isRunning ? 'not-allowed' : 'pointer',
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
                <Play size={18} />
                {isRunning ? 'Simulation...' : 'Lancer simulation'}
              </button>

              <button
                onClick={generateBirthdays}
                style={{
                  width: '100%',
                  padding: 'var(--space-sm)',
                  backgroundColor: 'transparent',
                  color: 'var(--color-primary)',
                  border: `1px solid var(--color-primary)`,
                  borderRadius: 'var(--radius-md)',
                  cursor: 'pointer',
                  fontSize: '0.9rem',
                  fontWeight: 500,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 'var(--space-sm)',
                  transition: `all var(--transition-base)`,
                  marginBottom: 'var(--space-sm)'
                }}
              >
                <Users size={16} />
                Générer groupe
              </button>

              {(simulations.length > 0 || showBirthdays) && (
                <button
                  onClick={clearSimulation}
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
                  Effacer
                </button>
              )}
            </div>

            {/* Statistics */}
            {simulations.length > 0 && (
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
                  Résultats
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
                      Coïncidences trouvées
                    </div>
                    <div style={{
                      fontFamily: 'var(--font-fira-code)',
                      fontSize: '1.5rem',
                      fontWeight: 700,
                      color: 'var(--color-accent)'
                    }}>
                      {statistics.totalMatches} / {simulations.length}
                    </div>
                  </div>

                  <div>
                    <div style={{
                      color: 'var(--color-muted-foreground)',
                      marginBottom: 'var(--space-xs)',
                      fontSize: '0.8rem'
                    }}>
                      Probabilité observée
                    </div>
                    <div style={{
                      fontFamily: 'var(--font-fira-code)',
                      fontSize: '1.3rem',
                      fontWeight: 700,
                      color: 'var(--color-primary)'
                    }}>
                      {(statistics.matchRate * 100).toFixed(1)}%
                    </div>
                  </div>

                  <div>
                    <div style={{
                      color: 'var(--color-muted-foreground)',
                      marginBottom: 'var(--space-xs)',
                      fontSize: '0.8rem'
                    }}>
                      Probabilité théorique
                    </div>
                    <div style={{
                      fontFamily: 'var(--font-fira-code)',
                      fontSize: '1.3rem',
                      fontWeight: 700,
                      color: 'var(--color-secondary)'
                    }}>
                      {(statistics.theoreticalProb * 100).toFixed(1)}%
                    </div>
                  </div>

                  <div style={{
                    padding: 'var(--space-sm)',
                    backgroundColor: 'var(--color-muted)',
                    borderRadius: 'var(--radius-md)',
                    fontSize: '0.8rem',
                    textAlign: 'center'
                  }}>
                    Différence: {Math.abs(statistics.matchRate - statistics.theoreticalProb) * 100 < 5 ? '✓ Conforme' : 'Variance normale'}
                  </div>
                </div>
              </div>
            )}

            {/* Current Group Duplicates */}
            {showBirthdays && duplicates.length > 0 && (
              <div style={{
                backgroundColor: 'var(--color-accent)',
                color: 'white',
                borderRadius: 'var(--radius-lg)',
                padding: 'var(--space-lg)',
                boxShadow: 'var(--shadow-md)'
              }}>
                <h3 style={{
                  fontSize: '1rem',
                  fontWeight: 600,
                  marginBottom: 'var(--space-md)',
                  fontFamily: 'var(--font-fira-code)',
                  opacity: 0.95
                }}>
                  Coïncidences trouvées !
                </h3>

                {duplicates.map((dup, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: 'var(--space-sm)',
                      backgroundColor: 'rgba(255, 255, 255, 0.2)',
                      borderRadius: 'var(--radius-md)',
                      marginBottom: 'var(--space-sm)',
                      fontSize: '0.85rem'
                    }}
                  >
                    <div style={{ fontWeight: 700, marginBottom: 'var(--space-xs)' }}>
                      {formatDay(dup.day)}
                    </div>
                    <div style={{ opacity: 0.9 }}>
                      Personnes: {dup.people.map(p => `#${p + 1}`).join(', ')}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </aside>

          {/* Main Canvas Area */}
          <div>
            {/* Probability Chart */}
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
                Probabilité de coïncidence selon le nombre de personnes
              </h3>

              <svg
                viewBox="0 0 800 400"
                style={{
                  width: '100%',
                  height: 'auto',
                  minHeight: '400px',
                  backgroundColor: 'white',
                  borderRadius: 'var(--radius-md)',
                  border: `1px solid var(--color-border)`
                }}
              >
                {/* Grid lines */}
                <defs>
                  <pattern id="grid-birthday" width="80" height="40" patternUnits="userSpaceOnUse">
                    <path d="M 80 0 L 0 0 0 40" fill="none" stroke="#F3F4F6" strokeWidth="1" />
                  </pattern>
                </defs>
                <rect x="60" y="50" width="720" height="300" fill="url(#grid-birthday)" />

                {/* Axes */}
                <line x1="60" y1="350" x2="780" y2="350" stroke="var(--color-border)" strokeWidth="2" />
                <line x1="60" y1="50" x2="60" y2="350" stroke="var(--color-border)" strokeWidth="2" />

                {/* 50% line */}
                <line x1="60" y1="200" x2="780" y2="200" stroke="var(--color-accent)" strokeWidth="1" strokeDasharray="5,5" opacity="0.5" />
                <text x="65" y="195" fontSize="11" fill="var(--color-accent)" fontWeight="600">50%</text>

                {/* 99.9% line */}
                <line x1="60" y1="50" x2="780" y2="50" stroke="var(--color-secondary)" strokeWidth="1" strokeDasharray="5,5" opacity="0.5" />
                <text x="65" y="45" fontSize="11" fill="var(--color-secondary)" fontWeight="600">99.9%</text>

                {/* Curve */}
                <path
                  d={chartData.map((point, index) => {
                    const x = 60 + (point.people / 70) * 720;
                    const y = 350 - (point.probability * 300);
                    return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
                  }).join(' ')}
                  fill="none"
                  stroke="var(--color-primary)"
                  strokeWidth="3"
                />

                {/* Current point */}
                {simulations.length > 0 && (() => {
                  const x = 60 + (numPeople / 70) * 720;
                  const y = 350 - (statistics.theoreticalProb * 300);

                  return (
                    <>
                      <circle cx={x} cy={y} r="6" fill="var(--color-accent)" stroke="white" strokeWidth="2" />
                      <line x1={x} y1={y} x2={x} y2="350" stroke="var(--color-accent)" strokeWidth="1" strokeDasharray="3,3" />
                    </>
                  );
                })()}

                {/* X-axis labels */}
                <text x="60" y="370" fontSize="12" fill="var(--color-foreground)" textAnchor="middle">0</text>
                <text x="240" y="370" fontSize="12" fill="var(--color-foreground)" textAnchor="middle">20</text>
                <text x="420" y="370" fontSize="12" fill="var(--color-foreground)" textAnchor="middle">40</text>
                <text x="600" y="370" fontSize="12" fill="var(--color-foreground)" textAnchor="middle">60</text>
                <text x="780" y="370" fontSize="12" fill="var(--color-foreground)" textAnchor="middle">70</text>

                {/* Y-axis labels */}
                <text x="50" y="355" fontSize="12" fill="var(--color-foreground)" textAnchor="end">0%</text>
                <text x="50" y="205" fontSize="12" fill="var(--color-foreground)" textAnchor="end">50%</text>
                <text x="50" y="55" fontSize="12" fill="var(--color-foreground)" textAnchor="end">100%</text>

                {/* Axis labels */}
                <text x="420" y="395" fontSize="14" fill="var(--color-foreground)" fontWeight="600" textAnchor="middle">
                  Nombre de personnes
                </text>
                <text x="25" y="200" fontSize="14" fill="var(--color-foreground)" fontWeight="600" textAnchor="middle" transform="rotate(-90 25 200)">
                  Probabilité
                </text>

                {/* Key milestone: 23 people */}
                {(() => {
                  const x23 = 60 + (23 / 70) * 720;
                  const y23 = 350 - (0.507 * 300);

                  return (
                    <>
                      <circle cx={x23} cy={y23} r="5" fill="var(--color-secondary)" stroke="white" strokeWidth="2" />
                      <text x={x23} y={y23 - 15} fontSize="11" fill="var(--color-secondary)" fontWeight="700" textAnchor="middle">
                        23 ≈ 50.7%
                      </text>
                    </>
                  );
                })()}

                {/* Pedagogical annotations */}
                {/* Top-left : exact formula */}
                <g>
                  <rect x="70" y="58" width="320" height="78" rx="4"
                    fill="white" stroke="var(--color-primary)" strokeWidth="1" opacity="0.95" />
                  <text x="80" y="76" fontSize="10" fontFamily="var(--font-fira-sans)"
                    fill="var(--color-primary)" fontWeight="700" letterSpacing="0.05em">
                    PROBABILITÉ DE COÏNCIDENCE
                  </text>
                  <text x="80" y="94" fontSize="11" fontFamily="var(--font-fira-code)"
                    fill="#1F2937" fontWeight="700">
                    P(n) = 1 − 365! / ((365−n)! · 365ⁿ)
                  </text>
                  <text x="80" y="110" fontSize="10" fontFamily="var(--font-fira-code)"
                    fill="#374151">
                    n = {numPeople} → P = {(statistics.theoreticalProb * 100).toFixed(2)}%
                  </text>
                  <text x="80" y="125" fontSize="9" fontFamily="var(--font-fira-sans)"
                    fill="#6B7280" fontStyle="italic">
                    Compte les paires : C(n,2) = n(n−1)/2 = {(numPeople*(numPeople-1)/2).toLocaleString()}
                  </text>
                </g>

                {/* Top-right : paradox explanation */}
                <g>
                  <rect x="500" y="58" width="280" height="58" rx="4"
                    fill="#FEF3C7" stroke="#F59E0B" strokeWidth="1" opacity="0.95" />
                  <text x="510" y="76" fontSize="10" fontFamily="var(--font-fira-sans)"
                    fill="#92400E" fontWeight="700" letterSpacing="0.05em">
                    ⚠ POURQUOI C&apos;EST CONTRE-INTUITIF
                  </text>
                  <text x="510" y="92" fontSize="9" fontFamily="var(--font-fira-sans)"
                    fill="#78350F">
                    On compte les <tspan fontWeight="700">paires</tspan>, pas les personnes.
                  </text>
                  <text x="510" y="106" fontSize="9" fontFamily="var(--font-fira-sans)"
                    fill="#78350F">
                    23 personnes → 253 paires possibles !
                  </text>
                </g>
              </svg>
            </div>

            {/* Birthdays Visualization */}
            {showBirthdays && (
              <div style={{
                backgroundColor: 'var(--color-surface)',
                borderRadius: 'var(--radius-lg)',
                padding: 'var(--space-lg)',
                boxShadow: 'var(--shadow-sm)',
                marginBottom: 'var(--space-lg)'
              }}>
                <h3 style={{
                  fontSize: '1.1rem',
                  fontWeight: 600,
                  marginBottom: 'var(--space-md)',
                  fontFamily: 'var(--font-fira-code)'
                }}>
                  Anniversaires du groupe ({numPeople} personnes)
                </h3>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))',
                  gap: 'var(--space-sm)',
                  maxHeight: '400px',
                  overflowY: 'auto',
                  padding: 'var(--space-sm)'
                }}>
                  {currentBirthdays.map((birthday, index) => {
                    const isDuplicate = duplicates.some(d => d.people.includes(index));

                    return (
                      <div
                        key={index}
                        style={{
                          padding: 'var(--space-sm)',
                          backgroundColor: isDuplicate ? 'var(--color-accent)' : 'var(--color-muted)',
                          color: isDuplicate ? 'white' : 'var(--color-foreground)',
                          borderRadius: 'var(--radius-md)',
                          textAlign: 'center',
                          fontSize: '0.8rem',
                          border: isDuplicate ? '2px solid var(--color-accent)' : '1px solid var(--color-border)',
                          transition: `all var(--transition-base)`
                        }}
                      >
                        <div style={{ fontWeight: 700, marginBottom: 'var(--space-xs)' }}>
                          #{index + 1}
                        </div>
                        <div style={{ fontSize: '0.75rem', fontFamily: 'var(--font-fira-code)' }}>
                          {formatDay(birthday)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Theory Sections */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-md)'
            }}>
              <CollapsibleSection title="Comprendre le paradoxe" icon={BookOpen}>
                <div style={{
                  lineHeight: 1.7,
                  fontSize: '0.95rem',
                  color: 'var(--color-foreground)'
                }}>
                  <p style={{ marginTop: 0 }}>
                    Le <strong>paradoxe des anniversaires</strong> affirme que dans un groupe de seulement 23 personnes,
                    il y a plus de 50% de chances que deux personnes aient le même anniversaire.
                    Ce résultat semble contre-intuitif, d'où le terme "paradoxe".
                  </p>

                  <h4 style={{
                    fontSize: '1rem',
                    fontWeight: 600,
                    marginTop: 'var(--space-lg)',
                    marginBottom: 'var(--space-sm)',
                    color: 'var(--color-primary)'
                  }}>
                    Pourquoi c'est surprenant
                  </h4>

                  <p>
                    On pourrait penser qu'il faudrait au moins 183 personnes (la moitié de 365) pour avoir 50% de chances.
                    Mais le paradoxe vient du fait qu'on ne cherche pas <em>une personne spécifique</em> partageant
                    votre anniversaire, mais <em>n'importe quelle paire</em> de personnes partageant un anniversaire.
                  </p>

                  <h4 style={{
                    fontSize: '1rem',
                    fontWeight: 600,
                    marginTop: 'var(--space-lg)',
                    marginBottom: 'var(--space-sm)',
                    color: 'var(--color-primary)'
                  }}>
                    Le calcul
                  </h4>

                  <p>
                    Au lieu de calculer directement P(au moins une coïncidence), on calcule son complément :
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
                    P(aucune coïncidence) = (365/365) × (364/365) × (363/365) × ... × ((365-n+1)/365)
                    <br />
                    P(au moins une coïncidence) = 1 - P(aucune coïncidence)
                  </div>

                  <h4 style={{
                    fontSize: '1rem',
                    fontWeight: 600,
                    marginTop: 'var(--space-lg)',
                    marginBottom: 'var(--space-sm)',
                    color: 'var(--color-primary)'
                  }}>
                    Résultats clés
                  </h4>

                  <ul style={{ paddingLeft: 'var(--space-lg)' }}>
                    <li style={{ marginBottom: 'var(--space-sm)' }}>
                      <strong>23 personnes</strong> : ~50.7% de chances
                    </li>
                    <li style={{ marginBottom: 'var(--space-sm)' }}>
                      <strong>50 personnes</strong> : ~97% de chances
                    </li>
                    <li>
                      <strong>70 personnes</strong> : ~99.9% de chances
                    </li>
                  </ul>

                  <p style={{ marginBottom: 0 }}>
                    Ce paradoxe illustre comment notre intuition peut nous tromper avec les probabilités,
                    surtout quand il s'agit de combinaisons (ici, on a 23×22/2 = 253 paires possibles !).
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
                    title="23 personnes (50%)"
                    description="Le seuil classique où la probabilité dépasse 50%"
                    onActivate={example23}
                    icon={Play}
                  />
                  <GuidedExample
                    title="50 personnes (97%)"
                    description="Avec 50 personnes, c'est presque certain"
                    onActivate={example50}
                    icon={Play}
                  />
                  <GuidedExample
                    title="70 personnes (99.9%)"
                    description="Quasi-certitude avec 70 personnes"
                    onActivate={example70}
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
