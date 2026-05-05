'use client';

import React, { useState, useMemo, useCallback } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  BookOpen,
  Play,
  RotateCw,
  Lightbulb,
  TrendingUp
} from 'lucide-react';
import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import GuidedExample from '@/components/pedagogy/GuidedExample';
import FormulaBox from '@/components/pedagogy/FormulaBox';

interface Scenario {
  id: string;
  name: string;
  description: string;
  eventA: string;
  eventB: string;
  priorA: number;
  likelihoodB_givenA: number;
  likelihoodB_givenNotA: number;
  emoji: string;
  context: string;
  interpretation: string;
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
    likelihoodB_givenNotA: 0.05,
    emoji: '🏥',
    context: 'Une maladie rare touche 1% de la population. Le test est fiable à 95% (sensibilité), mais a 5% de faux positifs.',
    interpretation: 'Même avec un test positif, la probabilité d\'être malade reste faible à cause de la rareté de la maladie !'
  },
  {
    id: 'spam',
    name: 'Filtre anti-spam',
    description: 'Probabilité qu\'un email soit un spam sachant qu\'il contient "gratuit"',
    eventA: 'Email est spam',
    eventB: 'Contient "gratuit"',
    priorA: 0.3,
    likelihoodB_givenA: 0.8,
    likelihoodB_givenNotA: 0.1,
    emoji: '📧',
    context: '30% des emails sont des spams. 80% des spams contiennent "gratuit", contre 10% des emails légitimes.',
    interpretation: 'Le mot "gratuit" est un fort indicateur de spam, mais pas une certitude absolue.'
  },
  {
    id: 'factory',
    name: 'Contrôle qualité',
    description: 'Probabilité qu\'une pièce vienne d\'une machine défectueuse sachant qu\'elle est défectueuse',
    eventA: 'Machine A (défectueuse)',
    eventB: 'Pièce défectueuse',
    priorA: 0.2,
    likelihoodB_givenA: 0.15,
    likelihoodB_givenNotA: 0.02,
    emoji: '🏭',
    context: '20% des machines sont défectueuses. Elles produisent 15% de pièces défectueuses, contre 2% pour les bonnes machines.',
    interpretation: 'Une pièce défectueuse a plus de chances de venir de la machine défectueuse, mais ce n\'est pas certain.'
  }
];

export default function BayesTheoremPage() {
  const [selectedScenario, setSelectedScenario] = useState<Scenario>(scenarios[0]);
  const [customMode, setCustomMode] = useState(false);
  const [interactionCount, setInteractionCount] = useState(0);
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);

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

    // Calculate the multiplicative factor (how much Bayes updates our belief)
    const updateFactor = PA_B / PA;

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
      P_notA_and_notB,
      updateFactor
    };
  }, [customMode, selectedScenario, priorA, likelihoodB_givenA, likelihoodB_givenNotA]);

  const loadScenario = useCallback((scenario: Scenario) => {
    setSelectedScenario(scenario);
    setCustomMode(false);
    setInteractionCount(prev => prev + 1);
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

  // Contextual feedback messages
  const getContextualMessage = () => {
    if (interactionCount === 0) {
      return {
        emoji: '👋',
        message: 'Choisissez un scénario pour découvrir le théorème de Bayes en action !'
      };
    }

    if (interactionCount < 3) {
      return {
        emoji: '🔍',
        message: 'Explorez les différents scénarios pour comprendre comment Bayes met à jour les probabilités.'
      };
    }

    if (customMode) {
      return {
        emoji: '⚙️',
        message: 'Mode personnalisé : ajustez les paramètres pour voir l\'impact sur le résultat final.'
      };
    }

    const ratio = calculations.PA_B / calculations.PA;
    if (ratio > 5) {
      return {
        emoji: '📈',
        message: `L'observation de B augmente fortement la probabilité de A (×${ratio.toFixed(1)}) !`
      };
    } else if (ratio < 0.5) {
      return {
        emoji: '📉',
        message: `L'observation de B diminue la probabilité de A. B est contre-indicatif.`
      };
    }

    return {
      emoji: '✨',
      message: `Bayes met à jour notre croyance : P(A) passe de ${formatPercent(calculations.PA)} à ${formatPercent(calculations.PA_B)}.`
    };
  };

  const contextualMessage = getContextualMessage();

  // Node hover explanations
  const getNodeExplanation = (nodeId: string) => {
    const explanations: Record<string, string> = {
      'root': 'Point de départ : aucune information',
      'A': `Probabilité a priori : ${formatPercent(calculations.PA)}`,
      'notA': `Probabilité du complémentaire : ${formatPercent(calculations.PnotA)}`,
      'A_B': `Vraisemblance : ${formatPercent(calculations.PB_A)}`,
      'A_notB': `Complémentaire : ${formatPercent(1 - calculations.PB_A)}`,
      'notA_B': `Faux positif : ${formatPercent(calculations.PB_notA)}`,
      'notA_notB': `Vrai négatif : ${formatPercent(1 - calculations.PB_notA)}`,
      'final_A_B': `Probabilité conjointe : ${formatPercent(calculations.P_A_and_B)}`,
      'final_notA_B': `Probabilité conjointe : ${formatPercent(calculations.P_notA_and_B)}`
    };
    return explanations[nodeId] || '';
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
            {/* Contextual Feedback */}
            <div style={{
              backgroundColor: 'var(--color-muted)',
              borderRadius: 'var(--radius-lg)',
              padding: 'var(--space-md)',
              marginBottom: 'var(--space-lg)',
              border: `2px solid var(--color-border)`,
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-md)'
            }}>
              <div style={{ fontSize: '2rem' }}>{contextualMessage.emoji}</div>
              <div style={{ fontSize: '0.9rem', lineHeight: 1.5 }}>
                {contextualMessage.message}
              </div>
            </div>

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
                    <div style={{
                      fontWeight: 600,
                      marginBottom: 'var(--space-xs)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 'var(--space-sm)'
                    }}>
                      <span>{scenario.emoji}</span>
                      <span>{scenario.name}</span>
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
                      setInteractionCount(prev => prev + 1);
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
                      setInteractionCount(prev => prev + 1);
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
                      setInteractionCount(prev => prev + 1);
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
              boxShadow: 'var(--shadow-md)',
              position: 'relative',
              overflow: 'hidden'
            }}>
              {/* Ping animation */}
              <div style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: '200px',
                height: '200px',
                borderRadius: '50%',
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                animation: 'ping 2s cubic-bezier(0, 0, 0.2, 1) infinite'
              }} />

              <h3 style={{
                fontSize: '1rem',
                fontWeight: 600,
                marginBottom: 'var(--space-sm)',
                fontFamily: 'var(--font-fira-code)',
                opacity: 0.95,
                position: 'relative',
                zIndex: 1
              }}>
                Résultat : P(A|B)
              </h3>
              <div style={{
                fontSize: '0.9rem',
                marginBottom: 'var(--space-md)',
                opacity: 0.9,
                position: 'relative',
                zIndex: 1
              }}>
                Probabilité a posteriori
              </div>
              <div style={{
                fontSize: '2.5rem',
                fontWeight: 700,
                textAlign: 'center',
                fontFamily: 'var(--font-fira-code)',
                marginBottom: 'var(--space-sm)',
                position: 'relative',
                zIndex: 1
              }}>
                {formatPercent(calculations.PA_B)}
              </div>
              <div style={{
                fontSize: '0.85rem',
                textAlign: 'center',
                opacity: 0.9,
                position: 'relative',
                zIndex: 1
              }}>
                {customMode ? 'P(A sachant B)' : `${selectedScenario.eventA} sachant ${selectedScenario.eventB}`}
              </div>
            </div>
          </aside>

          {/* Main Canvas Area */}
          <div>
            {/* Scenario Context */}
            {!customMode && (
              <div style={{
                backgroundColor: '#fef3c7',
                borderLeft: '4px solid #f59e0b',
                borderRadius: 'var(--radius-md)',
                padding: 'var(--space-lg)',
                marginBottom: 'var(--space-lg)',
                color: '#92400e'
              }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 'var(--space-md)'
                }}>
                  <Lightbulb size={24} style={{ flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <h4 style={{
                      fontSize: '1rem',
                      fontWeight: 600,
                      margin: '0 0 var(--space-sm) 0'
                    }}>
                      Contexte : {selectedScenario.name}
                    </h4>
                    <p style={{ margin: '0 0 var(--space-sm) 0', fontSize: '0.9rem' }}>
                      {selectedScenario.context}
                    </p>
                    <p style={{
                      margin: 0,
                      fontSize: '0.9rem',
                      fontWeight: 600,
                      fontStyle: 'italic'
                    }}>
                      💡 {selectedScenario.interpretation}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Comparison Visualization */}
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
                marginBottom: 'var(--space-sm)',
                fontFamily: 'var(--font-fira-code)',
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-sm)'
              }}>
                <TrendingUp size={20} />
                Impact de l'observation de B
              </h3>
              <p style={{
                fontSize: '0.9rem',
                color: 'var(--color-muted-foreground)',
                marginBottom: 'var(--space-lg)'
              }}>
                Comment la probabilité de A change-t-elle après avoir observé B ?
              </p>

              <svg
                viewBox="0 0 800 200"
                style={{
                  width: '100%',
                  height: 'auto'
                }}
              >
                {/* Seyes background */}
                <defs>
                  <pattern id="seyes-lines-bayes" width="100" height="32" patternUnits="userSpaceOnUse">
                    <line x1="0" y1="8" x2="100" y2="8" stroke="#e8f1f8" strokeWidth="0.5" />
                    <line x1="0" y1="16" x2="100" y2="16" stroke="#e8f1f8" strokeWidth="0.5" />
                    <line x1="0" y1="24" x2="100" y2="24" stroke="#e8f1f8" strokeWidth="0.5" />
                    <line x1="0" y1="32" x2="100" y2="32" stroke="#d1e3f5" strokeWidth="1" />
                  </pattern>
                </defs>
                <rect width="800" height="200" fill="url(#seyes-lines-bayes)" />

                {/* P(A) bar */}
                <rect
                  x="100"
                  y={150 - calculations.PA * 120}
                  width="120"
                  height={calculations.PA * 120}
                  fill="rgb(59, 130, 246)"
                  opacity="0.7"
                />
                <text
                  x="160"
                  y="170"
                  fontSize="14"
                  fill="var(--color-foreground)"
                  fontWeight="600"
                  textAnchor="middle"
                >
                  P(A) = {formatPercent(calculations.PA)}
                </text>
                <text
                  x="160"
                  y="185"
                  fontSize="12"
                  fill="var(--color-muted-foreground)"
                  textAnchor="middle"
                >
                  Avant observation
                </text>

                {/* Arrow */}
                <path
                  d="M 240 100 L 360 100"
                  stroke="var(--color-foreground)"
                  strokeWidth="2"
                  fill="none"
                  markerEnd="url(#arrowhead)"
                />
                <defs>
                  <marker
                    id="arrowhead"
                    markerWidth="10"
                    markerHeight="10"
                    refX="9"
                    refY="3"
                    orient="auto"
                  >
                    <polygon points="0 0, 10 3, 0 6" fill="var(--color-foreground)" />
                  </marker>
                </defs>
                <text
                  x="300"
                  y="90"
                  fontSize="13"
                  fill="var(--color-foreground)"
                  fontWeight="500"
                  textAnchor="middle"
                >
                  Observer B
                </text>

                {/* P(A|B) bar */}
                <rect
                  x="480"
                  y={150 - calculations.PA_B * 120}
                  width="120"
                  height={calculations.PA_B * 120}
                  fill="rgb(168, 85, 247)"
                  opacity="0.8"
                >
                  <animate
                    attributeName="opacity"
                    values="0.6;0.9;0.6"
                    dur="2s"
                    repeatCount="indefinite"
                  />
                </rect>
                <text
                  x="540"
                  y="170"
                  fontSize="14"
                  fill="var(--color-foreground)"
                  fontWeight="700"
                  textAnchor="middle"
                >
                  P(A|B) = {formatPercent(calculations.PA_B)}
                </text>
                <text
                  x="540"
                  y="185"
                  fontSize="12"
                  fill="var(--color-muted-foreground)"
                  textAnchor="middle"
                >
                  Après observation
                </text>

                {/* Multiplicative factor */}
                <text
                  x="540"
                  y="30"
                  fontSize="16"
                  fill="var(--color-accent)"
                  fontWeight="700"
                  textAnchor="middle"
                >
                  {calculations.updateFactor > 1 ? '↗' : '↘'} ×{calculations.updateFactor.toFixed(2)}
                </text>

                {/* Pedagogical annotation - Bayes formula plugged in */}
                <g>
                  <rect x="660" y="56" width="135" height="88" rx="4"
                    fill="white" stroke="rgb(168, 85, 247)" strokeWidth="1" opacity="0.95" />
                  <text x="668" y="72" fontSize="9" fontFamily="var(--font-fira-sans)"
                    fill="rgb(126, 34, 206)" fontWeight="700" letterSpacing="0.05em">
                    BAYES APPLIQUÉ
                  </text>
                  <text x="668" y="88" fontSize="10" fontFamily="var(--font-fira-code)"
                    fill="#374151">
                    P(B|A)·P(A)
                  </text>
                  <line x1="668" y1="92" x2="788" y2="92" stroke="#374151" strokeWidth="0.7" />
                  <text x="668" y="104" fontSize="10" fontFamily="var(--font-fira-code)"
                    fill="#374151">
                    P(B)
                  </text>
                  <text x="668" y="120" fontSize="9" fontFamily="var(--font-fira-code)"
                    fill="rgb(126, 34, 206)" fontWeight="700">
                    = {formatPercent(calculations.PB_A)}·{formatPercent(calculations.PA)}
                  </text>
                  <text x="668" y="132" fontSize="9" fontFamily="var(--font-fira-code)"
                    fill="rgb(126, 34, 206)" fontWeight="700">
                    / {formatPercent(calculations.PB)}
                  </text>
                  <text x="668" y="142" fontSize="9" fontFamily="var(--font-fira-code)"
                    fill="rgb(126, 34, 206)" fontWeight="700">
                    = {formatPercent(calculations.PA_B)}
                  </text>
                </g>
              </svg>
            </div>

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
                marginBottom: 'var(--space-md)',
                fontFamily: 'var(--font-fira-code)'
              }}>
                Arbre de probabilités
              </h3>
              <p style={{
                fontSize: '0.85rem',
                color: 'var(--color-muted-foreground)',
                marginBottom: 'var(--space-lg)'
              }}>
                Survolez les nœuds pour comprendre chaque probabilité
              </p>

              <svg
                viewBox="0 0 800 400"
                style={{
                  width: '100%',
                  height: 'auto',
                  minHeight: '300px'
                }}
              >
                {/* Seyes background */}
                <rect width="800" height="400" fill="url(#seyes-lines-bayes)" />

                {/* Root */}
                <circle
                  cx="100"
                  cy="200"
                  r="8"
                  fill="var(--color-foreground)"
                  style={{ cursor: 'pointer' }}
                  onMouseEnter={() => setHoveredNode('root')}
                  onMouseLeave={() => setHoveredNode(null)}
                />
                {hoveredNode === 'root' && (
                  <g>
                    <rect x="50" y="170" width="120" height="25" fill="rgba(0,0,0,0.8)" rx="4" />
                    <text x="110" y="188" fontSize="11" fill="white" textAnchor="middle">
                      {getNodeExplanation('root')}
                    </text>
                  </g>
                )}

                {/* First level branches */}
                <line x1="100" y1="200" x2="300" y2="100" stroke="var(--color-primary)" strokeWidth="2" />
                <line x1="100" y1="200" x2="300" y2="300" stroke="var(--color-muted-foreground)" strokeWidth="2" />

                {/* First level nodes */}
                <circle
                  cx="300"
                  cy="100"
                  r="8"
                  fill="var(--color-primary)"
                  style={{ cursor: 'pointer' }}
                  onMouseEnter={() => setHoveredNode('A')}
                  onMouseLeave={() => setHoveredNode(null)}
                />
                <circle
                  cx="300"
                  cy="300"
                  r="8"
                  fill="var(--color-muted-foreground)"
                  style={{ cursor: 'pointer' }}
                  onMouseEnter={() => setHoveredNode('notA')}
                  onMouseLeave={() => setHoveredNode(null)}
                />

                {/* First level labels */}
                <text x="200" y="140" fontSize="14" fill="var(--color-primary)" fontWeight="600">
                  P(A) = {formatPercent(calculations.PA)}
                </text>
                <text x="200" y="280" fontSize="14" fill="var(--color-muted-foreground)" fontWeight="600">
                  P(¬A) = {formatPercent(calculations.PnotA)}
                </text>

                {/* Hover explanations for first level */}
                {hoveredNode === 'A' && (
                  <g>
                    <rect x="240" y="70" width="180" height="25" fill="rgba(59, 130, 246, 0.9)" rx="4" />
                    <text x="330" y="88" fontSize="11" fill="white" textAnchor="middle" fontWeight="600">
                      {getNodeExplanation('A')}
                    </text>
                  </g>
                )}
                {hoveredNode === 'notA' && (
                  <g>
                    <rect x="220" y="270" width="200" height="25" fill="rgba(0,0,0,0.8)" rx="4" />
                    <text x="320" y="288" fontSize="11" fill="white" textAnchor="middle">
                      {getNodeExplanation('notA')}
                    </text>
                  </g>
                )}

                {/* Second level branches from A */}
                <line x1="300" y1="100" x2="500" y2="50" stroke="var(--color-accent)" strokeWidth="2" />
                <line x1="300" y1="100" x2="500" y2="150" stroke="var(--color-border)" strokeWidth="2" />

                {/* Second level branches from ¬A */}
                <line x1="300" y1="300" x2="500" y2="250" stroke="var(--color-secondary)" strokeWidth="2" />
                <line x1="300" y1="300" x2="500" y2="350" stroke="var(--color-border)" strokeWidth="2" />

                {/* Second level nodes */}
                <circle
                  cx="500"
                  cy="50"
                  r="8"
                  fill="var(--color-accent)"
                  style={{ cursor: 'pointer' }}
                  onMouseEnter={() => setHoveredNode('A_B')}
                  onMouseLeave={() => setHoveredNode(null)}
                />
                <circle
                  cx="500"
                  cy="150"
                  r="6"
                  fill="var(--color-border)"
                  style={{ cursor: 'pointer' }}
                  onMouseEnter={() => setHoveredNode('A_notB')}
                  onMouseLeave={() => setHoveredNode(null)}
                />
                <circle
                  cx="500"
                  cy="250"
                  r="8"
                  fill="var(--color-secondary)"
                  style={{ cursor: 'pointer' }}
                  onMouseEnter={() => setHoveredNode('notA_B')}
                  onMouseLeave={() => setHoveredNode(null)}
                />
                <circle
                  cx="500"
                  cy="350"
                  r="6"
                  fill="var(--color-border)"
                  style={{ cursor: 'pointer' }}
                  onMouseEnter={() => setHoveredNode('notA_notB')}
                  onMouseLeave={() => setHoveredNode(null)}
                />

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

                {/* Hover explanations for second level */}
                {hoveredNode === 'A_B' && (
                  <g>
                    <rect x="420" y="25" width="150" height="25" fill="rgba(168, 85, 247, 0.9)" rx="4" />
                    <text x="495" y="43" fontSize="11" fill="white" textAnchor="middle" fontWeight="600">
                      {getNodeExplanation('A_B')}
                    </text>
                  </g>
                )}
                {hoveredNode === 'notA_B' && (
                  <g>
                    <rect x="430" y="225" width="140" height="25" fill="rgba(234, 88, 12, 0.9)" rx="4" />
                    <text x="500" y="243" fontSize="11" fill="white" textAnchor="middle" fontWeight="600">
                      {getNodeExplanation('notA_B')}
                    </text>
                  </g>
                )}

                {/* Final probabilities */}
                <text
                  x="520"
                  y="50"
                  fontSize="14"
                  fill="var(--color-accent)"
                  fontWeight="700"
                  onMouseEnter={() => setHoveredNode('final_A_B')}
                  onMouseLeave={() => setHoveredNode(null)}
                  style={{ cursor: 'pointer' }}
                >
                  {formatPercent(calculations.P_A_and_B)}
                </text>
                <text x="520" y="155" fontSize="13" fill="var(--color-muted-foreground)">
                  {formatPercent(calculations.P_A_and_notB)}
                </text>
                <text
                  x="520"
                  y="250"
                  fontSize="14"
                  fill="var(--color-secondary)"
                  fontWeight="700"
                  onMouseEnter={() => setHoveredNode('final_notA_B')}
                  onMouseLeave={() => setHoveredNode(null)}
                  style={{ cursor: 'pointer' }}
                >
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
            <div style={{ marginBottom: 'var(--space-lg)' }}>
              <FormulaBox title="Théorème de Bayes">
                <div style={{
                  fontFamily: 'var(--font-fira-code)',
                  fontSize: '0.95rem',
                  lineHeight: 2
                }}>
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
              </FormulaBox>
            </div>

            {/* Theory Sections */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-md)'
            }}>
              <CollapsibleSection title="Pourquoi c'est contre-intuitif ?" icon={Lightbulb} defaultOpen={false}>
                <div style={{
                  lineHeight: 1.7,
                  fontSize: '0.95rem',
                  color: 'var(--color-foreground)'
                }}>
                  <p style={{ marginTop: 0 }}>
                    Le <strong>paradoxe de Bayes</strong> survient quand un test très fiable donne un résultat positif,
                    mais que la probabilité d'avoir réellement la condition reste faible. Pourquoi ?
                  </p>

                  <h4 style={{
                    fontSize: '1rem',
                    fontWeight: 600,
                    marginTop: 'var(--space-lg)',
                    marginBottom: 'var(--space-sm)',
                    color: 'var(--color-primary)'
                  }}>
                    Le piège de l'intuition
                  </h4>

                  <p>
                    Notre intuition nous dit : "Test fiable à 95% → Si test positif, 95% de chances d'être malade".
                    Mais c'est <strong>faux</strong> ! La fiabilité du test (95%) n'est pas la même chose que la
                    probabilité d'être malade sachant un test positif.
                  </p>

                  <h4 style={{
                    fontSize: '1rem',
                    fontWeight: 600,
                    marginTop: 'var(--space-lg)',
                    marginBottom: 'var(--space-sm)',
                    color: 'var(--color-primary)'
                  }}>
                    L'importance de la prévalence
                  </h4>

                  <div style={{
                    backgroundColor: 'var(--color-muted)',
                    padding: 'var(--space-md)',
                    borderRadius: 'var(--radius-md)',
                    margin: 'var(--space-md) 0'
                  }}>
                    <strong>Exemple concret :</strong><br />
                    Imaginons 10 000 personnes testées :<br />
                    • Malades réels : 100 (1%)<br />
                    • Tests positifs chez malades : 95 (95% de sensibilité)<br />
                    • Tests positifs chez sains : 495 (5% de 9900 sains)<br />
                    <br />
                    <strong>Total tests positifs : 590</strong><br />
                    Vraiment malades parmi eux : 95/590 = <span style={{ color: 'var(--color-accent)', fontWeight: 600 }}>16%</span>
                  </div>

                  <p>
                    Les faux positifs (495) sont beaucoup plus nombreux que les vrais positifs (95) car la population
                    saine est beaucoup plus grande. C'est pourquoi Bayes corrige notre intuition en tenant compte de
                    la <strong>probabilité a priori</strong>.
                  </p>

                  <h4 style={{
                    fontSize: '1rem',
                    fontWeight: 600,
                    marginTop: 'var(--space-lg)',
                    marginBottom: 'var(--space-sm)',
                    color: 'var(--color-primary)'
                  }}>
                    La clé : le taux de base
                  </h4>

                  <p style={{ marginBottom: 0 }}>
                    Le théorème de Bayes force à considérer le <strong>taux de base</strong> (base rate), c'est-à-dire
                    la prévalence de la condition dans la population. Plus la condition est rare, plus il faut de
                    preuves pour confirmer un diagnostic positif.
                  </p>
                </div>
              </CollapsibleSection>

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
                    Vocabulaire
                  </h4>

                  <ul style={{ paddingLeft: 'var(--space-lg)' }}>
                    <li style={{ marginBottom: 'var(--space-sm)' }}>
                      <strong>P(A|B)</strong> : Probabilité a posteriori (ce qu'on cherche)
                    </li>
                    <li style={{ marginBottom: 'var(--space-sm)' }}>
                      <strong>P(B|A)</strong> : Vraisemblance (likelihood) - probabilité d'observer B sachant A
                    </li>
                    <li style={{ marginBottom: 'var(--space-sm)' }}>
                      <strong>P(A)</strong> : Probabilité a priori - notre croyance initiale
                    </li>
                    <li>
                      <strong>P(B)</strong> : Probabilité de l'évidence - normalisation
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
                    filtrage de spam, reconnaissance de formes, systèmes de recommandation, analyse de risque,
                    et bien d'autres. Il permet de mettre à jour nos croyances à la lumière de nouvelles informations.
                  </p>
                </div>
              </CollapsibleSection>

              <CollapsibleSection title="Exemples guidés" icon={BookOpen} defaultOpen={false}>
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 'var(--space-md)'
                }}>
                  {scenarios.map(scenario => (
                    <GuidedExample
                      key={scenario.id}
                      title={`${scenario.emoji} ${scenario.name}`}
                      description={scenario.description}
                      onActivate={() => loadScenario(scenario)}
                      icon={Play}
                    />
                  ))}
                </div>
              </CollapsibleSection>
            </div>
          </div>
        </div>
      </main>

      <style jsx>{`
        @keyframes ping {
          75%, 100% {
            transform: translate(-50%, -50%) scale(2);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}
