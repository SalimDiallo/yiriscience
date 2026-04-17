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

interface Scenario {
  id: string;
  name: string;
  description: string;
  eventA: string;
  eventB: string;
  priorA: number;
  likelihoodB_givenA: number;
  likelihoodB_givenNotA: number;
}

const scenarios: Scenario[] = [
  {
    id: 'medical',
    name: 'Test médical',
    description: 'Probabilité d\'avoir une maladie sachant un test positif',
    eventA: 'Patient malade',
    eventB: 'Test positif',
    priorA: 0.01,
    likelihoodB_givenA: 0.95,
    likelihoodB_givenNotA: 0.05
  },
  {
    id: 'spam',
    name: 'Filtre anti-spam',
    description: 'Probabilité qu\'un email soit un spam sachant qu\'il contient "gratuit"',
    eventA: 'Email est spam',
    eventB: 'Contient "gratuit"',
    priorA: 0.3,
    likelihoodB_givenA: 0.8,
    likelihoodB_givenNotA: 0.1
  },
  {
    id: 'factory',
    name: 'Contrôle qualité',
    description: 'Probabilité qu\'une pièce vienne d\'une machine défectueuse sachant qu\'elle est défectueuse',
    eventA: 'Machine A (défectueuse)',
    eventB: 'Pièce défectueuse',
    priorA: 0.2,
    likelihoodB_givenA: 0.15,
    likelihoodB_givenNotA: 0.02
  }
];

export default function BayesTheoremPage() {
  const [selectedScenario, setSelectedScenario] = useState<Scenario>(scenarios[0]);
  const [customMode, setCustomMode] = useState(false);

  // Custom parameters
  const [priorA, setPriorA] = useState(selectedScenario.priorA);
  const [likelihoodB_givenA, setLikelihoodB_givenA] = useState(selectedScenario.likelihoodB_givenA);
  const [likelihoodB_givenNotA, setLikelihoodB_givenNotA] = useState(selectedScenario.likelihoodB_givenNotA);

  // Bayes' Theorem calculations
  const calculations = useMemo(() => {
    const PA = customMode ? priorA : selectedScenario.priorA;
    const PB_A = customMode ? likelihoodB_givenA : selectedScenario.likelihoodB_givenA;
    const PB_notA = customMode ? likelihoodB_givenNotA : selectedScenario.likelihoodB_givenNotA;
    const PnotA = 1 - PA;

    // P(B) = P(B|A) * P(A) + P(B|¬A) * P(¬A)
    const PB = PB_A * PA + PB_notA * PnotA;

    // P(A|B) = P(B|A) * P(A) / P(B)
    const PA_B = (PB_A * PA) / PB;

    // Joint probabilities for tree diagram
    const P_A_and_B = PB_A * PA;
    const P_A_and_notB = (1 - PB_A) * PA;
    const P_notA_and_B = PB_notA * PnotA;
    const P_notA_and_notB = (1 - PB_notA) * PnotA;

    return {
      PA,
      PnotA,
      PB_A,
      PB_notA,
      PB,
      PA_B,
      P_A_and_B,
      P_A_and_notB,
      P_notA_and_B,
      P_notA_and_notB
    };
  }, [customMode, selectedScenario, priorA, likelihoodB_givenA, likelihoodB_givenNotA]);

  const loadScenario = useCallback((scenario: Scenario) => {
    setSelectedScenario(scenario);
    setCustomMode(false);
  }, []);

  const resetToDefault = useCallback(() => {
    setCustomMode(false);
    setPriorA(selectedScenario.priorA);
    setLikelihoodB_givenA(selectedScenario.likelihoodB_givenA);
    setLikelihoodB_givenNotA(selectedScenario.likelihoodB_givenNotA);
  }, [selectedScenario]);

  const formatPercent = (value: number): string => {
    return `${(value * 100).toFixed(2)}%`;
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
            Théorème de Bayes
          </h1>
          <p style={{
            fontSize: '1.1rem',
            opacity: 0.95,
            margin: 'var(--space-sm) 0 0 0',
            fontWeight: 300
          }}>
            Probabilités conditionnelles et inférence bayésienne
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
          gridTemplateColumns: '380px 1fr',
          gap: 'var(--space-xl)',
          alignItems: 'start'
        }}>
          {/* Sidebar */}
          <aside>
            {/* Scenario Selection */}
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
                Scénarios
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
                {scenarios.map(scenario => (
                  <button
                    key={scenario.id}
                    onClick={() => loadScenario(scenario)}
                    style={{
                      padding: 'var(--space-md)',
                      backgroundColor: selectedScenario.id === scenario.id && !customMode
                        ? 'var(--color-primary)'
                        : 'transparent',
                      color: selectedScenario.id === scenario.id && !customMode
                        ? 'var(--color-on-primary)'
                        : 'var(--color-foreground)',
                      border: `1px solid ${
                        selectedScenario.id === scenario.id && !customMode
                          ? 'var(--color-primary)'
                          : 'var(--color-border)'
                      }`,
                      borderRadius: 'var(--radius-md)',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: `all var(--transition-base)`
                    }}
                  >
                    <div style={{ fontWeight: 600, marginBottom: 'var(--space-xs)' }}>
                      {scenario.name}
                    </div>
                    <div style={{ fontSize: '0.85rem', opacity: 0.9 }}>
                      {scenario.description}
                    </div>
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
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 'var(--space-md)'
              }}>
                <h3 style={{
                  fontSize: '1rem',
                  fontWeight: 600,
                  margin: 0,
                  fontFamily: 'var(--font-fira-code)'
                }}>
                  Paramètres
                </h3>
                {customMode && (
                  <button
                    onClick={resetToDefault}
                    style={{
                      padding: 'var(--space-xs) var(--space-sm)',
                      backgroundColor: 'transparent',
                      color: 'var(--color-primary)',
                      border: `1px solid var(--color-primary)`,
                      borderRadius: 'var(--radius-sm)',
                      cursor: 'pointer',
                      fontSize: '0.75rem',
                      fontWeight: 500,
                      transition: `all var(--transition-base)`,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 'var(--space-xs)'
                    }}
                  >
                    <RotateCw size={12} />
                    Reset
                  </button>
                )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
                {/* P(A) */}
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '0.9rem',
                    fontWeight: 500,
                    marginBottom: 'var(--space-xs)',
                    color: 'var(--color-foreground)'
                  }}>
                    P(A) - Probabilité a priori
                  </label>
                  <div style={{
                    fontSize: '0.8rem',
                    color: 'var(--color-muted-foreground)',
                    marginBottom: 'var(--space-sm)'
                  }}>
                    {customMode ? 'Personnalisé' : selectedScenario.eventA}
                  </div>
                  <input
                    type="range"
                    min="0.01"
                    max="0.99"
                    step="0.01"
                    value={customMode ? priorA : selectedScenario.priorA}
                    onChange={(e) => {
                      setCustomMode(true);
                      setPriorA(Number(e.target.value));
                    }}
                    style={{ width: '100%', marginBottom: 'var(--space-xs)' }}
                  />
                  <div style={{
                    textAlign: 'center',
                    fontSize: '1.1rem',
                    fontWeight: 600,
                    color: 'var(--color-primary)',
                    fontFamily: 'var(--font-fira-code)'
                  }}>
                    {formatPercent(calculations.PA)}
                  </div>
                </div>

                {/* P(B|A) */}
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '0.9rem',
                    fontWeight: 500,
                    marginBottom: 'var(--space-xs)',
                    color: 'var(--color-foreground)'
                  }}>
                    P(B|A) - Vraisemblance
                  </label>
                  <div style={{
                    fontSize: '0.8rem',
                    color: 'var(--color-muted-foreground)',
                    marginBottom: 'var(--space-sm)'
                  }}>
                    {customMode ? 'P(B sachant A)' : `${selectedScenario.eventB} sachant ${selectedScenario.eventA}`}
                  </div>
                  <input
                    type="range"
                    min="0.01"
                    max="0.99"
                    step="0.01"
                    value={customMode ? likelihoodB_givenA : selectedScenario.likelihoodB_givenA}
                    onChange={(e) => {
                      setCustomMode(true);
                      setLikelihoodB_givenA(Number(e.target.value));
                    }}
                    style={{ width: '100%', marginBottom: 'var(--space-xs)' }}
                  />
                  <div style={{
                    textAlign: 'center',
                    fontSize: '1.1rem',
                    fontWeight: 600,
                    color: 'var(--color-accent)',
                    fontFamily: 'var(--font-fira-code)'
                  }}>
                    {formatPercent(calculations.PB_A)}
                  </div>
                </div>

                {/* P(B|¬A) */}
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '0.9rem',
                    fontWeight: 500,
                    marginBottom: 'var(--space-xs)',
                    color: 'var(--color-foreground)'
                  }}>
                    P(B|¬A) - Faux positif
                  </label>
                  <div style={{
                    fontSize: '0.8rem',
                    color: 'var(--color-muted-foreground)',
                    marginBottom: 'var(--space-sm)'
                  }}>
                    {customMode ? 'P(B sachant non-A)' : `${selectedScenario.eventB} sachant non ${selectedScenario.eventA}`}
                  </div>
                  <input
                    type="range"
                    min="0.01"
                    max="0.99"
                    step="0.01"
                    value={customMode ? likelihoodB_givenNotA : selectedScenario.likelihoodB_givenNotA}
                    onChange={(e) => {
                      setCustomMode(true);
                      setLikelihoodB_givenNotA(Number(e.target.value));
                    }}
                    style={{ width: '100%', marginBottom: 'var(--space-xs)' }}
                  />
                  <div style={{
                    textAlign: 'center',
                    fontSize: '1.1rem',
                    fontWeight: 600,
                    color: 'var(--color-secondary)',
                    fontFamily: 'var(--font-fira-code)'
                  }}>
                    {formatPercent(calculations.PB_notA)}
                  </div>
                </div>
              </div>
            </div>

            {/* Result */}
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
                marginBottom: 'var(--space-sm)',
                fontFamily: 'var(--font-fira-code)',
                opacity: 0.95
              }}>
                Résultat : P(A|B)
              </h3>
              <div style={{
                fontSize: '0.9rem',
                marginBottom: 'var(--space-md)',
                opacity: 0.9
              }}>
                Probabilité a posteriori
              </div>
              <div style={{
                fontSize: '2.5rem',
                fontWeight: 700,
                textAlign: 'center',
                fontFamily: 'var(--font-fira-code)',
                marginBottom: 'var(--space-sm)'
              }}>
                {formatPercent(calculations.PA_B)}
              </div>
              <div style={{
                fontSize: '0.85rem',
                textAlign: 'center',
                opacity: 0.9
              }}>
                {customMode ? 'P(A sachant B)' : `${selectedScenario.eventA} sachant ${selectedScenario.eventB}`}
              </div>
            </div>
          </aside>

          {/* Main Canvas Area */}
          <div>
            {/* Tree Diagram */}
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
                Arbre de probabilités
              </h3>

              <svg
                viewBox="0 0 800 400"
                style={{
                  width: '100%',
                  height: 'auto',
                  minHeight: '300px',
                  backgroundColor: 'white',
                  borderRadius: 'var(--radius-md)',
                  border: `1px solid var(--color-border)`
                }}
              >
                {/* Root */}
                <circle cx="100" cy="200" r="8" fill="var(--color-foreground)" />

                {/* First level branches */}
                <line x1="100" y1="200" x2="300" y2="100" stroke="var(--color-primary)" strokeWidth="2" />
                <line x1="100" y1="200" x2="300" y2="300" stroke="var(--color-muted-foreground)" strokeWidth="2" />

                {/* First level nodes */}
                <circle cx="300" cy="100" r="8" fill="var(--color-primary)" />
                <circle cx="300" cy="300" r="8" fill="var(--color-muted-foreground)" />

                {/* First level labels */}
                <text x="200" y="140" fontSize="14" fill="var(--color-primary)" fontWeight="600">
                  P(A) = {formatPercent(calculations.PA)}
                </text>
                <text x="200" y="280" fontSize="14" fill="var(--color-muted-foreground)" fontWeight="600">
                  P(¬A) = {formatPercent(calculations.PnotA)}
                </text>

                {/* Second level branches from A */}
                <line x1="300" y1="100" x2="500" y2="50" stroke="var(--color-accent)" strokeWidth="2" />
                <line x1="300" y1="100" x2="500" y2="150" stroke="var(--color-border)" strokeWidth="2" />

                {/* Second level branches from ¬A */}
                <line x1="300" y1="300" x2="500" y2="250" stroke="var(--color-secondary)" strokeWidth="2" />
                <line x1="300" y1="300" x2="500" y2="350" stroke="var(--color-border)" strokeWidth="2" />

                {/* Second level nodes */}
                <circle cx="500" cy="50" r="8" fill="var(--color-accent)" />
                <circle cx="500" cy="150" r="6" fill="var(--color-border)" />
                <circle cx="500" cy="250" r="8" fill="var(--color-secondary)" />
                <circle cx="500" cy="350" r="6" fill="var(--color-border)" />

                {/* Second level labels */}
                <text x="360" y="70" fontSize="13" fill="var(--color-accent)" fontWeight="500">
                  P(B|A) = {formatPercent(calculations.PB_A)}
                </text>
                <text x="360" y="145" fontSize="13" fill="var(--color-muted-foreground)" fontWeight="500">
                  P(¬B|A) = {formatPercent(1 - calculations.PB_A)}
                </text>
                <text x="360" y="245" fontSize="13" fill="var(--color-secondary)" fontWeight="500">
                  P(B|¬A) = {formatPercent(calculations.PB_notA)}
                </text>
                <text x="360" y="345" fontSize="13" fill="var(--color-muted-foreground)" fontWeight="500">
                  P(¬B|¬A) = {formatPercent(1 - calculations.PB_notA)}
                </text>

                {/* Final probabilities */}
                <text x="520" y="50" fontSize="14" fill="var(--color-accent)" fontWeight="700">
                  {formatPercent(calculations.P_A_and_B)}
                </text>
                <text x="520" y="155" fontSize="13" fill="var(--color-muted-foreground)">
                  {formatPercent(calculations.P_A_and_notB)}
                </text>
                <text x="520" y="250" fontSize="14" fill="var(--color-secondary)" fontWeight="700">
                  {formatPercent(calculations.P_notA_and_B)}
                </text>
                <text x="520" y="355" fontSize="13" fill="var(--color-muted-foreground)">
                  {formatPercent(calculations.P_notA_and_notB)}
                </text>

                {/* Event labels */}
                <text x="530" y="35" fontSize="12" fill="var(--color-foreground)" fontWeight="600">
                  A ∩ B
                </text>
                <text x="530" y="135" fontSize="12" fill="var(--color-muted-foreground)">
                  A ∩ ¬B
                </text>
                <text x="530" y="235" fontSize="12" fill="var(--color-foreground)" fontWeight="600">
                  ¬A ∩ B
                </text>
                <text x="530" y="335" fontSize="12" fill="var(--color-muted-foreground)">
                  ¬A ∩ ¬B
                </text>

                {/* P(B) calculation box */}
                <rect
                  x="620"
                  y="120"
                  width="160"
                  height="100"
                  fill="var(--color-muted)"
                  stroke="var(--color-border)"
                  strokeWidth="2"
                  rx="8"
                />
                <text x="700" y="145" fontSize="13" fill="var(--color-foreground)" fontWeight="600" textAnchor="middle">
                  P(B)
                </text>
                <text x="630" y="170" fontSize="12" fill="var(--color-foreground)">
                  = {formatPercent(calculations.P_A_and_B)}
                </text>
                <text x="630" y="190" fontSize="12" fill="var(--color-foreground)">
                  + {formatPercent(calculations.P_notA_and_B)}
                </text>
                <line x1="630" y1="195" x2="770" y2="195" stroke="var(--color-border)" strokeWidth="1" />
                <text x="700" y="212" fontSize="14" fill="var(--color-primary)" fontWeight="700" textAnchor="middle">
                  = {formatPercent(calculations.PB)}
                </text>
              </svg>
            </div>

            {/* Formula Breakdown */}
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
                Calcul détaillé
              </h3>

              <div style={{
                fontFamily: 'var(--font-fira-code)',
                fontSize: '0.95rem',
                lineHeight: 2,
                backgroundColor: 'var(--color-muted)',
                padding: 'var(--space-lg)',
                borderRadius: 'var(--radius-md)',
                border: `1px solid var(--color-border)`
              }}>
                <div style={{ marginBottom: 'var(--space-md)' }}>
                  <strong>Théorème de Bayes :</strong>
                </div>
                <div style={{ marginBottom: 'var(--space-lg)', paddingLeft: 'var(--space-md)' }}>
                  P(A|B) = <span style={{ color: 'var(--color-accent)' }}>P(B|A)</span> × <span style={{ color: 'var(--color-primary)' }}>P(A)</span> / <span style={{ color: 'var(--color-secondary)' }}>P(B)</span>
                </div>

                <div style={{ marginBottom: 'var(--space-md)' }}>
                  <strong>1. Calcul de P(B) :</strong>
                </div>
                <div style={{ marginBottom: 'var(--space-lg)', paddingLeft: 'var(--space-md)' }}>
                  P(B) = P(B|A) × P(A) + P(B|¬A) × P(¬A)<br />
                  P(B) = {formatPercent(calculations.PB_A)} × {formatPercent(calculations.PA)} + {formatPercent(calculations.PB_notA)} × {formatPercent(calculations.PnotA)}<br />
                  <strong style={{ color: 'var(--color-secondary)' }}>P(B) = {formatPercent(calculations.PB)}</strong>
                </div>

                <div style={{ marginBottom: 'var(--space-md)' }}>
                  <strong>2. Application de Bayes :</strong>
                </div>
                <div style={{ paddingLeft: 'var(--space-md)' }}>
                  P(A|B) = ({formatPercent(calculations.PB_A)} × {formatPercent(calculations.PA)}) / {formatPercent(calculations.PB)}<br />
                  P(A|B) = {formatPercent(calculations.P_A_and_B)} / {formatPercent(calculations.PB)}<br />
                  <strong style={{ color: 'var(--color-accent)', fontSize: '1.1rem' }}>P(A|B) = {formatPercent(calculations.PA_B)}</strong>
                </div>
              </div>
            </div>

            {/* Theory Sections */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-md)'
            }}>
              <CollapsibleSection title="Comprendre le théorème de Bayes" icon={BookOpen}>
                <div style={{
                  lineHeight: 1.7,
                  fontSize: '0.95rem',
                  color: 'var(--color-foreground)'
                }}>
                  <p style={{ marginTop: 0 }}>
                    Le <strong>théorème de Bayes</strong> permet de calculer la probabilité d'une cause
                    sachant l'observation d'un effet. C'est un outil fondamental en statistique et en
                    apprentissage automatique.
                  </p>

                  <h4 style={{
                    fontSize: '1rem',
                    fontWeight: 600,
                    marginTop: 'var(--space-lg)',
                    marginBottom: 'var(--space-sm)',
                    color: 'var(--color-primary)'
                  }}>
                    Formule
                  </h4>

                  <div style={{
                    backgroundColor: 'var(--color-muted)',
                    padding: 'var(--space-md)',
                    borderRadius: 'var(--radius-md)',
                    fontFamily: 'var(--font-fira-code)',
                    fontSize: '1.1rem',
                    textAlign: 'center',
                    margin: 'var(--space-md) 0'
                  }}>
                    P(A|B) = P(B|A) × P(A) / P(B)
                  </div>

                  <ul style={{ paddingLeft: 'var(--space-lg)' }}>
                    <li style={{ marginBottom: 'var(--space-sm)' }}>
                      <strong>P(A|B)</strong> : Probabilité a posteriori (ce qu'on cherche)
                    </li>
                    <li style={{ marginBottom: 'var(--space-sm)' }}>
                      <strong>P(B|A)</strong> : Vraisemblance (likelihood)
                    </li>
                    <li style={{ marginBottom: 'var(--space-sm)' }}>
                      <strong>P(A)</strong> : Probabilité a priori
                    </li>
                    <li>
                      <strong>P(B)</strong> : Probabilité de l'évidence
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
                    Le théorème de Bayes est utilisé dans de nombreux domaines : diagnostic médical,
                    filtrage de spam, reconnaissance de formes, systèmes de recommandation, et bien d'autres.
                    Il permet de mettre à jour nos croyances à la lumière de nouvelles informations.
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
                    title="Test médical"
                    description="Quelle est la probabilité d'être malade sachant un test positif ?"
                    onActivate={() => loadScenario(scenarios[0])}
                    icon={Play}
                  />
                  <GuidedExample
                    title="Filtre anti-spam"
                    description="Probabilité qu'un email soit un spam sachant qu'il contient certains mots"
                    onActivate={() => loadScenario(scenarios[1])}
                    icon={Play}
                  />
                  <GuidedExample
                    title="Contrôle qualité"
                    description="Identifier la machine défectueuse à partir des pièces défectueuses"
                    onActivate={() => loadScenario(scenarios[2])}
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
