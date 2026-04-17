'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import FormulaBox from '@/components/pedagogy/FormulaBox';
import GuidedExample from '@/components/pedagogy/GuidedExample';
import { Clock, Settings, Eye, RotateCcw, Play, Pause } from 'lucide-react';

type TracePoint = { x: number; y: number; };

export default function PendulumPage() {
  const [length, setLength] = useState(2); // meters
  const [initialAngle, setInitialAngle] = useState(30); // degrees
  const [gravity, setGravity] = useState(9.81);
  const [time, setTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showTrace, setShowTrace] = useState(true);
  const [showVectors, setShowVectors] = useState(true);
  const [showEnergy, setShowEnergy] = useState(true);
  const [damping, setDamping] = useState(0); // damping coefficient

  const animationRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);
  const tracePoints = useRef<TracePoint[]>([]);
  const [energyHistory, setEnergyHistory] = useState<{t: number, kinetic: number, potential: number}[]>([]);

  const angleRad = (initialAngle * Math.PI) / 180;
  const omega = Math.sqrt(gravity / length);

  // With damping: θ(t) = θ₀ * e^(-γt) * cos(ω't)
  const omegaPrime = Math.sqrt(omega * omega - damping * damping / 4);
  const currentAngle = damping > 0
    ? angleRad * Math.exp(-damping * time / 2) * Math.cos(omegaPrime * time)
    : angleRad * Math.cos(omega * time);

  // Angular velocity
  const angularVelocity = damping > 0
    ? angleRad * Math.exp(-damping * time / 2) * (-damping / 2 * Math.cos(omegaPrime * time) - omegaPrime * Math.sin(omegaPrime * time))
    : -angleRad * omega * Math.sin(omega * time);

  // Energies (mass assumed = 1 kg for simplicity)
  const mass = 1;
  const height = length * (1 - Math.cos(currentAngle));
  const velocity = length * Math.abs(angularVelocity);
  const potentialEnergy = mass * gravity * height;
  const kineticEnergy = 0.5 * mass * velocity * velocity;
  const totalEnergy = potentialEnergy + kineticEnergy;

  // Pendulum position
  const pivotX = 200;
  const pivotY = 50;
  const scale = 60;
  const bobX = pivotX + Math.sin(currentAngle) * length * scale;
  const bobY = pivotY + Math.cos(currentAngle) * length * scale;

  useEffect(() => {
    if (isPlaying) {
      lastTimeRef.current = performance.now();
      const animate = (now: number) => {
        const dt = (now - lastTimeRef.current) / 1000;
        setTime(t => t + dt);

        // Add trace point
        if (showTrace) {
          const newX = pivotX + Math.sin(currentAngle) * length * scale;
          const newY = pivotY + Math.cos(currentAngle) * length * scale;
          tracePoints.current.push({ x: newX, y: newY });
          if (tracePoints.current.length > 150) tracePoints.current.shift();
        }

        // Add energy data
        setEnergyHistory(prev => {
          const newHistory = [...prev, { t: time, kinetic: kineticEnergy, potential: potentialEnergy }];
          return newHistory.slice(-200);
        });

        lastTimeRef.current = now;
        animationRef.current = requestAnimationFrame(animate);
      };
      animationRef.current = requestAnimationFrame(animate);
    } else if (animationRef.current) cancelAnimationFrame(animationRef.current);
    return () => { if (animationRef.current) cancelAnimationFrame(animationRef.current); };
  }, [isPlaying, showTrace, currentAngle, length, scale, time, kineticEnergy, potentialEnergy]);

  const period = 2 * Math.PI * Math.sqrt(length / gravity);

  const resetSim = () => {
    setTime(0);
    setIsPlaying(false);
    tracePoints.current = [];
    setEnergyHistory([]);
  };

  return (
    <div className="flex h-full bg-white overflow-hidden text-zinc-900">
      <aside className="w-80 border-r border-zinc-200 flex flex-col z-20 bg-zinc-50/30">
        <div className="px-6 py-8 border-b border-zinc-100">
          <h1 className="text-xl font-light text-zinc-900 tracking-tight uppercase italic mb-1">Pendule</h1>
          <p className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold">Expérience M3</p>
        </div>
        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          <CollapsibleSection title="Oscillations" icon={Clock} defaultOpen={true}>
            <FormulaBox variant="highlight" title="Période (petits angles)">T = 2π√(L/g)</FormulaBox>
          </CollapsibleSection>
          <section className="space-y-4">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: 'var(--color-primary)' }}>Paramètres</h3>
            <div className="space-y-6">
              <div>
                <label className="text-xs font-medium text-zinc-700 flex justify-between">Longueur L <span className="text-[#005088]">{length.toFixed(1)}m</span></label>
                <input type="range" min="0.5" max="5" step="0.1" value={length} onChange={e => {setLength(Number(e.target.value)); resetSim();}} className="w-full accent-[#005088]" />
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-700 flex justify-between">Angle Initial <span className="text-[#005088]">{initialAngle}°</span></label>
                <input type="range" min="5" max="60" value={initialAngle} onChange={e => {setInitialAngle(Number(e.target.value)); resetSim();}} className="w-full accent-[#005088]" />
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-700 flex justify-between">Amortissement γ <span className="text-[#005088]">{damping.toFixed(2)}</span></label>
                <input type="range" min="0" max="0.5" step="0.05" value={damping} onChange={e => {setDamping(Number(e.target.value)); resetSim();}} className="w-full accent-[#005088]" />
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-700 flex justify-between">Gravité g <span className="text-[#005088]">{gravity.toFixed(2)} m/s²</span></label>
                <input type="range" min="1" max="20" step="0.5" value={gravity} onChange={e => {setGravity(Number(e.target.value)); resetSim();}} className="w-full accent-[#005088]" />
              </div>
            </div>
          </section>

          <section className="space-y-3">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: 'var(--color-primary)' }}>Affichage</h3>
            <div className="space-y-2">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input type="checkbox" checked={showTrace} onChange={(e) => setShowTrace(e.target.checked)} className="rounded" />
                <span className="text-xs text-zinc-700">Trace de trajectoire</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input type="checkbox" checked={showVectors} onChange={(e) => setShowVectors(e.target.checked)} className="rounded" />
                <span className="text-xs text-zinc-700">Vecteurs de force</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input type="checkbox" checked={showEnergy} onChange={(e) => setShowEnergy(e.target.checked)} className="rounded" />
                <span className="text-xs text-zinc-700">Graphique d'énergie</span>
              </label>
            </div>
          </section>

          <div className="space-y-2">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="w-full py-3 rounded-lg text-xs font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2 cursor-pointer"
              style={{
                backgroundColor: isPlaying ? 'var(--color-destructive)' : 'var(--color-accent)',
                color: 'var(--color-on-primary)',
                transition: 'all var(--transition-base) ease'
              }}
            >
              {isPlaying ? <><Pause size={14} /> Pause</> : <><Play size={14} /> Démarrer</>}
            </button>
            <button
              onClick={resetSim}
              className="w-full py-2 text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer"
              style={{
                color: 'var(--color-primary)',
                transition: 'all var(--transition-base) ease'
              }}
            >
              <RotateCcw size={14} /> Réinitialiser
            </button>
          </div>
        </div>
      </aside>
      <main className="flex-1 relative overflow-hidden" style={{ background: 'linear-gradient(to bottom, #0a0e27 0%, #1a1f3a 50%, #2a2f4a 100%)' }}>
        {/* Stars background */}
        <div className="absolute inset-0">
          {Array.from({ length: 100 }, (_, i) => (
            <div
              key={i}
              className="absolute rounded-full bg-white"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                width: `${Math.random() * 2 + 1}px`,
                height: `${Math.random() * 2 + 1}px`,
                opacity: Math.random() * 0.7 + 0.3,
                animation: `twinkle ${Math.random() * 3 + 2}s infinite ease-in-out`,
              }}
            />
          ))}
        </div>

        {/* Grid overlay */}
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.1) 1px, transparent 1px)', backgroundSize: '50px 50px' }} />

        {/* Main pendulum canvas */}
        <div className="absolute inset-0 flex items-center justify-center">
          <svg width="600" height="600" viewBox="0 0 600 600" className="drop-shadow-2xl">
            <defs>
              <radialGradient id="bobGradient" cx="30%" cy="30%">
                <stop offset="0%" stopColor="#60a5fa" />
                <stop offset="100%" stopColor="#1e40af" />
              </radialGradient>
              <filter id="glow">
                <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
                <feMerge>
                  <feMergeNode in="coloredBlur"/>
                  <feMergeNode in="SourceGraphic"/>
                </feMerge>
              </filter>
              <linearGradient id="stringGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="rgba(255,255,255,0.8)" />
                <stop offset="100%" stopColor="rgba(255,255,255,0.3)" />
              </linearGradient>
            </defs>

            {/* Pivot mount */}
            <rect x="285" y="40" width="30" height="10" fill="rgba(255,255,255,0.2)" stroke="rgba(255,255,255,0.5)" strokeWidth="1" rx="2" />
            <circle cx="300" cy="50" r="5" fill="rgba(255,255,255,0.3)" stroke="rgba(255,255,255,0.6)" strokeWidth="1" />

            {/* Trace */}
            {showTrace && tracePoints.current.length > 1 && (
              <polyline
                points={tracePoints.current.map(p => `${p.x + 100},${p.y + 100}`).join(' ')}
                fill="none"
                stroke="rgba(96, 165, 250, 0.4)"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {/* String */}
            <line
              x1="300"
              y1="50"
              x2={bobX + 100}
              y2={bobY + 100}
              stroke="url(#stringGradient)"
              strokeWidth="3"
              strokeLinecap="round"
              filter="url(#glow)"
            />

            {/* Force vectors */}
            {showVectors && isPlaying && (
              <>
                {/* Tension vector (along string) */}
                <line
                  x1={bobX + 100}
                  y1={bobY + 100}
                  x2={bobX + 100 - Math.sin(currentAngle) * 40}
                  y2={bobY + 100 - Math.cos(currentAngle) * 40}
                  stroke="#10b981"
                  strokeWidth="2"
                  markerEnd="url(#arrowGreen)"
                  opacity="0.8"
                />
                {/* Gravity vector (downward) */}
                <line
                  x1={bobX + 100}
                  y1={bobY + 100}
                  x2={bobX + 100}
                  y2={bobY + 100 + 50}
                  stroke="#ef4444"
                  strokeWidth="2"
                  markerEnd="url(#arrowRed)"
                  opacity="0.8"
                />
              </>
            )}

            <defs>
              <marker id="arrowGreen" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto" markerUnits="strokeWidth">
                <path d="M0,0 L0,6 L9,3 z" fill="#10b981" />
              </marker>
              <marker id="arrowRed" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto" markerUnits="strokeWidth">
                <path d="M0,0 L0,6 L9,3 z" fill="#ef4444" />
              </marker>
            </defs>

            {/* Bob */}
            <circle
              cx={bobX + 100}
              cy={bobY + 100}
              r="20"
              fill="url(#bobGradient)"
              stroke="rgba(255,255,255,0.4)"
              strokeWidth="2"
              filter="url(#glow)"
            />

            {/* Bob highlight */}
            <circle
              cx={bobX + 100 - 5}
              cy={bobY + 100 - 5}
              r="6"
              fill="rgba(255,255,255,0.6)"
            />

            {/* Angle arc */}
            {isPlaying && Math.abs(currentAngle) > 0.1 && (
              <path
                d={`M 300 ${50 + 60} A 60 60 0 0 ${currentAngle > 0 ? 1 : 0} ${300 + Math.sin(currentAngle) * 60} ${50 + Math.cos(currentAngle) * 60}`}
                fill="none"
                stroke="rgba(251, 191, 36, 0.5)"
                strokeWidth="1.5"
                strokeDasharray="3 3"
              />
            )}

            {/* Angle label */}
            {isPlaying && Math.abs(currentAngle) > 0.1 && (
              <text
                x={300 + Math.sin(currentAngle / 2) * 80}
                y={50 + Math.cos(currentAngle / 2) * 80}
                fill="rgba(251, 191, 36, 0.9)"
                fontSize="12"
                fontWeight="bold"
                textAnchor="middle"
              >
                {(currentAngle * 180 / Math.PI).toFixed(1)}°
              </text>
            )}
          </svg>
        </div>

        {/* Telemetry panel */}
        <div className="absolute top-6 right-6 bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl p-6 min-w-[280px] shadow-2xl">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/10">
            <span className="text-[9px] font-black text-white/40 uppercase tracking-widest">Télémétrie</span>
            <span className="text-[11px] font-mono text-cyan-400">{time.toFixed(2)}s</span>
          </div>

          <div className="space-y-4 text-white">
            <div className="flex justify-between items-end">
              <span className="text-[9px] text-white/50 uppercase">Période</span>
              <span className="text-lg font-mono text-blue-400">{period.toFixed(3)} <span className="text-[9px]">s</span></span>
            </div>
            <div className="flex justify-between items-end">
              <span className="text-[9px] text-white/50 uppercase">Angle</span>
              <span className="text-lg font-mono text-amber-400">{(currentAngle * 180 / Math.PI).toFixed(1)} <span className="text-[9px]">°</span></span>
            </div>
            <div className="flex justify-between items-end">
              <span className="text-[9px] text-white/50 uppercase">Vitesse ang.</span>
              <span className="text-lg font-mono text-green-400">{angularVelocity.toFixed(2)} <span className="text-[9px]">rad/s</span></span>
            </div>

            {showEnergy && (
              <>
                <div className="border-t border-white/10 pt-3 mt-3">
                  <div className="flex justify-between items-end mb-2">
                    <span className="text-[9px] text-green-400/70 uppercase">Énergie Cin.</span>
                    <span className="text-sm font-mono text-green-400">{kineticEnergy.toFixed(2)} <span className="text-[8px]">J</span></span>
                  </div>
                  <div className="flex justify-between items-end mb-2">
                    <span className="text-[9px] text-blue-400/70 uppercase">Énergie Pot.</span>
                    <span className="text-sm font-mono text-blue-400">{potentialEnergy.toFixed(2)} <span className="text-[8px]">J</span></span>
                  </div>
                  <div className="flex justify-between items-end">
                    <span className="text-[9px] text-purple-400/70 uppercase">Énergie Tot.</span>
                    <span className="text-sm font-mono text-purple-400">{totalEnergy.toFixed(2)} <span className="text-[8px]">J</span></span>
                  </div>
                </div>

                {/* Energy graph */}
                {energyHistory.length > 10 && (
                  <div className="mt-4 pt-4 border-t border-white/10">
                    <span className="text-[8px] text-white/40 uppercase tracking-wider mb-2 block">Évolution Énergies</span>
                    <svg className="w-full h-16">
                      <polyline
                        fill="none"
                        stroke="rgba(34, 197, 94, 0.8)"
                        strokeWidth="1.5"
                        points={energyHistory.map((d, i) => `${i * (250 / energyHistory.length)},${60 - (d.kinetic * 20)}`).join(' ')}
                      />
                      <polyline
                        fill="none"
                        stroke="rgba(59, 130, 246, 0.8)"
                        strokeWidth="1.5"
                        points={energyHistory.map((d, i) => `${i * (250 / energyHistory.length)},${60 - (d.potential * 20)}`).join(' ')}
                      />
                    </svg>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Legend */}
        {showVectors && (
          <div className="absolute bottom-6 left-6 bg-black/40 backdrop-blur-xl border border-white/10 rounded-xl p-4 space-y-2">
            <div className="flex items-center space-x-2">
              <div className="w-6 h-0.5 bg-green-500"></div>
              <span className="text-[10px] text-white/80">Tension</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-6 h-0.5 bg-red-500"></div>
              <span className="text-[10px] text-white/80">Gravité</span>
            </div>
          </div>
        )}

        <style jsx>{`
          @keyframes twinkle {
            0%, 100% { opacity: 0.3; }
            50% { opacity: 1; }
          }
        `}</style>
      </main>
    </div>
  );
}
