'use client';

import React, { useState, useMemo, useCallback } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  BookOpen,
  Play,
  Trash2,
  Plus
} from 'lucide-react';
import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import GuidedExample from '@/components/pedagogy/GuidedExample';

type GateType = 'AND' | 'OR' | 'NOT' | 'NAND' | 'NOR' | 'XOR' | 'XNOR';

interface Gate {
  id: string;
  type: GateType;
  inputA: boolean;
  inputB: boolean;
  output: boolean;
  x: number;
  y: number;
}

// Logic gate truth functions
const gateLogic: Record<GateType, (a: boolean, b: boolean) => boolean> = {
  'AND': (a, b) => a && b,
  'OR': (a, b) => a || b,
  'NOT': (a, _) => !a,
  'NAND': (a, b) => !(a && b),
  'NOR': (a, b) => !(a || b),
  'XOR': (a, b) => a !== b,
  'XNOR': (a, b) => a === b,
};

// Gate descriptions
const gateDescriptions: Record<GateType, string> = {
  'AND': 'Sortie vraie si A ET B sont vrais',
  'OR': 'Sortie vraie si A OU B est vrai',
  'NOT': 'Inverse l\'entrée (négation)',
  'NAND': 'Inverse de AND (NOT AND)',
  'NOR': 'Inverse de OR (NOT OR)',
  'XOR': 'Sortie vraie si A est différent de B',
  'XNOR': 'Sortie vraie si A est égal à B',
};

export default function LogicGatesPage() {
  const [selectedGate, setSelectedGate] = useState<GateType>('AND');
  const [inputA, setInputA] = useState(false);
  const [inputB, setInputB] = useState(false);
  const [circuit, setCircuit] = useState<Gate[]>([]);
  const [showTruthTable, setShowTruthTable] = useState(true);

  // Calculate output for selected gate
  const currentOutput = useMemo(() => {
    return gateLogic[selectedGate](inputA, inputB);
  }, [selectedGate, inputA, inputB]);

  // Generate truth table for selected gate
  const truthTable = useMemo(() => {
    const rows: { a: boolean; b: boolean; output: boolean }[] = [];

    for (const a of [false, true]) {
      for (const b of [false, true]) {
        const output = gateLogic[selectedGate](a, b);
        rows.push({ a, b, output });
      }
    }

    return rows;
  }, [selectedGate]);

  const addGateToCircuit = useCallback(() => {
    const newGate: Gate = {
      id: `gate-${Date.now()}`,
      type: selectedGate,
      inputA,
      inputB,
      output: currentOutput,
      x: Math.random() * 400 + 50,
      y: Math.random() * 200 + 50
    };

    setCircuit(prev => [...prev, newGate]);
  }, [selectedGate, inputA, inputB, currentOutput]);

  const removeGate = useCallback((id: string) => {
    setCircuit(prev => prev.filter(g => g.id !== id));
  }, []);

  const clearCircuit = useCallback(() => {
    setCircuit([]);
  }, []);

  // Example circuits
  const halfAdder = useCallback(() => {
    setCircuit([
      {
        id: 'xor-sum',
        type: 'XOR',
        inputA: true,
        inputB: false,
        output: true,
        x: 200,
        y: 100
      },
      {
        id: 'and-carry',
        type: 'AND',
        inputA: true,
        inputB: false,
        output: false,
        x: 200,
        y: 200
      }
    ]);
  }, []);

  const fullAdder = useCallback(() => {
    setCircuit([
      {
        id: 'xor1',
        type: 'XOR',
        inputA: true,
        inputB: true,
        output: false,
        x: 150,
        y: 80
      },
      {
        id: 'xor2',
        type: 'XOR',
        inputA: false,
        inputB: false,
        output: false,
        x: 300,
        y: 100
      },
      {
        id: 'and1',
        type: 'AND',
        inputA: true,
        inputB: true,
        output: true,
        x: 150,
        y: 180
      },
      {
        id: 'and2',
        type: 'AND',
        inputA: false,
        inputB: false,
        output: false,
        x: 300,
        y: 200
      },
      {
        id: 'or-carry',
        type: 'OR',
        inputA: true,
        inputB: false,
        output: true,
        x: 450,
        y: 190
      }
    ]);
  }, []);

  const multiplexer = useCallback(() => {
    setCircuit([
      {
        id: 'not-sel',
        type: 'NOT',
        inputA: false,
        inputB: false,
        output: true,
        x: 100,
        y: 150
      },
      {
        id: 'and1-input0',
        type: 'AND',
        inputA: true,
        inputB: true,
        output: true,
        x: 250,
        y: 100
      },
      {
        id: 'and2-input1',
        type: 'AND',
        inputA: false,
        inputB: false,
        output: false,
        x: 250,
        y: 200
      },
      {
        id: 'or-output',
        type: 'OR',
        inputA: true,
        inputB: false,
        output: true,
        x: 400,
        y: 150
      }
    ]);
  }, []);

  // SVG gate symbols
  const GateSymbol = ({ type, x, y, inputA, inputB, output }: { type: GateType; x: number; y: number; inputA: boolean; inputB: boolean; output: boolean }) => {
    const inputColorA = inputA ? 'var(--color-accent)' : 'var(--color-muted-foreground)';
    const inputColorB = inputB ? 'var(--color-accent)' : 'var(--color-muted-foreground)';
    const outputColor = output ? 'var(--color-accent)' : 'var(--color-muted-foreground)';

    switch (type) {
      case 'AND':
        return (
          <g transform={`translate(${x}, ${y})`}>
            <path d="M 0 -20 L 0 20 L 15 20 Q 30 20 30 0 Q 30 -20 15 -20 Z" fill="white" stroke="var(--color-primary)" strokeWidth="2" />
            <circle cx="-5" cy="-10" r="3" fill={inputColorA} />
            <circle cx="-5" cy="10" r="3" fill={inputColorB} />
            <circle cx="35" cy="0" r="3" fill={outputColor} />
            <text x="15" y="5" textAnchor="middle" fontSize="10" fill="var(--color-foreground)" fontWeight="600">AND</text>
          </g>
        );

      case 'OR':
        return (
          <g transform={`translate(${x}, ${y})`}>
            <path d="M 0 -20 Q 10 -20 15 0 Q 10 20 0 20 Q 15 15 30 0 Q 15 -15 0 -20" fill="white" stroke="var(--color-primary)" strokeWidth="2" />
            <circle cx="-5" cy="-10" r="3" fill={inputColorA} />
            <circle cx="-5" cy="10" r="3" fill={inputColorB} />
            <circle cx="35" cy="0" r="3" fill={outputColor} />
            <text x="15" y="5" textAnchor="middle" fontSize="10" fill="var(--color-foreground)" fontWeight="600">OR</text>
          </g>
        );

      case 'NOT':
        return (
          <g transform={`translate(${x}, ${y})`}>
            <path d="M 0 -15 L 0 15 L 25 0 Z" fill="white" stroke="var(--color-primary)" strokeWidth="2" />
            <circle cx="28" cy="0" r="3" fill="white" stroke="var(--color-primary)" strokeWidth="2" />
            <circle cx="-5" cy="0" r="3" fill={inputColorA} />
            <circle cx="35" cy="0" r="3" fill={outputColor} />
            <text x="12" y="25" textAnchor="middle" fontSize="10" fill="var(--color-foreground)" fontWeight="600">NOT</text>
          </g>
        );

      case 'NAND':
        return (
          <g transform={`translate(${x}, ${y})`}>
            <path d="M 0 -20 L 0 20 L 15 20 Q 30 20 30 0 Q 30 -20 15 -20 Z" fill="white" stroke="var(--color-primary)" strokeWidth="2" />
            <circle cx="33" cy="0" r="3" fill="white" stroke="var(--color-primary)" strokeWidth="2" />
            <circle cx="-5" cy="-10" r="3" fill={inputColorA} />
            <circle cx="-5" cy="10" r="3" fill={inputColorB} />
            <circle cx="40" cy="0" r="3" fill={outputColor} />
            <text x="15" y="5" textAnchor="middle" fontSize="9" fill="var(--color-foreground)" fontWeight="600">NAND</text>
          </g>
        );

      case 'NOR':
        return (
          <g transform={`translate(${x}, ${y})`}>
            <path d="M 0 -20 Q 10 -20 15 0 Q 10 20 0 20 Q 15 15 30 0 Q 15 -15 0 -20" fill="white" stroke="var(--color-primary)" strokeWidth="2" />
            <circle cx="33" cy="0" r="3" fill="white" stroke="var(--color-primary)" strokeWidth="2" />
            <circle cx="-5" cy="-10" r="3" fill={inputColorA} />
            <circle cx="-5" cy="10" r="3" fill={inputColorB} />
            <circle cx="40" cy="0" r="3" fill={outputColor} />
            <text x="15" y="5" textAnchor="middle" fontSize="10" fill="var(--color-foreground)" fontWeight="600">NOR</text>
          </g>
        );

      case 'XOR':
        return (
          <g transform={`translate(${x}, ${y})`}>
            <path d="M -3 -20 Q 7 -20 12 0 Q 7 20 -3 20" fill="none" stroke="var(--color-primary)" strokeWidth="2" />
            <path d="M 0 -20 Q 10 -20 15 0 Q 10 20 0 20 Q 15 15 30 0 Q 15 -15 0 -20" fill="white" stroke="var(--color-primary)" strokeWidth="2" />
            <circle cx="-5" cy="-10" r="3" fill={inputColorA} />
            <circle cx="-5" cy="10" r="3" fill={inputColorB} />
            <circle cx="35" cy="0" r="3" fill={outputColor} />
            <text x="15" y="5" textAnchor="middle" fontSize="10" fill="var(--color-foreground)" fontWeight="600">XOR</text>
          </g>
        );

      case 'XNOR':
        return (
          <g transform={`translate(${x}, ${y})`}>
            <path d="M -3 -20 Q 7 -20 12 0 Q 7 20 -3 20" fill="none" stroke="var(--color-primary)" strokeWidth="2" />
            <path d="M 0 -20 Q 10 -20 15 0 Q 10 20 0 20 Q 15 15 30 0 Q 15 -15 0 -20" fill="white" stroke="var(--color-primary)" strokeWidth="2" />
            <circle cx="33" cy="0" r="3" fill="white" stroke="var(--color-primary)" strokeWidth="2" />
            <circle cx="-5" cy="-10" r="3" fill={inputColorA} />
            <circle cx="-5" cy="10" r="3" fill={inputColorB} />
            <circle cx="40" cy="0" r="3" fill={outputColor} />
            <text x="15" y="5" textAnchor="middle" fontSize="9" fill="var(--color-foreground)" fontWeight="600">XNOR</text>
          </g>
        );

      default:
        return null;
    }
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
            Portes Logiques
          </h1>
          <p style={{
            fontSize: '1.1rem',
            opacity: 0.95,
            margin: 'var(--space-sm) 0 0 0',
            fontWeight: 300
          }}>
            Algèbre de Boole et circuits logiques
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
            {/* Gate Selection */}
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
                Type de porte
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                {(['AND', 'OR', 'NOT', 'NAND', 'NOR', 'XOR', 'XNOR'] as GateType[]).map(gate => (
                  <button
                    key={gate}
                    onClick={() => setSelectedGate(gate)}
                    style={{
                      padding: 'var(--space-sm) var(--space-md)',
                      backgroundColor: selectedGate === gate ? 'var(--color-primary)' : 'transparent',
                      color: selectedGate === gate ? 'var(--color-on-primary)' : 'var(--color-foreground)',
                      border: `1px solid ${selectedGate === gate ? 'var(--color-primary)' : 'var(--color-border)'}`,
                      borderRadius: 'var(--radius-md)',
                      cursor: 'pointer',
                      fontSize: '0.9rem',
                      fontWeight: 600,
                      fontFamily: 'var(--font-fira-code)',
                      textAlign: 'left',
                      transition: `all var(--transition-base)`
                    }}
                  >
                    {gate}
                  </button>
                ))}
              </div>

              <div style={{
                marginTop: 'var(--space-md)',
                padding: 'var(--space-sm)',
                backgroundColor: 'var(--color-muted)',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.85rem',
                color: 'var(--color-muted-foreground)'
              }}>
                {gateDescriptions[selectedGate]}
              </div>
            </div>

            {/* Inputs */}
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
                Entrées
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: 'var(--space-md)',
                  backgroundColor: inputA ? 'var(--color-accent)' : 'var(--color-muted)',
                  borderRadius: 'var(--radius-md)',
                  transition: `all var(--transition-base)`
                }}>
                  <span style={{
                    fontWeight: 600,
                    fontFamily: 'var(--font-fira-code)',
                    color: inputA ? 'white' : 'var(--color-foreground)'
                  }}>
                    Input A
                  </span>
                  <button
                    onClick={() => setInputA(!inputA)}
                    style={{
                      padding: 'var(--space-xs) var(--space-md)',
                      backgroundColor: 'white',
                      color: inputA ? 'var(--color-accent)' : 'var(--color-muted-foreground)',
                      border: `2px solid ${inputA ? 'var(--color-accent)' : 'var(--color-border)'}`,
                      borderRadius: 'var(--radius-md)',
                      cursor: 'pointer',
                      fontWeight: 700,
                      fontFamily: 'var(--font-fira-code)',
                      fontSize: '0.9rem',
                      transition: `all var(--transition-base)`
                    }}
                  >
                    {inputA ? '1' : '0'}
                  </button>
                </div>

                {selectedGate !== 'NOT' && (
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: 'var(--space-md)',
                    backgroundColor: inputB ? 'var(--color-accent)' : 'var(--color-muted)',
                    borderRadius: 'var(--radius-md)',
                    transition: `all var(--transition-base)`
                  }}>
                    <span style={{
                      fontWeight: 600,
                      fontFamily: 'var(--font-fira-code)',
                      color: inputB ? 'white' : 'var(--color-foreground)'
                    }}>
                      Input B
                    </span>
                    <button
                      onClick={() => setInputB(!inputB)}
                      style={{
                        padding: 'var(--space-xs) var(--space-md)',
                        backgroundColor: 'white',
                        color: inputB ? 'var(--color-accent)' : 'var(--color-muted-foreground)',
                        border: `2px solid ${inputB ? 'var(--color-accent)' : 'var(--color-border)'}`,
                        borderRadius: 'var(--radius-md)',
                        cursor: 'pointer',
                        fontWeight: 700,
                        fontFamily: 'var(--font-fira-code)',
                        fontSize: '0.9rem',
                        transition: `all var(--transition-base)`
                      }}
                    >
                      {inputB ? '1' : '0'}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Output */}
            <div style={{
              backgroundColor: currentOutput ? 'var(--color-accent)' : 'var(--color-muted)',
              color: currentOutput ? 'white' : 'var(--color-foreground)',
              borderRadius: 'var(--radius-lg)',
              padding: 'var(--space-lg)',
              boxShadow: 'var(--shadow-md)',
              marginBottom: 'var(--space-lg)',
              transition: `all var(--transition-base)`
            }}>
              <h3 style={{
                fontSize: '1rem',
                fontWeight: 600,
                marginBottom: 'var(--space-sm)',
                fontFamily: 'var(--font-fira-code)',
                opacity: 0.95
              }}>
                Sortie (Output)
              </h3>

              <div style={{
                fontSize: '3rem',
                fontWeight: 700,
                textAlign: 'center',
                fontFamily: 'var(--font-fira-code)',
                padding: 'var(--space-lg)'
              }}>
                {currentOutput ? '1' : '0'}
              </div>

              <div style={{
                textAlign: 'center',
                fontSize: '0.9rem',
                opacity: 0.9
              }}>
                {currentOutput ? 'TRUE (VRAI)' : 'FALSE (FAUX)'}
              </div>
            </div>

            {/* Circuit Builder */}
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
                Constructeur de circuit
              </h3>

              <button
                onClick={addGateToCircuit}
                style={{
                  width: '100%',
                  padding: 'var(--space-sm)',
                  backgroundColor: 'var(--color-primary)',
                  color: 'var(--color-on-primary)',
                  border: 'none',
                  borderRadius: 'var(--radius-md)',
                  cursor: 'pointer',
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 'var(--space-sm)',
                  marginBottom: 'var(--space-sm)',
                  transition: `all var(--transition-base)`
                }}
              >
                <Plus size={16} />
                Ajouter au circuit
              </button>

              {circuit.length > 0 && (
                <button
                  onClick={clearCircuit}
                  style={{
                    width: '100%',
                    padding: 'var(--space-sm)',
                    backgroundColor: 'transparent',
                    color: 'var(--color-destructive)',
                    border: `1px solid var(--color-destructive)`,
                    borderRadius: 'var(--radius-md)',
                    cursor: 'pointer',
                    fontSize: '0.85rem',
                    fontWeight: 500,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 'var(--space-sm)',
                    transition: `all var(--transition-base)`
                  }}
                >
                  <Trash2 size={14} />
                  Effacer le circuit
                </button>
              )}
            </div>
          </aside>

          {/* Main Canvas Area */}
          <div>
            {/* Gate Visualization */}
            <div style={{
              backgroundColor: 'var(--color-surface)',
              borderRadius: 'var(--radius-lg)',
              padding: 'var(--space-xl)',
              boxShadow: 'var(--shadow-md)',
              marginBottom: 'var(--space-lg)'
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 'var(--space-lg)'
              }}>
                <h3 style={{
                  fontSize: '1.1rem',
                  fontWeight: 600,
                  margin: 0,
                  fontFamily: 'var(--font-fira-code)'
                }}>
                  {circuit.length > 0 ? 'Circuit' : 'Porte logique'}
                </h3>

                {circuit.length === 0 && (
                  <button
                    onClick={() => setShowTruthTable(!showTruthTable)}
                    style={{
                      padding: 'var(--space-xs) var(--space-md)',
                      backgroundColor: showTruthTable ? 'var(--color-primary)' : 'transparent',
                      color: showTruthTable ? 'var(--color-on-primary)' : 'var(--color-primary)',
                      border: `1px solid var(--color-primary)`,
                      borderRadius: 'var(--radius-md)',
                      cursor: 'pointer',
                      fontSize: '0.85rem',
                      fontWeight: 500,
                      transition: `all var(--transition-base)`
                    }}
                  >
                    {showTruthTable ? 'Masquer' : 'Afficher'} table de vérité
                  </button>
                )}
              </div>

              <svg
                viewBox="0 0 600 300"
                style={{
                  width: '100%',
                  height: 'auto',
                  minHeight: '300px',
                  backgroundColor: 'white',
                  borderRadius: 'var(--radius-md)',
                  border: `1px solid var(--color-border)`
                }}
              >
                {circuit.length === 0 ? (
                  <>
                    {/* Single gate display */}
                    <GateSymbol
                      type={selectedGate}
                      x={250}
                      y={150}
                      inputA={inputA}
                      inputB={inputB}
                      output={currentOutput}
                    />

                    {/* Input lines */}
                    <line x1="150" y1="140" x2="245" y2="140" stroke={inputA ? 'var(--color-accent)' : 'var(--color-muted-foreground)'} strokeWidth="2" />
                    {selectedGate !== 'NOT' && (
                      <line x1="150" y1="160" x2="245" y2="160" stroke={inputB ? 'var(--color-accent)' : 'var(--color-muted-foreground)'} strokeWidth="2" />
                    )}

                    {/* Output line */}
                    <line x1={selectedGate === 'NOT' || selectedGate === 'NAND' || selectedGate === 'NOR' || selectedGate === 'XNOR' ? "290" : "285"} y1="150" x2="450" y2="150" stroke={currentOutput ? 'var(--color-accent)' : 'var(--color-muted-foreground)'} strokeWidth="2" />

                    {/* Labels */}
                    <text x="130" y="145" fontSize="14" fill="var(--color-foreground)" fontWeight="600" textAnchor="end">A</text>
                    {selectedGate !== 'NOT' && (
                      <text x="130" y="165" fontSize="14" fill="var(--color-foreground)" fontWeight="600" textAnchor="end">B</text>
                    )}
                    <text x="470" y="155" fontSize="14" fill="var(--color-foreground)" fontWeight="600">Output</text>
                  </>
                ) : (
                  <>
                    {/* Circuit display */}
                    {circuit.map((gate, idx) => (
                      <g key={gate.id}>
                        <GateSymbol
                          type={gate.type}
                          x={gate.x}
                          y={gate.y}
                          inputA={gate.inputA}
                          inputB={gate.inputB}
                          output={gate.output}
                        />

                        {/* Remove button */}
                        <g
                          onClick={() => removeGate(gate.id)}
                          style={{ cursor: 'pointer' }}
                        >
                          <circle cx={gate.x + 40} cy={gate.y - 30} r="10" fill="var(--color-destructive)" opacity="0.8" />
                          <line x1={gate.x + 36} y1={gate.y - 34} x2={gate.x + 44} y2={gate.y - 26} stroke="white" strokeWidth="2" />
                          <line x1={gate.x + 44} y1={gate.y - 34} x2={gate.x + 36} y2={gate.y - 26} stroke="white" strokeWidth="2" />
                        </g>

                        {/* Gate label */}
                        <text x={gate.x} y={gate.y - 35} fontSize="11" fill="var(--color-muted-foreground)" textAnchor="middle" fontFamily="var(--font-fira-code)">
                          #{idx + 1}
                        </text>
                      </g>
                    ))}
                  </>
                )}
              </svg>
            </div>

            {/* Truth Table */}
            {showTruthTable && circuit.length === 0 && (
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
                  Table de vérité - {selectedGate}
                </h3>

                <table style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  fontFamily: 'var(--font-fira-code)',
                  fontSize: '0.95rem'
                }}>
                  <thead>
                    <tr style={{
                      backgroundColor: 'var(--color-primary)',
                      color: 'var(--color-on-primary)'
                    }}>
                      <th style={{
                        padding: 'var(--space-md)',
                        textAlign: 'center',
                        fontWeight: 600
                      }}>A</th>
                      {selectedGate !== 'NOT' && (
                        <th style={{
                          padding: 'var(--space-md)',
                          textAlign: 'center',
                          fontWeight: 600
                        }}>B</th>
                      )}
                      <th style={{
                        padding: 'var(--space-md)',
                        textAlign: 'center',
                        fontWeight: 600
                      }}>Output</th>
                    </tr>
                  </thead>
                  <tbody>
                    {truthTable.map((row, index) => (
                      <tr
                        key={index}
                        style={{
                          backgroundColor: index % 2 === 0 ? 'white' : 'var(--color-muted)',
                          borderBottom: `1px solid var(--color-border)`
                        }}
                      >
                        <td style={{
                          padding: 'var(--space-md)',
                          textAlign: 'center',
                          color: row.a ? 'var(--color-accent)' : 'var(--color-muted-foreground)',
                          fontWeight: 600
                        }}>
                          {row.a ? '1' : '0'}
                        </td>
                        {selectedGate !== 'NOT' && (
                          <td style={{
                            padding: 'var(--space-md)',
                            textAlign: 'center',
                            color: row.b ? 'var(--color-accent)' : 'var(--color-muted-foreground)',
                            fontWeight: 600
                          }}>
                            {row.b ? '1' : '0'}
                          </td>
                        )}
                        <td style={{
                          padding: 'var(--space-md)',
                          textAlign: 'center',
                          color: row.output ? 'var(--color-accent)' : 'var(--color-muted-foreground)',
                          fontWeight: 700,
                          fontSize: '1.1rem'
                        }}>
                          {row.output ? '1' : '0'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Theory Sections */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-md)'
            }}>
              <CollapsibleSection title="Comprendre les portes logiques" icon={BookOpen}>
                <div style={{
                  lineHeight: 1.7,
                  fontSize: '0.95rem',
                  color: 'var(--color-foreground)'
                }}>
                  <p style={{ marginTop: 0 }}>
                    Les <strong>portes logiques</strong> sont les briques élémentaires des circuits numériques.
                    Elles effectuent des opérations booléennes sur des signaux binaires (0 ou 1, faux ou vrai).
                  </p>

                  <h4 style={{
                    fontSize: '1rem',
                    fontWeight: 600,
                    marginTop: 'var(--space-lg)',
                    marginBottom: 'var(--space-sm)',
                    color: 'var(--color-primary)'
                  }}>
                    Portes de base
                  </h4>

                  <ul style={{ paddingLeft: 'var(--space-lg)' }}>
                    <li style={{ marginBottom: 'var(--space-sm)' }}>
                      <strong>AND :</strong> Sortie vraie si toutes les entrées sont vraies (multiplication logique)
                    </li>
                    <li style={{ marginBottom: 'var(--space-sm)' }}>
                      <strong>OR :</strong> Sortie vraie si au moins une entrée est vraie (addition logique)
                    </li>
                    <li>
                      <strong>NOT :</strong> Inverse l'entrée (négation logique)
                    </li>
                  </ul>

                  <h4 style={{
                    fontSize: '1rem',
                    fontWeight: 600,
                    marginTop: 'var(--space-lg)',
                    marginBottom: 'var(--space-sm)',
                    color: 'var(--color-primary)'
                  }}>
                    Portes composées
                  </h4>

                  <ul style={{ paddingLeft: 'var(--space-lg)' }}>
                    <li style={{ marginBottom: 'var(--space-sm)' }}>
                      <strong>NAND :</strong> Inverse de AND (universel - peut construire toute autre porte)
                    </li>
                    <li style={{ marginBottom: 'var(--space-sm)' }}>
                      <strong>NOR :</strong> Inverse de OR (également universel)
                    </li>
                    <li style={{ marginBottom: 'var(--space-sm)' }}>
                      <strong>XOR :</strong> Ou exclusif (vrai si les entrées sont différentes)
                    </li>
                    <li>
                      <strong>XNOR :</strong> Équivalence (vrai si les entrées sont identiques)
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
                    Les portes logiques sont utilisées dans tous les processeurs, mémoires, et circuits numériques.
                    En les combinant, on peut construire des additionneurs, multiplexeurs, unités arithmétiques,
                    et même des processeurs complets.
                  </p>
                </div>
              </CollapsibleSection>

              <CollapsibleSection title="Circuits classiques" icon={BookOpen} defaultOpen={false}>
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 'var(--space-md)'
                }}>
                  <GuidedExample
                    title="Demi-additionneur"
                    description="Additionne deux bits : XOR pour la somme, AND pour la retenue"
                    onActivate={halfAdder}
                    icon={Play}
                  />
                  <GuidedExample
                    title="Additionneur complet"
                    description="Additionne deux bits avec retenue entrante"
                    onActivate={fullAdder}
                    icon={Play}
                  />
                  <GuidedExample
                    title="Multiplexeur 2:1"
                    description="Sélectionne une entrée parmi deux selon un signal de sélection"
                    onActivate={multiplexer}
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
