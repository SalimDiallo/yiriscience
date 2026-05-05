'use client';

import React, { useState, useMemo, useCallback } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  BookOpen,
  Play,
  RotateCw
} from 'lucide-react';
import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import GuidedExample from '@/components/pedagogy/GuidedExample';

type DistributionType = 'uniform' | 'exponential' | 'bernoulli' | 'discrete';

interface SampleMean {
  value: number;
  sampleIndex: number;
}

export default function CentralLimitTheoremPage() {
  const [distributionType, setDistributionType] = useState<DistributionType>('uniform');
  const [sampleSize, setSampleSize] = useState(30);
  const [numSamples, setNumSamples] = useState(1000);
  const [sampleMeans, setSampleMeans] = useState<SampleMean[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  // Generate a random number from the selected distribution
  const generateRandom = useCallback((type: DistributionType): number => {
    switch (type) {
      case 'uniform':
        return Math.random();

      case 'exponential':
        // Exponential distribution with λ = 1
        return -Math.log(1 - Math.random());

      case 'bernoulli':
        // Bernoulli with p = 0.5
        return Math.random() < 0.5 ? 0 : 1;

      case 'discrete':
        // Discrete uniform {1, 2, 3, 4, 5, 6} (like a die)
        return Math.floor(Math.random() * 6) + 1;

      default:
        return Math.random();
    }
  }, []);

  // Run simulation
  const runSimulation = useCallback(() => {
    setIsRunning(true);
    const means: SampleMean[] = [];

    for (let i = 0; i < numSamples; i++) {
      // Generate one sample of size sampleSize
      let sum = 0;
      for (let j = 0; j < sampleSize; j++) {
        sum += generateRandom(distributionType);
      }
      const mean = sum / sampleSize;
      means.push({ value: mean, sampleIndex: i });
    }

    setSampleMeans(means);
    setIsRunning(false);
  }, [distributionType, sampleSize, numSamples, generateRandom]);

  // Calculate statistics of sample means
  const statistics = useMemo(() => {
    if (sampleMeans.length === 0) {
      return { mean: 0, stdDev: 0, min: 0, max: 0 };
    }

    const values = sampleMeans.map(sm => sm.value);
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const variance = values.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / values.length;
    const stdDev = Math.sqrt(variance);
    const min = Math.min(...values);
    const max = Math.max(...values);

    return { mean, stdDev, min, max };
  }, [sampleMeans]);

  // Create histogram
  const histogram = useMemo(() => {
    if (sampleMeans.length === 0) {
      return { bins: [], binWidth: 0, maxCount: 0 };
    }

    const numBins = 40;
    const { min, max } = statistics;
    const range = max - min;
    const binWidth = range / numBins;

    const bins: { start: number; end: number; count: number; center: number }[] = [];
    for (let i = 0; i < numBins; i++) {
      const start = min + i * binWidth;
      const end = start + binWidth;
      const center = (start + end) / 2;
      bins.push({ start, end, count: 0, center });
    }

    // Count values in each bin
    sampleMeans.forEach(sm => {
      const binIndex = Math.min(
        Math.floor((sm.value - min) / binWidth),
        numBins - 1
      );
      if (binIndex >= 0 && binIndex < numBins) {
        bins[binIndex].count++;
      }
    });

    const maxCount = Math.max(...bins.map(b => b.count), 1);

    return { bins, binWidth, maxCount };
  }, [sampleMeans, statistics]);

  // Normal distribution overlay
  const normalCurve = useMemo(() => {
    if (sampleMeans.length === 0) return [];

    const { mean, stdDev } = statistics;
    const points: { x: number; y: number }[] = [];

    // Generate points for the normal curve
    const numPoints = 100;
    const { min, max } = statistics;
    const range = max - min;

    for (let i = 0; i <= numPoints; i++) {
      const x = min + (i / numPoints) * range;
      // Normal PDF
      const exponent = -Math.pow(x - mean, 2) / (2 * Math.pow(stdDev, 2));
      const coefficient = 1 / (stdDev * Math.sqrt(2 * Math.PI));
      const y = coefficient * Math.exp(exponent);
      points.push({ x, y });
    }

    return points;
  }, [sampleMeans, statistics]);

  const clearSimulation = useCallback(() => {
    setSampleMeans([]);
  }, []);

  const exampleUniform = useCallback(() => {
    setDistributionType('uniform');
    setSampleSize(30);
    setNumSamples(1000);
    setSampleMeans([]);
  }, []);

  const exampleExponential = useCallback(() => {
    setDistributionType('exponential');
    setSampleSize(50);
    setNumSamples(1000);
    setSampleMeans([]);
  }, []);

  const exampleDice = useCallback(() => {
    setDistributionType('discrete');
    setSampleSize(10);
    setNumSamples(1000);
    setSampleMeans([]);
  }, []);

  // Theoretical mean and std dev for each distribution
  const theoreticalStats = useMemo(() => {
    let mu = 0;
    let sigma = 0;

    switch (distributionType) {
      case 'uniform':
        mu = 0.5;
        sigma = Math.sqrt(1 / 12);
        break;
      case 'exponential':
        mu = 1;
        sigma = 1;
        break;
      case 'bernoulli':
        mu = 0.5;
        sigma = 0.5;
        break;
      case 'discrete':
        mu = 3.5;
        sigma = Math.sqrt(35 / 12);
        break;
    }

    // According to CLT, mean of sample means = mu
    // std dev of sample means = sigma / sqrt(n)
    const expectedMean = mu;
    const expectedStdDev = sigma / Math.sqrt(sampleSize);

    return { expectedMean, expectedStdDev, populationMu: mu, populationSigma: sigma };
  }, [distributionType, sampleSize]);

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
            Théorème Central Limite
          </h1>
          <p style={{
            fontSize: '1.1rem',
            opacity: 0.95,
            margin: 'var(--space-sm) 0 0 0',
            fontWeight: 300
          }}>
            Convergence vers la loi normale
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
            {/* Distribution Type */}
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
                Distribution de base
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                {[
                  { type: 'uniform' as DistributionType, label: 'Uniforme [0, 1]' },
                  { type: 'exponential' as DistributionType, label: 'Exponentielle (λ=1)' },
                  { type: 'bernoulli' as DistributionType, label: 'Bernoulli (p=0.5)' },
                  { type: 'discrete' as DistributionType, label: 'Dé (1-6)' }
                ].map(({ type, label }) => (
                  <button
                    key={type}
                    onClick={() => {
                      setDistributionType(type);
                      setSampleMeans([]);
                    }}
                    style={{
                      padding: 'var(--space-sm) var(--space-md)',
                      backgroundColor: distributionType === type ? 'var(--color-primary)' : 'transparent',
                      color: distributionType === type ? 'var(--color-on-primary)' : 'var(--color-foreground)',
                      border: `1px solid ${distributionType === type ? 'var(--color-primary)' : 'var(--color-border)'}`,
                      borderRadius: 'var(--radius-md)',
                      cursor: 'pointer',
                      fontSize: '0.9rem',
                      fontWeight: 500,
                      textAlign: 'left',
                      transition: `all var(--transition-base)`
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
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
                {/* Sample Size */}
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '0.85rem',
                    fontWeight: 500,
                    marginBottom: 'var(--space-xs)',
                    color: 'var(--color-muted-foreground)'
                  }}>
                    Taille échantillon (n): {sampleSize}
                  </label>
                  <input
                    type="range"
                    min="5"
                    max="100"
                    step="5"
                    value={sampleSize}
                    onChange={(e) => {
                      setSampleSize(Number(e.target.value));
                      setSampleMeans([]);
                    }}
                    style={{ width: '100%' }}
                  />
                  <div style={{
                    fontSize: '0.75rem',
                    color: 'var(--color-muted-foreground)',
                    marginTop: 'var(--space-xs)'
                  }}>
                    Nombre de valeurs par échantillon
                  </div>
                </div>

                {/* Number of Samples */}
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '0.85rem',
                    fontWeight: 500,
                    marginBottom: 'var(--space-xs)',
                    color: 'var(--color-muted-foreground)'
                  }}>
                    Nombre d'échantillons: {numSamples}
                  </label>
                  <input
                    type="range"
                    min="100"
                    max="5000"
                    step="100"
                    value={numSamples}
                    onChange={(e) => {
                      setNumSamples(Number(e.target.value));
                      setSampleMeans([]);
                    }}
                    style={{ width: '100%' }}
                  />
                  <div style={{
                    fontSize: '0.75rem',
                    color: 'var(--color-muted-foreground)',
                    marginTop: 'var(--space-xs)'
                  }}>
                    Combien de moyennes calculer
                  </div>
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
                {isRunning ? 'Simulation en cours...' : 'Lancer la simulation'}
              </button>

              {sampleMeans.length > 0 && (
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
            {sampleMeans.length > 0 && (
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
                      Moyenne observée
                    </div>
                    <div style={{
                      fontFamily: 'var(--font-fira-code)',
                      fontSize: '1.1rem',
                      fontWeight: 600,
                      color: 'var(--color-primary)'
                    }}>
                      {statistics.mean.toFixed(4)}
                    </div>
                    <div style={{
                      fontSize: '0.75rem',
                      color: 'var(--color-muted-foreground)'
                    }}>
                      Attendu: {theoreticalStats.expectedMean.toFixed(4)}
                    </div>
                  </div>

                  <div>
                    <div style={{
                      color: 'var(--color-muted-foreground)',
                      marginBottom: 'var(--space-xs)',
                      fontSize: '0.8rem'
                    }}>
                      Écart-type observé
                    </div>
                    <div style={{
                      fontFamily: 'var(--font-fira-code)',
                      fontSize: '1.1rem',
                      fontWeight: 600,
                      color: 'var(--color-accent)'
                    }}>
                      {statistics.stdDev.toFixed(4)}
                    </div>
                    <div style={{
                      fontSize: '0.75rem',
                      color: 'var(--color-muted-foreground)'
                    }}>
                      Attendu: {theoreticalStats.expectedStdDev.toFixed(4)}
                    </div>
                  </div>

                  <div style={{
                    padding: 'var(--space-sm)',
                    backgroundColor: 'var(--color-muted)',
                    borderRadius: 'var(--radius-md)',
                    fontSize: '0.8rem'
                  }}>
                    <div>Population μ = {theoreticalStats.populationMu.toFixed(2)}</div>
                    <div>Population σ = {theoreticalStats.populationSigma.toFixed(2)}</div>
                    <div style={{ marginTop: 'var(--space-xs)', fontWeight: 600 }}>
                      σ/√n = {theoreticalStats.expectedStdDev.toFixed(4)}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </aside>

          {/* Main Canvas Area */}
          <div>
            {/* Histogram */}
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
                Distribution des moyennes d'échantillons
              </h3>

              {sampleMeans.length === 0 ? (
                <div style={{
                  padding: 'var(--space-3xl)',
                  textAlign: 'center',
                  color: 'var(--color-muted-foreground)',
                  border: `2px dashed var(--color-border)`,
                  borderRadius: 'var(--radius-md)',
                  minHeight: '400px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexDirection: 'column',
                  gap: 'var(--space-md)'
                }}>
                  <Play size={48} opacity={0.3} />
                  <div style={{ fontSize: '1.1rem' }}>
                    Cliquez sur "Lancer la simulation" pour commencer
                  </div>
                </div>
              ) : (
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
                  {/* Axes */}
                  <line x1="60" y1="350" x2="760" y2="350" stroke="var(--color-border)" strokeWidth="2" />
                  <line x1="60" y1="50" x2="60" y2="350" stroke="var(--color-border)" strokeWidth="2" />

                  {/* Histogram bars */}
                  {histogram.bins.map((bin, index) => {
                    const barHeight = (bin.count / histogram.maxCount) * 280;
                    const barWidth = 680 / histogram.bins.length;
                    const x = 60 + index * barWidth;
                    const y = 350 - barHeight;

                    return (
                      <rect
                        key={index}
                        x={x}
                        y={y}
                        width={barWidth - 1}
                        height={barHeight}
                        fill="var(--color-accent)"
                        fillOpacity="0.7"
                        stroke="var(--color-accent)"
                        strokeWidth="1"
                      />
                    );
                  })}

                  {/* Normal curve overlay */}
                  {normalCurve.length > 0 && (() => {
                    const { min, max } = statistics;
                    const range = max - min;

                    // Scale normal curve to match histogram
                    const maxNormalY = Math.max(...normalCurve.map(p => p.y));
                    const scale = (histogram.maxCount / sampleMeans.length) * 280 / maxNormalY;

                    const pathData = normalCurve.map((point, i) => {
                      const x = 60 + ((point.x - min) / range) * 680;
                      const y = 350 - point.y * scale * sampleMeans.length;
                      return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
                    }).join(' ');

                    return (
                      <path
                        d={pathData}
                        stroke="var(--color-primary)"
                        strokeWidth="3"
                        fill="none"
                      />
                    );
                  })()}

                  {/* X-axis labels */}
                  <text x="60" y="370" fontSize="12" fill="var(--color-muted-foreground)" textAnchor="middle">
                    {statistics.min.toFixed(2)}
                  </text>
                  <text x="410" y="370" fontSize="12" fill="var(--color-muted-foreground)" textAnchor="middle">
                    {statistics.mean.toFixed(2)}
                  </text>
                  <text x="760" y="370" fontSize="12" fill="var(--color-muted-foreground)" textAnchor="middle">
                    {statistics.max.toFixed(2)}
                  </text>

                  {/* Y-axis label */}
                  <text x="30" y="200" fontSize="14" fill="var(--color-foreground)" fontWeight="600" textAnchor="middle" transform="rotate(-90 30 200)">
                    Fréquence
                  </text>

                  {/* Legend */}
                  <g transform="translate(600, 70)">
                    <rect x="0" y="0" width="20" height="15" fill="var(--color-accent)" fillOpacity="0.7" />
                    <text x="25" y="12" fontSize="12" fill="var(--color-foreground)">
                      Histogramme
                    </text>

                    <line x1="0" y1="30" x2="20" y2="30" stroke="var(--color-primary)" strokeWidth="3" />
                    <text x="25" y="35" fontSize="12" fill="var(--color-foreground)">
                      Courbe normale
                    </text>
                  </g>

                  {/* Pedagogical annotations - TCL formula and live comparison */}
                  {/* Top-left : TCL formula */}
                  <g>
                    <rect x="70" y="58" width="290" height="68" rx="4"
                      fill="white" stroke="var(--color-primary)" strokeWidth="1" opacity="0.95" />
                    <text x="80" y="76" fontSize="10" fontFamily="var(--font-fira-sans)"
                      fill="var(--color-primary)" fontWeight="700" letterSpacing="0.05em">
                      THÉORÈME CENTRAL LIMITE
                    </text>
                    <text x="80" y="94" fontSize="11" fontFamily="var(--font-fira-code)"
                      fill="#1F2937" fontWeight="700">
                      X̄ ~ N(μ, σ²/n)  pour n grand
                    </text>
                    <text x="80" y="110" fontSize="10" fontFamily="var(--font-fira-code)"
                      fill="#374151">
                      μ_X̄ = μ = {theoreticalStats.populationMu.toFixed(3)}
                    </text>
                    <text x="80" y="123" fontSize="10" fontFamily="var(--font-fira-code)"
                      fill="#374151">
                      σ_X̄ = σ/√n = {theoreticalStats.populationSigma.toFixed(3)}/√{sampleSize} ≈ {theoreticalStats.expectedStdDev.toFixed(4)}
                    </text>
                  </g>

                  {/* Comparison observed vs theoretical */}
                  {sampleMeans.length > 0 && (() => {
                    const meanError = Math.abs(statistics.mean - theoreticalStats.expectedMean);
                    const stdError = Math.abs(statistics.stdDev - theoreticalStats.expectedStdDev);
                    return (
                      <g>
                        <rect x="380" y="58" width="210" height="68" rx="4"
                          fill="#FEF3C7" stroke="#F59E0B" strokeWidth="1" opacity="0.95" />
                        <text x="390" y="76" fontSize="10" fontFamily="var(--font-fira-sans)"
                          fill="#92400E" fontWeight="700" letterSpacing="0.05em">
                          OBSERVÉ vs THÉORIQUE
                        </text>
                        <text x="390" y="94" fontSize="10" fontFamily="var(--font-fira-code)"
                          fill="#78350F">
                          X̄_obs = {statistics.mean.toFixed(3)} (Δ {meanError.toFixed(3)})
                        </text>
                        <text x="390" y="108" fontSize="10" fontFamily="var(--font-fira-code)"
                          fill="#78350F">
                          σ_obs = {statistics.stdDev.toFixed(3)} (Δ {stdError.toFixed(3)})
                        </text>
                        <text x="390" y="122" fontSize="9" fontFamily="var(--font-fira-sans)"
                          fill="#92400E" fontStyle="italic">
                          {sampleMeans.length} échantillons · n = {sampleSize}
                        </text>
                      </g>
                    );
                  })()}

                  {/* Mean vertical line annotation */}
                  {sampleMeans.length > 0 && (() => {
                    const { min, max } = statistics;
                    const range = max - min;
                    if (range === 0) return null;
                    const xMu = 60 + ((theoreticalStats.expectedMean - min) / range) * 680;
                    if (xMu < 60 || xMu > 760) return null;
                    return (
                      <g>
                        <line x1={xMu} y1="50" x2={xMu} y2="350"
                          stroke="#DC2626" strokeWidth="1.5" strokeDasharray="4,3" opacity="0.7" />
                        <text x={xMu + 4} y="48" fontSize="10"
                          fontFamily="var(--font-fira-code)" fill="#DC2626" fontWeight="700">
                          μ = {theoreticalStats.expectedMean.toFixed(2)}
                        </text>
                      </g>
                    );
                  })()}
                </svg>
              )}
            </div>

            {/* Theory Sections */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-md)'
            }}>
              <CollapsibleSection title="Comprendre le Théorème Central Limite" icon={BookOpen}>
                <div style={{
                  lineHeight: 1.7,
                  fontSize: '0.95rem',
                  color: 'var(--color-foreground)'
                }}>
                  <p style={{ marginTop: 0 }}>
                    Le <strong>Théorème Central Limite (TCL)</strong> est l'un des résultats les plus importants
                    en probabilité et statistique. Il établit que la somme (ou moyenne) d'un grand nombre de
                    variables aléatoires indépendantes tend vers une distribution normale, quelle que soit
                    la distribution d'origine.
                  </p>

                  <h4 style={{
                    fontSize: '1rem',
                    fontWeight: 600,
                    marginTop: 'var(--space-lg)',
                    marginBottom: 'var(--space-sm)',
                    color: 'var(--color-primary)'
                  }}>
                    Énoncé du théorème
                  </h4>

                  <p>
                    Soit X₁, X₂, ..., Xₙ des variables aléatoires indépendantes et identiquement distribuées
                    avec moyenne μ et variance σ². Alors la moyenne d'échantillon :
                  </p>

                  <div style={{
                    backgroundColor: 'var(--color-muted)',
                    padding: 'var(--space-md)',
                    borderRadius: 'var(--radius-md)',
                    fontFamily: 'var(--font-fira-code)',
                    fontSize: '1rem',
                    textAlign: 'center',
                    margin: 'var(--space-md) 0'
                  }}>
                    X̄ = (X₁ + X₂ + ... + Xₙ) / n
                  </div>

                  <p>
                    suit approximativement une loi normale N(μ, σ²/n) lorsque n est grand.
                  </p>

                  <h4 style={{
                    fontSize: '1rem',
                    fontWeight: 600,
                    marginTop: 'var(--space-lg)',
                    marginBottom: 'var(--space-sm)',
                    color: 'var(--color-primary)'
                  }}>
                    Implications
                  </h4>

                  <ul style={{ paddingLeft: 'var(--space-lg)' }}>
                    <li style={{ marginBottom: 'var(--space-sm)' }}>
                      <strong>Universalité :</strong> Fonctionne quelle que soit la distribution d'origine
                    </li>
                    <li style={{ marginBottom: 'var(--space-sm)' }}>
                      <strong>Précision :</strong> Plus n est grand, meilleure est l'approximation
                    </li>
                    <li style={{ marginBottom: 'var(--space-sm)' }}>
                      <strong>Réduction de variance :</strong> La variance de X̄ est σ²/n
                    </li>
                    <li>
                      <strong>Applications :</strong> Tests statistiques, intervalles de confiance, contrôle qualité
                    </li>
                  </ul>

                  <h4 style={{
                    fontSize: '1rem',
                    fontWeight: 600,
                    marginTop: 'var(--space-lg)',
                    marginBottom: 'var(--space-sm)',
                    color: 'var(--color-primary)'
                  }}>
                    Pourquoi c'est important
                  </h4>

                  <p style={{ marginBottom: 0 }}>
                    Le TCL explique pourquoi la distribution normale apparaît si fréquemment dans la nature et
                    justifie l'utilisation de méthodes statistiques basées sur la loi normale même quand les
                    données d'origine ne suivent pas cette loi.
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
                    title="Distribution uniforme"
                    description="Observer la convergence à partir d'une distribution uniforme"
                    onActivate={exampleUniform}
                    icon={Play}
                  />
                  <GuidedExample
                    title="Distribution exponentielle"
                    description="Convergence à partir d'une distribution asymétrique"
                    onActivate={exampleExponential}
                    icon={Play}
                  />
                  <GuidedExample
                    title="Lancer de dés"
                    description="Moyenne de 10 dés : un exemple classique du TCL"
                    onActivate={exampleDice}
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
