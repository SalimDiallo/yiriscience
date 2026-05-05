'use client';

import ExperimentSidebar from '@/components/ExperimentSidebar';
import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import GuidedExample from '@/components/pedagogy/GuidedExample';
import {
    ArrowLeft,
    BookOpen,
    Play,
    Plus,
    Trash2
} from 'lucide-react';
import Link from 'next/link';
import { useCallback, useMemo, useState } from 'react';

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

interface Connection {
  id: string;
  fromGateId: string;
  fromOutput: 'output';
  toGateId: string;
  toInput: 'inputA' | 'inputB';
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
  const [connections, setConnections] = useState<Connection[]>([]);
  const [showTruthTable, setShowTruthTable] = useState(true);
  const [draggingGate, setDraggingGate] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [connectingFrom, setConnectingFrom] = useState<{ gateId: string; type: 'output' } | null>(null);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });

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
    setConnections([]);
  }, []);

  const addConnection = useCallback((fromGateId: string, toGateId: string, toInput: 'inputA' | 'inputB') => {
    const newConnection: Connection = {
      id: `conn-${Date.now()}`,
      fromGateId,
      fromOutput: 'output',
      toGateId,
      toInput
    };
    setConnections(prev => [...prev, newConnection]);
  }, []);

  const removeConnection = useCallback((connectionId: string) => {
    setConnections(prev => prev.filter(c => c.id !== connectionId));
  }, []);

  const toggleGateInput = useCallback((gateId: string, input: 'inputA' | 'inputB') => {
    setCircuit(prev => {
      const updated = prev.map(gate => {
        if (gate.id === gateId) {
          const newValue = input === 'inputA' ? !gate.inputA : !gate.inputB;
          const newGate = { ...gate, [input]: newValue };
          newGate.output = gateLogic[gate.type](newGate.inputA, newGate.inputB);
          return newGate;
        }
        return gate;
      });

      // Propagate signals through connections
      let changed = true;
      let iterations = 0;
      const maxIterations = 50;

      while (changed && iterations < maxIterations) {
        changed = false;
        iterations++;

        updated.forEach(gate => {
          // Find connections to this gate's inputs
          const inputAConn = connections.find(c => c.toGateId === gate.id && c.toInput === 'inputA');
          const inputBConn = connections.find(c => c.toGateId === gate.id && c.toInput === 'inputB');

          const fromGateA = inputAConn ? updated.find(g => g.id === inputAConn.fromGateId) : null;
          const fromGateB = inputBConn ? updated.find(g => g.id === inputBConn.fromGateId) : null;

          const newInputA = fromGateA ? fromGateA.output : gate.inputA;
          const newInputB = fromGateB ? fromGateB.output : gate.inputB;

          if (newInputA !== gate.inputA || newInputB !== gate.inputB) {
            gate.inputA = newInputA;
            gate.inputB = newInputB;
            const newOutput = gateLogic[gate.type](gate.inputA, gate.inputB);
            if (newOutput !== gate.output) {
              gate.output = newOutput;
              changed = true;
            }
          }
        });
      }

      return [...updated];
    });
  }, [connections]);

  const handleMouseDown = useCallback((gateId: string, e: React.MouseEvent) => {
    const target = e.target as SVGElement;
    if (target.tagName === 'circle' && target.classList.contains('terminal')) {
      return; // Let the terminal handler handle it
    }
    
    e.preventDefault();
    const gate = circuit.find(g => g.id === gateId);
    if (!gate) return;
    
    const svg = (e.currentTarget as SVGElement).closest('svg');
    if (!svg) return;
    
    const rect = svg.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    setDraggingGate(gateId);
    setDragOffset({ x: x - gate.x, y: y - gate.y });
  }, [circuit]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!draggingGate) return;
    
    const svg = (e.currentTarget as SVGElement).closest('svg');
    if (!svg) return;
    
    const rect = svg.getBoundingClientRect();
    const x = e.clientX - rect.left - dragOffset.x;
    const y = e.clientY - rect.top - dragOffset.y;
    
    setCircuit(prev => prev.map(gate => 
      gate.id === draggingGate 
        ? { ...gate, x: Math.max(30, Math.min(570, x)), y: Math.max(30, Math.min(270, y)) }
        : gate
    ));
  }, [draggingGate, dragOffset]);

  const handleMouseUp = useCallback(() => {
    setDraggingGate(null);
    setIsPanning(false);
  }, []);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    if (circuit.length === 0) return;
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    setZoom(prev => Math.max(0.5, Math.min(3, prev * delta)));
  }, [circuit.length]);

  const handlePanStart = useCallback((e: React.MouseEvent) => {
    if (e.button === 1 || (e.button === 0 && e.altKey)) {
      e.preventDefault();
      setIsPanning(true);
      setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    }
  }, [pan]);

  const handlePanMove = useCallback((e: React.MouseEvent) => {
    if (isPanning) {
      setPan({ x: e.clientX - panStart.x, y: e.clientY - panStart.y });
    }
  }, [isPanning, panStart]);

  const resetView = useCallback(() => {
    setPan({ x: 0, y: 0 });
    setZoom(1);
  }, []);

  const handleTerminalClick = useCallback((gateId: string, terminalType: 'output' | 'inputA' | 'inputB') => {
    setConnectingFrom(prev => {
      if (terminalType === 'output') {
        return { gateId, type: 'output' };
      } else if (prev) {
        addConnection(prev.gateId, gateId, terminalType);
        return null;
      } else {
        // Toggle input if not connecting
        setConnections(conns => {
          const hasConnection = conns.some(c => c.toGateId === gateId && c.toInput === terminalType);
          if (!hasConnection) {
            toggleGateInput(gateId, terminalType);
          }
          return conns;
        });
        return null;
      }
    });
  }, [addConnection, toggleGateInput]);

  // Example circuits
  const halfAdder = useCallback(() => {
    const gates: Gate[] = [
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
    ];
    const conns: Connection[] = [];
    setCircuit(gates);
    setConnections(conns);
  }, []);

  const fullAdder = useCallback(() => {
    const gates: Gate[] = [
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
    ];
    const conns: Connection[] = [
      { id: 'conn-1', fromGateId: 'xor1', fromOutput: 'output', toGateId: 'xor2', toInput: 'inputA' },
      { id: 'conn-2', fromGateId: 'and1', fromOutput: 'output', toGateId: 'and2', toInput: 'inputA' },
      { id: 'conn-3', fromGateId: 'and2', fromOutput: 'output', toGateId: 'or-carry', toInput: 'inputA' },
      { id: 'conn-4', fromGateId: 'and1', fromOutput: 'output', toGateId: 'or-carry', toInput: 'inputB' }
    ];
    setCircuit(gates);
    setConnections(conns);
  }, []);

  const multiplexer = useCallback(() => {
    const gates: Gate[] = [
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
    ];
    const conns: Connection[] = [
      { id: 'conn-1', fromGateId: 'not-sel', fromOutput: 'output', toGateId: 'and1-input0', toInput: 'inputA' },
      { id: 'conn-2', fromGateId: 'and1-input0', fromOutput: 'output', toGateId: 'or-output', toInput: 'inputA' },
      { id: 'conn-3', fromGateId: 'and2-input1', fromOutput: 'output', toGateId: 'or-output', toInput: 'inputB' }
    ];
    setCircuit(gates);
    setConnections(conns);
  }, []);

  // SVG gate symbols
  const GateSymbol = ({ 
    type, x, y, inputA, inputB, output, gateId, isCircuit = false, connectingFrom 
  }: { 
    type: GateType; x: number; y: number; inputA: boolean; inputB: boolean; output: boolean; 
    gateId?: string; isCircuit?: boolean; connectingFrom?: { gateId: string; type: 'output' } | null;
  }) => {
    const inputColorA = inputA ? 'var(--color-accent)' : 'var(--color-muted-foreground)';
    const inputColorB = inputB ? 'var(--color-accent)' : 'var(--color-muted-foreground)';
    const outputColor = output ? 'var(--color-accent)' : 'var(--color-muted-foreground)';

    const terminalSize = 8;

    switch (type) {
      case 'AND':
        return (
          <g transform={`translate(${x}, ${y})`}>
            <path d="M 0 -20 L 0 20 L 15 20 Q 30 20 30 0 Q 30 -20 15 -20 Z" fill="white" stroke="var(--color-primary)" strokeWidth="2" />
            {isCircuit && gateId && (
              <>
                <circle cx="-5" cy="-10" r={terminalSize} fill={inputColorA} className="terminal" style={{ cursor: 'pointer' }} onMouseDown={() => handleTerminalClick(gateId, 'inputA')} />
                <circle cx="-5" cy="10" r={terminalSize} fill={inputColorB} className="terminal" style={{ cursor: 'pointer' }} onMouseDown={() => handleTerminalClick(gateId, 'inputB')} />
                <circle cx="35" cy="0" r={terminalSize} fill={outputColor} className="terminal" stroke={connectingFrom?.gateId === gateId ? 'var(--color-primary)' : 'none'} strokeWidth={connectingFrom?.gateId === gateId ? 3 : 0} style={{ cursor: 'pointer' }} onMouseDown={() => handleTerminalClick(gateId, 'output')} />
              </>
            )}
            {!isCircuit && (
              <>
                <circle cx="-5" cy="-10" r="3" fill={inputColorA} />
                <circle cx="-5" cy="10" r="3" fill={inputColorB} />
                <circle cx="35" cy="0" r="3" fill={outputColor} />
              </>
            )}
            <text x="15" y="5" textAnchor="middle" fontSize="10" fill="var(--color-foreground)" fontWeight="600">AND</text>
          </g>
        );

      case 'OR':
        return (
          <g transform={`translate(${x}, ${y})`}>
            <path d="M 0 -20 Q 10 -20 15 0 Q 10 20 0 20 Q 15 15 30 0 Q 15 -15 0 -20" fill="white" stroke="var(--color-primary)" strokeWidth="2" />
            {isCircuit && gateId && (
              <>
                <circle cx="-5" cy="-10" r={terminalSize} fill={inputColorA} className="terminal" style={{ cursor: 'pointer' }} onMouseDown={() => handleTerminalClick(gateId, 'inputA')} />
                <circle cx="-5" cy="10" r={terminalSize} fill={inputColorB} className="terminal" style={{ cursor: 'pointer' }} onMouseDown={() => handleTerminalClick(gateId, 'inputB')} />
                <circle cx="35" cy="0" r={terminalSize} fill={outputColor} className="terminal" stroke={connectingFrom?.gateId === gateId ? 'var(--color-primary)' : 'none'} strokeWidth={connectingFrom?.gateId === gateId ? 3 : 0} style={{ cursor: 'pointer' }} onMouseDown={() => handleTerminalClick(gateId, 'output')} />
              </>
            )}
            {!isCircuit && (
              <>
                <circle cx="-5" cy="-10" r="3" fill={inputColorA} />
                <circle cx="-5" cy="10" r="3" fill={inputColorB} />
                <circle cx="35" cy="0" r="3" fill={outputColor} />
              </>
            )}
            <text x="15" y="5" textAnchor="middle" fontSize="10" fill="var(--color-foreground)" fontWeight="600">OR</text>
          </g>
        );

      case 'NOT':
        return (
          <g transform={`translate(${x}, ${y})`}>
            <path d="M 0 -15 L 0 15 L 25 0 Z" fill="white" stroke="var(--color-primary)" strokeWidth="2" />
            <circle cx="28" cy="0" r="3" fill="white" stroke="var(--color-primary)" strokeWidth="2" />
            {isCircuit && gateId && (
              <>
                <circle cx="-5" cy="0" r={terminalSize} fill={inputColorA} className="terminal" style={{ cursor: 'pointer' }} onMouseDown={() => handleTerminalClick(gateId, 'inputA')} />
                <circle cx="35" cy="0" r={terminalSize} fill={outputColor} className="terminal" stroke={connectingFrom?.gateId === gateId ? 'var(--color-primary)' : 'none'} strokeWidth={connectingFrom?.gateId === gateId ? 3 : 0} style={{ cursor: 'pointer' }} onMouseDown={() => handleTerminalClick(gateId, 'output')} />
              </>
            )}
            {!isCircuit && (
              <>
                <circle cx="-5" cy="0" r="3" fill={inputColorA} />
                <circle cx="35" cy="0" r="3" fill={outputColor} />
              </>
            )}
            <text x="12" y="25" textAnchor="middle" fontSize="10" fill="var(--color-foreground)" fontWeight="600">NOT</text>
          </g>
        );

      case 'NAND':
        return (
          <g transform={`translate(${x}, ${y})`}>
            <path d="M 0 -20 L 0 20 L 15 20 Q 30 20 30 0 Q 30 -20 15 -20 Z" fill="white" stroke="var(--color-primary)" strokeWidth="2" />
            <circle cx="33" cy="0" r="3" fill="white" stroke="var(--color-primary)" strokeWidth="2" />
            {isCircuit && gateId && (
              <>
                <circle cx="-5" cy="-10" r={terminalSize} fill={inputColorA} className="terminal" style={{ cursor: 'pointer' }} onMouseDown={() => handleTerminalClick(gateId, 'inputA')} />
                <circle cx="-5" cy="10" r={terminalSize} fill={inputColorB} className="terminal" style={{ cursor: 'pointer' }} onMouseDown={() => handleTerminalClick(gateId, 'inputB')} />
                <circle cx="40" cy="0" r={terminalSize} fill={outputColor} className="terminal" stroke={connectingFrom?.gateId === gateId ? 'var(--color-primary)' : 'none'} strokeWidth={connectingFrom?.gateId === gateId ? 3 : 0} style={{ cursor: 'pointer' }} onMouseDown={() => handleTerminalClick(gateId, 'output')} />
              </>
            )}
            {!isCircuit && (
              <>
                <circle cx="-5" cy="-10" r="3" fill={inputColorA} />
                <circle cx="-5" cy="10" r="3" fill={inputColorB} />
                <circle cx="40" cy="0" r="3" fill={outputColor} />
              </>
            )}
            <text x="15" y="5" textAnchor="middle" fontSize="9" fill="var(--color-foreground)" fontWeight="600">NAND</text>
          </g>
        );

      case 'NOR':
        return (
          <g transform={`translate(${x}, ${y})`}>
            <path d="M 0 -20 Q 10 -20 15 0 Q 10 20 0 20 Q 15 15 30 0 Q 15 -15 0 -20" fill="white" stroke="var(--color-primary)" strokeWidth="2" />
            <circle cx="33" cy="0" r="3" fill="white" stroke="var(--color-primary)" strokeWidth="2" />
            {isCircuit && gateId && (
              <>
                <circle cx="-5" cy="-10" r={terminalSize} fill={inputColorA} className="terminal" style={{ cursor: 'pointer' }} onMouseDown={() => handleTerminalClick(gateId, 'inputA')} />
                <circle cx="-5" cy="10" r={terminalSize} fill={inputColorB} className="terminal" style={{ cursor: 'pointer' }} onMouseDown={() => handleTerminalClick(gateId, 'inputB')} />
                <circle cx="40" cy="0" r={terminalSize} fill={outputColor} className="terminal" stroke={connectingFrom?.gateId === gateId ? 'var(--color-primary)' : 'none'} strokeWidth={connectingFrom?.gateId === gateId ? 3 : 0} style={{ cursor: 'pointer' }} onMouseDown={() => handleTerminalClick(gateId, 'output')} />
              </>
            )}
            {!isCircuit && (
              <>
                <circle cx="-5" cy="-10" r="3" fill={inputColorA} />
                <circle cx="-5" cy="10" r="3" fill={inputColorB} />
                <circle cx="40" cy="0" r="3" fill={outputColor} />
              </>
            )}
            <text x="15" y="5" textAnchor="middle" fontSize="10" fill="var(--color-foreground)" fontWeight="600">NOR</text>
          </g>
        );

      case 'XOR':
        return (
          <g transform={`translate(${x}, ${y})`}>
            <path d="M -3 -20 Q 7 -20 12 0 Q 7 20 -3 20" fill="none" stroke="var(--color-primary)" strokeWidth="2" />
            <path d="M 0 -20 Q 10 -20 15 0 Q 10 20 0 20 Q 15 15 30 0 Q 15 -15 0 -20" fill="white" stroke="var(--color-primary)" strokeWidth="2" />
            {isCircuit && gateId && (
              <>
                <circle cx="-5" cy="-10" r={terminalSize} fill={inputColorA} className="terminal" style={{ cursor: 'pointer' }} onMouseDown={() => handleTerminalClick(gateId, 'inputA')} />
                <circle cx="-5" cy="10" r={terminalSize} fill={inputColorB} className="terminal" style={{ cursor: 'pointer' }} onMouseDown={() => handleTerminalClick(gateId, 'inputB')} />
                <circle cx="35" cy="0" r={terminalSize} fill={outputColor} className="terminal" stroke={connectingFrom?.gateId === gateId ? 'var(--color-primary)' : 'none'} strokeWidth={connectingFrom?.gateId === gateId ? 3 : 0} style={{ cursor: 'pointer' }} onMouseDown={() => handleTerminalClick(gateId, 'output')} />
              </>
            )}
            {!isCircuit && (
              <>
                <circle cx="-5" cy="-10" r="3" fill={inputColorA} />
                <circle cx="-5" cy="10" r="3" fill={inputColorB} />
                <circle cx="35" cy="0" r="3" fill={outputColor} />
              </>
            )}
            <text x="15" y="5" textAnchor="middle" fontSize="10" fill="var(--color-foreground)" fontWeight="600">XOR</text>
          </g>
        );

      case 'XNOR':
        return (
          <g transform={`translate(${x}, ${y})`}>
            <path d="M -3 -20 Q 7 -20 12 0 Q 7 20 -3 20" fill="none" stroke="var(--color-primary)" strokeWidth="2" />
            <path d="M 0 -20 Q 10 -20 15 0 Q 10 20 0 20 Q 15 15 30 0 Q 15 -15 0 -20" fill="white" stroke="var(--color-primary)" strokeWidth="2" />
            <circle cx="33" cy="0" r="3" fill="white" stroke="var(--color-primary)" strokeWidth="2" />
            {isCircuit && gateId && (
              <>
                <circle cx="-5" cy="-10" r={terminalSize} fill={inputColorA} className="terminal" style={{ cursor: 'pointer' }} onMouseDown={() => handleTerminalClick(gateId, 'inputA')} />
                <circle cx="-5" cy="10" r={terminalSize} fill={inputColorB} className="terminal" style={{ cursor: 'pointer' }} onMouseDown={() => handleTerminalClick(gateId, 'inputB')} />
                <circle cx="40" cy="0" r={terminalSize} fill={outputColor} className="terminal" stroke={connectingFrom?.gateId === gateId ? 'var(--color-primary)' : 'none'} strokeWidth={connectingFrom?.gateId === gateId ? 3 : 0} style={{ cursor: 'pointer' }} onMouseDown={() => handleTerminalClick(gateId, 'output')} />
              </>
            )}
            {!isCircuit && (
              <>
                <circle cx="-5" cy="-10" r="3" fill={inputColorA} />
                <circle cx="-5" cy="10" r="3" fill={inputColorB} />
                <circle cx="40" cy="0" r="3" fill={outputColor} />
              </>
            )}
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
          {/* Sidebar sobre, redimensionnable et masquable */}
          <ExperimentSidebar title="Portes logiques" storageKey="logic-gates" defaultWidth={340} minWidth={280} maxWidth={520}>
            <ExperimentSidebar.Section title="Type de porte">
              <div className="grid grid-cols-2 gap-1">
                {(['AND', 'OR', 'NOT', 'NAND', 'NOR', 'XOR', 'XNOR'] as GateType[]).map(gate => (
                  <button
                    key={gate}
                    onClick={() => setSelectedGate(gate)}
                    className={`px-2 py-1.5 text-xs font-mono border transition-colors ${selectedGate === gate ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)]' : 'border-[rgba(30,58,95,0.25)] hover:bg-[rgba(30,58,95,0.06)]'}`}
                    style={{ fontWeight: 700 }}
                  >
                    {gate}
                  </button>
                ))}
              </div>
              <div className="mt-2 px-2 py-1.5 border-l-2 border-[var(--color-primary)] text-[11px]">
                {gateDescriptions[selectedGate]}
              </div>
            </ExperimentSidebar.Section>

            <ExperimentSidebar.Section title="Entrées">
              <div className="space-y-2">
                <div className="flex items-center justify-between px-2 py-2 border border-[rgba(30,58,95,0.25)]">
                  <span className="font-mono text-sm" style={{ fontWeight: 700 }}>Input A</span>
                  <button
                    onClick={() => setInputA(!inputA)}
                    className={`w-10 h-7 font-mono border transition-colors ${inputA ? 'bg-green-600 text-white border-green-600' : 'border-[rgba(30,58,95,0.25)] hover:bg-[rgba(30,58,95,0.06)]'}`}
                    style={{ fontWeight: 700 }}
                  >
                    {inputA ? '1' : '0'}
                  </button>
                </div>
                {selectedGate !== 'NOT' && (
                  <div className="flex items-center justify-between px-2 py-2 border border-[rgba(30,58,95,0.25)]">
                    <span className="font-mono text-sm" style={{ fontWeight: 700 }}>Input B</span>
                    <button
                      onClick={() => setInputB(!inputB)}
                      className={`w-10 h-7 font-mono border transition-colors ${inputB ? 'bg-green-600 text-white border-green-600' : 'border-[rgba(30,58,95,0.25)] hover:bg-[rgba(30,58,95,0.06)]'}`}
                      style={{ fontWeight: 700 }}
                    >
                      {inputB ? '1' : '0'}
                    </button>
                  </div>
                )}
              </div>
            </ExperimentSidebar.Section>

            <ExperimentSidebar.Section title="Sortie">
              <div className={`text-center py-4 border ${currentOutput ? 'bg-green-600 text-white border-green-600' : 'border-[rgba(30,58,95,0.25)]'}`}>
                <div className="text-3xl font-mono" style={{ fontWeight: 700 }}>{currentOutput ? '1' : '0'}</div>
                <div className="text-[11px] opacity-80 mt-1">{currentOutput ? 'TRUE (VRAI)' : 'FALSE (FAUX)'}</div>
              </div>
            </ExperimentSidebar.Section>

            <ExperimentSidebar.Section title="Circuit" noDivider>
              <button
                onClick={addGateToCircuit}
                className="w-full py-1.5 text-xs border border-[var(--color-primary)] bg-[var(--color-primary)] text-white hover:opacity-90 transition-colors flex items-center justify-center gap-1.5"
                style={{ fontFamily: 'var(--font-pencil)', fontWeight: 700 }}
              >
                <Plus size={12} /> Ajouter au circuit
              </button>
              {circuit.length > 0 && (
                <button
                  onClick={clearCircuit}
                  className="mt-1.5 w-full py-1.5 text-xs border border-red-600 text-red-700 hover:bg-red-50 transition-colors flex items-center justify-center gap-1.5"
                  style={{ fontFamily: 'var(--font-pencil)' }}
                >
                  <Trash2 size={12} /> Effacer le circuit
                </button>
              )}
            </ExperimentSidebar.Section>
          </ExperimentSidebar>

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

                {circuit.length > 0 && (
                  <button
                    onClick={resetView}
                    style={{
                      padding: 'var(--space-xs) var(--space-md)',
                      backgroundColor: 'transparent',
                      color: 'var(--color-primary)',
                      border: `1px solid var(--color-primary)`,
                      borderRadius: 'var(--radius-md)',
                      cursor: 'pointer',
                      fontSize: '0.85rem',
                      fontWeight: 500,
                      transition: `all var(--transition-base)`
                    }}
                  >
                    Réinitialiser la vue
                  </button>
                )}
              </div>

              <svg
                viewBox={`-100 -100 800 500`}
                style={{
                  width: '100%',
                  height: 'auto',
                  minHeight: circuit.length > 0 ? '400px' : '300px',
                  backgroundColor: 'white',
                  borderRadius: 'var(--radius-md)',
                  border: `1px solid var(--color-border)`,
                  cursor: isPanning ? 'grabbing' : 'grab'
                }}
                onMouseMove={(e) => { handleMouseMove(e); handlePanMove(e); }}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                onMouseDown={handlePanStart}
                onWheel={handleWheel}
              >
                <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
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
                    {/* Connection lines */}
                    {connections.map(conn => {
                      const fromGate = circuit.find(g => g.id === conn.fromGateId);
                      const toGate = circuit.find(g => g.id === conn.toGateId);
                      if (!fromGate || !toGate) return null;

                      const fromX = fromGate.type === 'NOT' || fromGate.type === 'NAND' || fromGate.type === 'NOR' || fromGate.type === 'XNOR' ? fromGate.x + 40 : fromGate.x + 35;
                      const fromY = fromGate.y;
                      const toYOffset = conn.toInput === 'inputA' ? -10 : 10;
                      const toX = toGate.x - 5;
                      const toY = toGate.y + toYOffset;

                      const signalColor = fromGate.output ? 'var(--color-accent)' : '#94a3b8';

                      return (
                        <g key={conn.id}>
                          <line x1={fromX} y1={fromY} x2={toX} y2={toY} stroke={signalColor} strokeWidth="2" />
                          {fromGate.output && (
                            <>
                              <circle cx={fromX} cy={fromY} r="4" fill={signalColor}>
                                <animate
                                  attributeName="r"
                                  values="4;6;4"
                                  dur="1s"
                                  repeatCount="indefinite"
                                />
                              </circle>
                              <circle cx={toX} cy={toY} r="4" fill={signalColor}>
                                <animate
                                  attributeName="r"
                                  values="4;6;4"
                                  dur="1s"
                                  repeatCount="indefinite"
                                />
                              </circle>
                              <circle r="3" fill="var(--color-accent)">
                                <animateMotion
                                  dur="0.8s"
                                  repeatCount="indefinite"
                                  path={`M ${fromX} ${fromY} L ${toX} ${toY}`}
                                />
                              </circle>
                            </>
                          )}
                          {!fromGate.output && (
                            <>
                              <circle cx={fromX} cy={fromY} r="4" fill={signalColor} />
                              <circle cx={toX} cy={toY} r="4" fill={signalColor} />
                            </>
                          )}
                        </g>
                      );
                    })}

                    {/* Circuit display */}
                    {circuit.map((gate, idx) => (
                      <g key={gate.id}>
                        <g
                          style={{ cursor: draggingGate === gate.id ? 'grabbing' : 'grab' }}
                          onMouseDown={(e) => handleMouseDown(gate.id, e)}
                        >
                          <GateSymbol
                            type={gate.type}
                            x={gate.x}
                            y={gate.y}
                            inputA={gate.inputA}
                            inputB={gate.inputB}
                            output={gate.output}
                            gateId={gate.id}
                            isCircuit
                            connectingFrom={connectingFrom}
                          />
                        </g>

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
                </g>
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
