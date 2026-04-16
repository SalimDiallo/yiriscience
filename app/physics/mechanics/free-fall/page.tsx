'use client';

import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import FormulaBox from '@/components/pedagogy/FormulaBox';
import { useCallback, useEffect, useRef, useState } from 'react';

type ObjectType = 'lead' | 'wood' | 'feather';

type PhysicsObject = {
  type: ObjectType;
  name: string;
  mass: number;
  radius: number;
  dragCoeff: number;
  color: string;
  y: number;
  v: number;
  impacted: boolean;
};

const OBJECT_PRESETS: Record<ObjectType, Partial<PhysicsObject>> = {
  lead: { name: 'Sphère de Plomb', mass: 10, radius: 0.1, dragCoeff: 0.47, color: '#1e293b' },
  wood: { name: 'Balle de Bois', mass: 0.5, radius: 0.1, dragCoeff: 0.47, color: '#92400e' },
  feather: { name: 'Plume', mass: 0.01, radius: 0.15, dragCoeff: 1.2, color: '#f8fafc' }
};

type Environment = {
  name: string;
  gravity: number;
  density: number;
  groundColor: string;
  skyColor: string;
  horizon: string;
  effect: 'clouds' | 'stars' | 'dust';
};

const ENVIRONMENTS: Record<string, Environment> = {
  earth: { name: 'Terre', gravity: 9.81, density: 1.225, groundColor: '#1a4731', skyColor: '#0ea5e9', horizon: '#bae6fd', effect: 'clouds' },
  moon: { name: 'Lune', gravity: 1.62, density: 0, groundColor: '#1e293b', skyColor: '#020617', horizon: '#0f172a', effect: 'stars' },
  mars: { name: 'Mars', gravity: 3.71, density: 0.02, groundColor: '#450a0a', skyColor: '#991b1b', horizon: '#fca5a5', effect: 'dust' }
};

export default function AdvancedFreeFall() {
  const [envKey, setEnvKey] = useState('earth');
  const env = ENVIRONMENTS[envKey];

  const [isPaused, setIsPaused] = useState(true);
  const [timeScale, setTimeScale] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);

  const [typeA, setTypeA] = useState<ObjectType>('lead');
  const [typeB, setTypeB] = useState<ObjectType>('feather');

  const objA = useRef<PhysicsObject>({ ...OBJECT_PRESETS.lead, y: 80, v: 0, impacted: false } as PhysicsObject);
  const objB = useRef<PhysicsObject>({ ...OBJECT_PRESETS.feather, y: 80, v: 0, impacted: false } as PhysicsObject);

  const [display, setDisplay] = useState({ yA: 80, vA: 0, yB: 80, vB: 0 });
  const [history, setHistory] = useState<{t: number, vA: number, vB: number}[]>([]);

  const [showVectors, setShowVectors] = useState(true);
  const [showGraph, setShowGraph] = useState(true);

  const reset = useCallback(() => {
    setIsPaused(true);
    setCurrentTime(0);
    setHistory([]);
    objA.current = { ...objA.current, ...OBJECT_PRESETS[typeA], y: 80, v: 0, impacted: false } as PhysicsObject;
    objB.current = { ...objB.current, ...OBJECT_PRESETS[typeB], y: 80, v: 0, impacted: false } as PhysicsObject;
    setDisplay({ yA: 80, vA: 0, yB: 80, vB: 0 });
  }, [typeA, typeB, envKey]);

  const animate = useCallback(() => {
    let lastTime = performance.now();
    const step = (now: number) => {
      if (isPaused) return;
      const dt = Math.min((now - lastTime) / 1000, 0.016) * timeScale;
      lastTime = now;

      const update = (obj: PhysicsObject) => {
        if (obj.y <= 0) { obj.impacted = true; return; }
        const Area = Math.PI * obj.radius ** 2;
        const drag = 0.5 * env.density * obj.v ** 2 * obj.dragCoeff * Area;
        const force = -(obj.mass * env.gravity) + (obj.v < 0 ? drag : -drag);
        const accel = force / obj.mass;
        obj.v += accel * dt;
        obj.y = Math.max(0, obj.y + obj.v * dt);
      };

      update(objA.current);
      update(objB.current);

      setDisplay({ yA: objA.current.y, vA: objA.current.v, yB: objB.current.y, vB: objB.current.v });
      setCurrentTime(t => t + dt);
      setHistory(h => [...h, { t: currentTime, vA: Math.abs(objA.current.v), vB: Math.abs(objB.current.v) }].slice(-100));

      if (!objA.current.impacted || !objB.current.impacted) requestAnimationFrame(step);
      else setIsPaused(true);
    };
    requestAnimationFrame(step);
  }, [env, isPaused, timeScale, currentTime]);

  useEffect(() => { if (!isPaused) animate(); }, [isPaused, animate]);

  return (
    <div className="flex h-full bg-white font-sans overflow-hidden text-zinc-900">
      <aside className="w-80 border-r border-zinc-200 bg-white flex flex-col z-30 shadow-xl overflow-hidden">
        <div className="px-6 py-8 border-b border-zinc-100 bg-zinc-50/50">
          <h1 className="text-lg font-bold uppercase italic tracking-tight">Physique Expérimentale</h1>
          <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest">Module M1 : Chute Libre</p>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
          <CollapsibleSection title="Configuration des Objets" icon="⚖️" defaultOpen={true}>
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-[9px] font-bold text-zinc-400 uppercase">Objet A (Primaire)</label>
                <select value={typeA} onChange={e => setTypeA(e.target.value as ObjectType)} className="w-full text-xs p-2 rounded border border-zinc-200 outline-none focus:border-blue-500">
                  <option value="lead">Sphère de Plomb (10kg)</option>
                  <option value="wood">Balle de Bois (0.5kg)</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[9px] font-bold text-zinc-400 uppercase">Objet B (Comparaison)</label>
                <select value={typeB} onChange={e => setTypeB(e.target.value as ObjectType)} className="w-full text-xs p-2 rounded border border-zinc-200 outline-none focus:border-blue-500">
                  <option value="feather">Plume (10g)</option>
                  <option value="wood">Balle de Bois (0.5kg)</option>
                  <option value="lead">Sphère de Plomb (10kg)</option>
                </select>
              </div>
            </div>
          </CollapsibleSection>

          <section className="space-y-3">
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-zinc-500">Environnement</h3>
            <div className="grid grid-cols-1 gap-2">
              {Object.entries(ENVIRONMENTS).map(([key, value]) => (
                <button key={key} onClick={() => { setEnvKey(key); reset(); }} className={`w-full text-left px-3 py-2 rounded-lg border transition-all flex justify-between items-center ${envKey === key ? 'bg-blue-50 border-blue-300 text-blue-900' : 'bg-white border-zinc-200 text-zinc-600'}`}>
                  <span className="text-[10px] font-bold uppercase">{value.name}</span>
                  <span className="text-[9px] font-mono opacity-50">{value.gravity} m/s²</span>
                </button>
              ))}
            </div>
          </section>

          <section className="space-y-3">
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-zinc-500">Affichage</h3>
            <div className="space-y-2">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input type="checkbox" checked={showVectors} onChange={(e) => setShowVectors(e.target.checked)} className="rounded" />
                <span className="text-xs text-zinc-700">Vecteurs de force</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input type="checkbox" checked={showGraph} onChange={(e) => setShowGraph(e.target.checked)} className="rounded" />
                <span className="text-xs text-zinc-700">Graphique de vitesse</span>
              </label>
            </div>
          </section>

          <section className="space-y-4 p-4 bg-zinc-50 rounded-xl border border-zinc-200">
             <div className="space-y-2">
               <div className="flex justify-between text-[9px] font-bold text-zinc-400 uppercase"><span>Vitesse Temps</span><span>x{timeScale.toFixed(1)}</span></div>
               <input type="range" min="0.1" max="1" step="0.1" value={timeScale} onChange={e => setTimeScale(Number(e.target.value))} className="w-full h-1 accent-[#005088]" />
             </div>
             <button onClick={() => setIsPaused(!isPaused)} className={`w-full py-3 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${isPaused ? 'bg-[#005088] text-white shadow-lg' : 'bg-red-500 text-white'}`}>
                {isPaused ? '▶ Démarrer' : '⏸ Pause'}
             </button>
             <button onClick={reset} className="w-full py-2 text-[10px] font-bold text-zinc-400 uppercase tracking-widest hover:text-zinc-900 transition-colors">↺ Réinitialiser</button>
          </section>

          <CollapsibleSection title="Rapport de Physique" icon="📋" defaultOpen={false}>
             <div className="text-[10px] text-zinc-500 leading-relaxed space-y-2">
                <p><span className="font-bold text-zinc-800 underline">Effet de l'air :</span> Sur {env.name}, la densité est de {env.density} kg/m³. Plus la densité est élevée, plus la <span className="italic">vitesse limite</span> est atteinte rapidement.</p>
                <FormulaBox variant="subtle" title="Force de Traînée">Fd = ½ ρ v² Cd A</FormulaBox>
             </div>
          </CollapsibleSection>
        </div>
      </aside>

      <main className="flex-1 relative overflow-hidden" style={{ background: 'linear-gradient(to bottom, #0a0e27 0%, #1a1f3a 50%, #2a2f4a 100%)' }}>
        <style jsx>{`
          @keyframes twinkle {
            0%, 100% { opacity: 0.3; }
            50% { opacity: 1; }
          }
        `}</style>

        {/* Stars background */}
        <div className="absolute inset-0">
          {Array.from({ length: 150 }, (_, i) => (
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
        <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)', backgroundSize: '50px 50px' }} />

        {/* Ruler */}
        <div className="absolute left-0 top-0 bottom-0 w-24 bg-black/20 backdrop-blur-xl border-r border-white/10 z-20 flex flex-col justify-between py-12">
          {[100, 80, 60, 40, 20, 0].map(h => (
            <div key={h} className="flex items-center justify-end pr-4 space-x-3">
              <span className="text-[10px] font-mono font-bold text-white/40">{h}M</span>
              <div className="w-6 h-0.5 bg-white/20"></div>
            </div>
          ))}
        </div>

        {/* Ground platform */}
        <div className="absolute bottom-0 left-0 right-0 h-20 z-20 border-t-2 border-white/20 flex items-center justify-center" style={{ background: 'linear-gradient(to bottom, rgba(255,255,255,0.05), rgba(255,255,255,0.1))' }}>
          <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'repeating-linear-gradient(90deg, transparent, transparent 10px, rgba(255,255,255,0.1) 10px, rgba(255,255,255,0.1) 11px)' }}></div>
          <span className="text-[10px] font-bold text-white/30 uppercase tracking-widest">Surface</span>
        </div>

        {/* Object A */}
        <div className="absolute left-1/3 -translate-x-1/2 z-20 will-change-transform transition-transform duration-100" style={{ bottom: '80px', transform: `translateY(-${display.yA}vh)` }}>
          <div className="relative">
            {/* Object */}
            <div className="w-20 h-20 rounded-full shadow-2xl flex items-center justify-center border-2 border-white/20 relative backdrop-blur-sm" style={{ background: `radial-gradient(circle at 30% 30%, ${OBJECT_PRESETS[typeA].color}, #000)`, filter: 'drop-shadow(0 0 20px rgba(52, 211, 153, 0.3))' }}>
              {/* Highlight */}
              <div className="absolute top-2 left-2 w-6 h-6 rounded-full bg-white/40 blur-sm"></div>
              {/* Label */}
              <div className="absolute -top-12 bg-black/70 backdrop-blur-xl px-3 py-1 rounded-lg text-[9px] font-bold text-white uppercase whitespace-nowrap border border-white/10">
                {OBJECT_PRESETS[typeA].name}
                <div className="text-[7px] text-emerald-400 font-mono">{objA.current.mass} kg</div>
              </div>
            </div>

            {/* Velocity vector (downward) */}
            {showVectors && !isPaused && display.yA > 0.5 && (
              <div className="absolute top-full left-1/2 -translate-x-1/2 flex flex-col items-center mt-2">
                <div className="w-0.5 bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.6)]" style={{ height: `${Math.min(display.vA * 3, 60)}px` }}>
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 border-[5px] border-transparent border-t-emerald-400"></div>
                </div>
                <span className="text-[8px] font-mono text-emerald-400 mt-1">{Math.abs(display.vA).toFixed(1)} m/s</span>
              </div>
            )}
          </div>
        </div>

        {/* Object B */}
        <div className="absolute left-2/3 -translate-x-1/2 z-20 will-change-transform transition-transform duration-100" style={{ bottom: '80px', transform: `translateY(-${display.yB}vh)` }}>
          <div className="relative">
            {/* Object */}
            <div className="w-20 h-20 rounded-full shadow-2xl flex items-center justify-center border-2 border-white/20 relative backdrop-blur-sm" style={{ background: `radial-gradient(circle at 30% 30%, ${OBJECT_PRESETS[typeB].color}, #222)`, filter: 'drop-shadow(0 0 20px rgba(251, 191, 36, 0.3))' }}>
              {/* Highlight */}
              <div className="absolute top-2 left-2 w-6 h-6 rounded-full bg-white/40 blur-sm"></div>
              {/* Special icon for feather */}
              {typeB === 'feather' && <div className="text-3xl">🪶</div>}
              {/* Label */}
              <div className="absolute -top-12 bg-black/70 backdrop-blur-xl px-3 py-1 rounded-lg text-[9px] font-bold text-white uppercase whitespace-nowrap border border-white/10">
                {OBJECT_PRESETS[typeB].name}
                <div className="text-[7px] text-amber-400 font-mono">{objB.current.mass} kg</div>
              </div>
            </div>

            {/* Velocity vector (downward) */}
            {showVectors && !isPaused && display.yB > 0.5 && (
              <div className="absolute top-full left-1/2 -translate-x-1/2 flex flex-col items-center mt-2">
                <div className="w-0.5 bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.6)]" style={{ height: `${Math.min(display.vB * 3, 60)}px` }}>
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 border-[5px] border-transparent border-t-amber-400"></div>
                </div>
                <span className="text-[8px] font-mono text-amber-400 mt-1">{Math.abs(display.vB).toFixed(1)} m/s</span>
              </div>
            )}
          </div>
        </div>

        {/* Telemetry Dashboard */}
        <div className="absolute top-8 right-8 z-40 min-w-[300px] pointer-events-none">
          <div className="bg-black/50 backdrop-blur-xl border border-white/10 p-6 rounded-2xl shadow-2xl text-white">
            <div className="flex justify-between items-center border-b border-white/10 pb-3 mb-4">
              <span className="text-[9px] font-black text-white/40 uppercase tracking-widest">Télémétrie Live</span>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
                <span className="text-[11px] font-mono text-cyan-400">{currentTime.toFixed(2)}s</span>
              </div>
            </div>

            <div className="space-y-4">
              {/* Object A stats */}
              <div className="space-y-2 p-3 bg-black/30 rounded-lg border border-emerald-500/20">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] text-emerald-400/70 uppercase font-bold">Objet A</span>
                  <span className="text-[8px] text-white/40">{OBJECT_PRESETS[typeA].name}</span>
                </div>
                <div className="flex justify-between items-end">
                  <span className="text-[9px] text-white/50 uppercase">Hauteur</span>
                  <span className="text-lg font-mono text-emerald-400">{display.yA.toFixed(1)} <span className="text-[9px]">m</span></span>
                </div>
                <div className="flex justify-between items-end">
                  <span className="text-[9px] text-white/50 uppercase">Vitesse</span>
                  <span className="text-lg font-mono text-emerald-400">{Math.abs(display.vA).toFixed(1)} <span className="text-[9px]">m/s</span></span>
                </div>
              </div>

              {/* Object B stats */}
              <div className="space-y-2 p-3 bg-black/30 rounded-lg border border-amber-500/20">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] text-amber-400/70 uppercase font-bold">Objet B</span>
                  <span className="text-[8px] text-white/40">{OBJECT_PRESETS[typeB].name}</span>
                </div>
                <div className="flex justify-between items-end">
                  <span className="text-[9px] text-white/50 uppercase">Hauteur</span>
                  <span className="text-lg font-mono text-amber-400">{display.yB.toFixed(1)} <span className="text-[9px]">m</span></span>
                </div>
                <div className="flex justify-between items-end">
                  <span className="text-[9px] text-white/50 uppercase">Vitesse</span>
                  <span className="text-lg font-mono text-amber-400">{Math.abs(display.vB).toFixed(1)} <span className="text-[9px]">m/s</span></span>
                </div>
              </div>

              {/* Velocity graph */}
              {showGraph && history.length > 5 && (
                <div className="pt-3 border-t border-white/10">
                  <span className="text-[8px] text-white/40 uppercase tracking-wider mb-2 block">Évolution Vitesses</span>
                  <div className="h-16 w-full bg-black/20 rounded">
                    <svg className="w-full h-full">
                      <polyline fill="none" stroke="rgba(52, 211, 153, 0.8)" strokeWidth="2" points={history.map((d, i) => `${i * (280 / history.length)},${60 - (d.vA * 1.2)}`).join(' ')} />
                      <polyline fill="none" stroke="rgba(251, 191, 36, 0.8)" strokeWidth="2" strokeDasharray="3 3" points={history.map((d, i) => `${i * (280 / history.length)},${60 - (d.vB * 1.2)}`).join(' ')} />
                    </svg>
                  </div>
                  <div className="flex items-center justify-center space-x-4 mt-2">
                    <div className="flex items-center space-x-1">
                      <div className="w-4 h-0.5 bg-emerald-400"></div>
                      <span className="text-[8px] text-white/50">A</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <div className="w-4 h-0.5 bg-amber-400 opacity-80" style={{ backgroundImage: 'repeating-linear-gradient(90deg, transparent, transparent 2px, rgba(251, 191, 36, 0.8) 2px, rgba(251, 191, 36, 0.8) 4px)' }}></div>
                      <span className="text-[8px] text-white/50">B</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Environment info */}
              <div className="pt-3 border-t border-white/10 space-y-1">
                <div className="flex justify-between text-[9px]">
                  <span className="text-white/40">Gravité</span>
                  <span className="text-blue-400 font-mono">{env.gravity} m/s²</span>
                </div>
                <div className="flex justify-between text-[9px]">
                  <span className="text-white/40">Densité Air</span>
                  <span className="text-purple-400 font-mono">{env.density} kg/m³</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Drag Height Interaction */}
        {isPaused && (
          <div className="absolute inset-0 z-40 cursor-ns-resize" onMouseDown={e => {
            const rect = e.currentTarget.getBoundingClientRect();
            const handle = (me: MouseEvent) => {
              const y = Math.max(0, Math.min(95, 100 - ((me.clientY - rect.top) / rect.height) * 100));
              objA.current.y = y; objB.current.y = y; setDisplay(prev => ({ ...prev, yA: y, yB: y }));
            };
            window.addEventListener('mousemove', handle);
            window.addEventListener('mouseup', () => window.removeEventListener('mousemove', handle), { once: true });
          }} />
        )}
      </main>
    </div>
  );
}
