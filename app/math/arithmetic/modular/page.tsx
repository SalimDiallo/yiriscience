'use client';

import ExperimentSidebar from '@/components/ExperimentSidebar';
import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import GuidedExample from '@/components/pedagogy/GuidedExample';
import {
    ArrowLeft,
    BookOpen,
    Play,
    Plus,
    X
} from 'lucide-react';
import Link from 'next/link';
import { useCallback, useMemo, useState } from 'react';

export default function ModularArithmeticPage() {
  const [modulus, setModulus] = useState(12);
  const [operandA, setOperandA] = useState(5);
  const [operandB, setOperandB] = useState(7);
  const [operation, setOperation] = useState<'add' | 'multiply'>('add');
  const [highlightInverse, setHighlightInverse] = useState(false);

  // Calculate results
  const results = useMemo(() => {
    const sum = (operandA + operandB) % modulus;
    const product = (operandA * operandB) % modulus;

    // Find multiplicative inverse of operandA (if it exists)
    let inverse = null;
    for (let i = 1; i < modulus; i++) {
      if ((operandA * i) % modulus === 1) {
        inverse = i;
        break;
      }
    }

    // GCD for checking if inverse exists
    const gcd = (a: number, b: number): number => {
      if (b === 0) return a;
      return gcd(b, a % b);
    };
    const hasInverse = gcd(operandA, modulus) === 1;

    return { sum, product, inverse, hasInverse };
  }, [operandA, operandB, modulus]);

  // Generate clock positions
  const clockPositions = useMemo(() => {
    const positions = [];
    const centerX = 200;
    const centerY = 200;
    const radius = 140;

    for (let i = 0; i < modulus; i++) {
      const angle = (i * 2 * Math.PI) / modulus - Math.PI / 2;
      const x = centerX + radius * Math.cos(angle);
      const y = centerY + radius * Math.sin(angle);
      positions.push({ value: i, x, y, angle });
    }

    return positions;
  }, [modulus]);

  const presetModulus = useCallback((value: number) => {
    setModulus(value);
    if (operandA >= value) setOperandA(0);
    if (operandB >= value) setOperandB(0);
  }, [operandA, operandB]);

  const exampleAddition = useCallback(() => {
    setModulus(12);
    setOperandA(10);
    setOperandB(5);
    setOperation('add');
    setHighlightInverse(false);
  }, []);

  const exampleMultiplication = useCallback(() => {
    setModulus(12);
    setOperandA(5);
    setOperandB(7);
    setOperation('multiply');
    setHighlightInverse(false);
  }, []);

  const exampleInverse = useCallback(() => {
    setModulus(7);
    setOperandA(3);
    setOperation('multiply');
    setHighlightInverse(true);
  }, []);

  // Draw arc between two points on the clock
  const drawArc = (fromIdx: number, toIdx: number, color: string, dashed: boolean = false) => {
    const from = clockPositions[fromIdx];
    const to = clockPositions[toIdx];

    // For visualization, draw a curve
    const centerX = 200;
    const centerY = 200;
    const controlRadius = 100;

    const midAngle = (from.angle + to.angle) / 2;
    const controlX = centerX + controlRadius * Math.cos(midAngle);
    const controlY = centerY + controlRadius * Math.sin(midAngle);

    return (
      <path
        d={`M ${from.x} ${from.y} Q ${controlX} ${controlY} ${to.x} ${to.y}`}
        stroke={color}
        strokeWidth="2.5"
        fill="none"
        strokeDasharray={dashed ? "5,5" : "0"}
        opacity="0.7"
      />
    );
  };

  const currentResult = operation === 'add' ? results.sum : results.product;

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
            href="/math/arithmetic"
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
            <span style={{ fontSize: '0.95rem' }}>Retour à Arithmétique</span>
          </Link>
          <h1 style={{
            fontSize: '2rem',
            fontWeight: 700,
            margin: 0,
            fontFamily: 'var(--font-fira-code)'
          }}>
            Arithmétique Modulaire
          </h1>
          <p style={{
            fontSize: '1.1rem',
            opacity: 0.95,
            margin: 'var(--space-sm) 0 0 0',
            fontWeight: 300
          }}>
            Horloge mathématique et congruences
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
          {/* Sidebar sobre, redimensionnable et masquable */}
          <ExperimentSidebar title="Arithmétique modulaire" storageKey="modular" defaultWidth={340} minWidth={280} maxWidth={520}>
            <ExperimentSidebar.Section title="Modulo">
              <div className="grid grid-cols-3 gap-1 mb-2">
                {[12, 24, 7].map(mod => (
                  <button
                    key={mod}
                    onClick={() => presetModulus(mod)}
                    className={`py-1.5 text-sm font-mono border transition-colors ${modulus === mod ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)]' : 'border-[rgba(30,58,95,0.25)] hover:bg-[rgba(30,58,95,0.06)]'}`}
                    style={{ fontWeight: 700 }}
                  >
                    {mod}
                  </button>
                ))}
              </div>
              <label className="text-xs flex justify-between mb-1">Personnalisé <span className="font-mono">{modulus}</span></label>
              <input type="range" min="2" max="30" value={modulus}
                onChange={(e) => {
                  const newMod = Number(e.target.value);
                  setModulus(newMod);
                  if (operandA >= newMod) setOperandA(0);
                  if (operandB >= newMod) setOperandB(0);
                }}
                className="w-full accent-[var(--color-primary)]" />
            </ExperimentSidebar.Section>

            <ExperimentSidebar.Section title="Opération">
              <div className="flex border border-[rgba(30,58,95,0.25)]">
                {[
                  { op: 'add' as const, label: 'Addition', icon: Plus },
                  { op: 'multiply' as const, label: 'Multiplication', icon: X },
                ].map(({ op, label, icon: Icon }, i) => (
                  <button
                    key={op}
                    onClick={() => setOperation(op)}
                    className={`flex-1 py-2 text-xs flex items-center justify-center gap-1.5 transition-colors ${i > 0 ? 'border-l border-[rgba(30,58,95,0.25)]' : ''} ${operation === op ? 'bg-[var(--color-primary)] text-white' : 'hover:bg-[rgba(30,58,95,0.06)]'}`}
                    style={{ fontFamily: 'var(--font-pencil)', fontWeight: 700 }}
                  >
                    <Icon size={14} /> {label}
                  </button>
                ))}
              </div>
            </ExperimentSidebar.Section>

            <ExperimentSidebar.Section title="Opérandes">
              <div className="space-y-3">
                <div>
                  <label className="text-xs flex justify-between mb-1">A <span className="font-mono" style={{ fontWeight: 700 }}>{operandA}</span></label>
                  <input type="range" min="0" max={modulus - 1} value={operandA}
                    onChange={(e) => setOperandA(Number(e.target.value))}
                    className="w-full accent-[var(--color-primary)]" />
                </div>
                <div>
                  <label className="text-xs flex justify-between mb-1">B <span className="font-mono" style={{ fontWeight: 700 }}>{operandB}</span></label>
                  <input type="range" min="0" max={modulus - 1} value={operandB}
                    onChange={(e) => setOperandB(Number(e.target.value))}
                    className="w-full accent-[var(--color-primary)]" />
                </div>
              </div>
            </ExperimentSidebar.Section>

            <ExperimentSidebar.Section title="Résultat" noDivider={operation !== 'multiply'}>
              <div className="font-mono text-xs mb-2 leading-relaxed">
                {operation === 'add' ? (
                  <>
                    {operandA} + {operandB} ≡ <span style={{ fontWeight: 700 }}>{results.sum}</span> (mod {modulus})
                    <div className="opacity-70 mt-0.5">{operandA + operandB} mod {modulus} = {results.sum}</div>
                  </>
                ) : (
                  <>
                    {operandA} × {operandB} ≡ <span style={{ fontWeight: 700 }}>{results.product}</span> (mod {modulus})
                    <div className="opacity-70 mt-0.5">{operandA * operandB} mod {modulus} = {results.product}</div>
                  </>
                )}
              </div>
              <div className="text-2xl text-center py-3 border border-[rgba(30,58,95,0.25)] font-mono" style={{ fontWeight: 700 }}>
                {currentResult}
              </div>
            </ExperimentSidebar.Section>

            {operation === 'multiply' && (
              <ExperimentSidebar.Section title={`Inverse de ${operandA}`} noDivider>
                {results.hasInverse ? (
                  <>
                    <div className="px-2 py-2 border border-[rgba(30,58,95,0.25)] text-center">
                      <div className="font-mono text-lg text-[var(--color-primary)]" style={{ fontWeight: 700 }}>{results.inverse}</div>
                      <div className="text-[11px] opacity-70 mt-1">{operandA} × {results.inverse} ≡ 1 (mod {modulus})</div>
                    </div>
                    <button
                      onClick={() => setHighlightInverse(!highlightInverse)}
                      className={`mt-2 w-full py-1.5 text-xs border border-[var(--color-primary)] transition-colors ${highlightInverse ? 'bg-[var(--color-primary)] text-white' : 'text-[var(--color-primary)] hover:bg-[rgba(30,58,95,0.06)]'}`}
                      style={{ fontFamily: 'var(--font-pencil)', fontWeight: 700 }}
                    >
                      {highlightInverse ? 'Masquer' : 'Afficher'} sur l'horloge
                    </button>
                  </>
                ) : (
                  <div className="px-2 py-1.5 border-l-2 border-orange-600 text-[11px]">
                    Aucun inverse (PGCD({operandA}, {modulus}) ≠ 1)
                  </div>
                )}
              </ExperimentSidebar.Section>
            )}
          </ExperimentSidebar>

          {/* Main Canvas Area */}
          <div>
            {/* Clock Visualization */}
            <div style={{
              backgroundColor: 'var(--color-surface)',
              borderRadius: 'var(--radius-lg)',
              padding: 'var(--space-xl)',
              boxShadow: 'var(--shadow-md)',
              marginBottom: 'var(--space-lg)'
            }}>
              <svg
                viewBox="0 0 400 400"
                style={{
                  width: '100%',
                  height: 'auto',
                  minHeight: '500px',
                  backgroundColor: 'white',
                  borderRadius: 'var(--radius-md)',
                  border: `1px solid var(--color-border)`
                }}
              >
                {/* Clock circle */}
                <circle
                  cx="200"
                  cy="200"
                  r="140"
                  fill="none"
                  stroke="var(--color-border)"
                  strokeWidth="2"
                />

                {/* Operation arcs */}
                {operation === 'add' && (
                  <>
                    {/* From A to A+B */}
                    {drawArc(operandA, results.sum, 'var(--color-accent)')}
                  </>
                )}

                {highlightInverse && results.inverse !== null && (
                  <>
                    {/* Highlight inverse relationship */}
                    {drawArc(operandA, results.inverse, 'var(--color-secondary)', true)}
                  </>
                )}

                {/* Number positions */}
                {clockPositions.map((pos) => {
                  const isA = pos.value === operandA;
                  const isB = pos.value === operandB;
                  const isResult = pos.value === currentResult;
                  const isInverse = highlightInverse && pos.value === results.inverse;

                  let fillColor = 'var(--color-muted)';
                  let strokeColor = 'var(--color-border)';
                  let textColor = 'var(--color-foreground)';
                  let radius = 18;

                  if (isResult && !isA && !isB) {
                    fillColor = 'var(--color-accent)';
                    strokeColor = 'var(--color-accent)';
                    textColor = 'white';
                    radius = 22;
                  } else if (isA) {
                    fillColor = 'var(--color-primary)';
                    strokeColor = 'var(--color-primary)';
                    textColor = 'white';
                    radius = 22;
                  } else if (isB) {
                    fillColor = 'var(--color-secondary)';
                    strokeColor = 'var(--color-secondary)';
                    textColor = 'white';
                    radius = 22;
                  } else if (isInverse) {
                    fillColor = 'var(--color-secondary)';
                    strokeColor = 'var(--color-secondary)';
                    textColor = 'white';
                    radius = 20;
                  }

                  return (
                    <g key={pos.value}>
                      <circle
                        cx={pos.x}
                        cy={pos.y}
                        r={radius}
                        fill={fillColor}
                        stroke={strokeColor}
                        strokeWidth="2"
                      />
                      <text
                        x={pos.x}
                        y={pos.y}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fontSize="14"
                        fontWeight="600"
                        fill={textColor}
                        fontFamily="var(--font-fira-code)"
                      >
                        {pos.value}
                      </text>
                    </g>
                  );
                })}

                {/* Center label */}
                <text
                  x="200"
                  y="200"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize="16"
                  fontWeight="700"
                  fill="var(--color-muted-foreground)"
                  fontFamily="var(--font-fira-code)"
                >
                  mod {modulus}
                </text>
              </svg>

              {/* Legend */}
              <div style={{
                display: 'flex',
                justifyContent: 'center',
                gap: 'var(--space-lg)',
                marginTop: 'var(--space-lg)',
                flexWrap: 'wrap'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                  <div style={{
                    width: '20px',
                    height: '20px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--color-primary)'
                  }} />
                  <span style={{ fontSize: '0.9rem' }}>A = {operandA}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                  <div style={{
                    width: '20px',
                    height: '20px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--color-secondary)'
                  }} />
                  <span style={{ fontSize: '0.9rem' }}>B = {operandB}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                  <div style={{
                    width: '20px',
                    height: '20px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--color-accent)'
                  }} />
                  <span style={{ fontSize: '0.9rem' }}>Résultat = {currentResult}</span>
                </div>
                {highlightInverse && results.inverse !== null && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                    <div style={{
                      width: '20px',
                      height: '20px',
                      borderRadius: '50%',
                      backgroundColor: 'var(--color-secondary)',
                      border: '2px dashed white'
                    }} />
                    <span style={{ fontSize: '0.9rem' }}>Inverse = {results.inverse}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Theory Sections */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-md)'
            }}>
              <CollapsibleSection title="Comprendre l'arithmétique modulaire" icon={BookOpen}>
                <div style={{
                  lineHeight: 1.7,
                  fontSize: '0.95rem',
                  color: 'var(--color-foreground)'
                }}>
                  <p style={{ marginTop: 0 }}>
                    L'<strong>arithmétique modulaire</strong> est un système arithmétique pour les nombres entiers,
                    où les nombres "s'enroulent" après avoir atteint une certaine valeur appelée le <strong>modulo</strong>.
                  </p>

                  <h4 style={{
                    fontSize: '1rem',
                    fontWeight: 600,
                    marginTop: 'var(--space-lg)',
                    marginBottom: 'var(--space-sm)',
                    color: 'var(--color-primary)'
                  }}>
                    Notation
                  </h4>

                  <div style={{
                    backgroundColor: 'var(--color-muted)',
                    padding: 'var(--space-md)',
                    borderRadius: 'var(--radius-md)',
                    fontFamily: 'var(--font-fira-code)',
                    fontSize: '1rem',
                    marginBottom: 'var(--space-md)'
                  }}>
                    a ≡ b (mod n)
                  </div>

                  <p>
                    Se lit : "a est congru à b modulo n". Cela signifie que a et b ont le même reste
                    lorsqu'ils sont divisés par n.
                  </p>

                  <h4 style={{
                    fontSize: '1rem',
                    fontWeight: 600,
                    marginTop: 'var(--space-lg)',
                    marginBottom: 'var(--space-sm)',
                    color: 'var(--color-primary)'
                  }}>
                    Propriétés
                  </h4>

                  <ul style={{ paddingLeft: 'var(--space-lg)' }}>
                    <li style={{ marginBottom: 'var(--space-sm)' }}>
                      <strong>Addition :</strong> (a + b) mod n = ((a mod n) + (b mod n)) mod n
                    </li>
                    <li style={{ marginBottom: 'var(--space-sm)' }}>
                      <strong>Multiplication :</strong> (a × b) mod n = ((a mod n) × (b mod n)) mod n
                    </li>
                    <li>
                      <strong>Inverse multiplicatif :</strong> Si PGCD(a, n) = 1, alors il existe un nombre b
                      tel que a × b ≡ 1 (mod n)
                    </li>
                  </ul>

                  <h4 style={{
                    fontSize: '1rem',
                    fontWeight: 600,
                    marginTop: 'var(--space-lg)',
                    marginBottom: 'var(--space-sm)',
                    color: 'var(--color-primary)'
                  }}>
                    Applications
                  </h4>

                  <p style={{ marginBottom: 0 }}>
                    L'arithmétique modulaire est fondamentale en cryptographie (RSA, Diffie-Hellman),
                    dans les codes correcteurs d'erreurs, les fonctions de hachage, et même dans la vie
                    quotidienne (horloges, calendriers).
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
                    title="Addition modulaire"
                    description="10 + 5 sur une horloge de 12 heures"
                    onActivate={exampleAddition}
                    icon={Play}
                  />
                  <GuidedExample
                    title="Multiplication modulaire"
                    description="5 × 7 modulo 12"
                    onActivate={exampleMultiplication}
                    icon={Play}
                  />
                  <GuidedExample
                    title="Inverse multiplicatif"
                    description="Trouver l'inverse de 3 modulo 7"
                    onActivate={exampleInverse}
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
