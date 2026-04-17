'use client';

import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import FormulaBox from '@/components/pedagogy/FormulaBox';
import { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw, Play, Pause, FileText, Scale } from 'lucide-react';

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
          <CollapsibleSection title="Configuration des Objets" icon={Scale} defaultOpen={true}>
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
             <button
               onClick={() => setIsPaused(!isPaused)}
               className="w-full py-3 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 cursor-pointer"
               style={{
                 backgroundColor: isPaused ? 'var(--color-accent)' : 'var(--color-destructive)',
                 color: 'var(--color-on-primary)',
                 transition: 'all var(--transition-base) ease'
               }}
             >
                {isPaused ? <><Play size={14} /> Démarrer</> : <><Pause size={14} /> Pause</>}
             </button>
             <button
               onClick={reset}
               className="w-full py-2 text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer"
               style={{
                 color: 'var(--color-primary)',
                 transition: 'all var(--transition-base) ease'
               }}
             >
               <RotateCcw size={14} /> Réinitialiser
             </button>
          </section>

          <CollapsibleSection title="Rapport de Physique" icon={FileText} defaultOpen={false}>
             <div className="text-[10px] text-zinc-500 leading-relaxed space-y-2">
                <p><span className="font-bold text-zinc-800 underline">Effet de l'air :</span> Sur {env.name}, la densité est de {env.density} kg/m³. Plus la densité est élevée, plus la <span className="italic">vitesse limite</span> est atteinte rapidement.</p>
                <FormulaBox variant="subtle" title="Force de Traînée">Fd = ½ ρ v² Cd A</FormulaBox>
             </div>
          </CollapsibleSection>
        </div>
      </aside>

      <main className="flex-1 relative overflow-hidden bg-[#0f1419]">
        {/* Subtle stars background */}
        <div className="absolute inset-0">
          {Array.from({ length: 40 }, (_, i) => (
            <div
              key={i}
              className="absolute rounded-full bg-white/30"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                width: '1px',
                height: '1px',
              }}
            />
          ))}
        </div>

        {/* Minimal ruler */}
        <div className="absolute left-8 top-0 bottom-20 w-px bg-white/10 z-20">
          {[100, 80, 60, 40, 20, 0].map(h => (
            <div key={h} className="absolute flex items-center" style={{ top: `${(100 - h) * 0.8 + 10}%` }}>
              <div className="w-3 h-px bg-white/20"></div>
              <span className="text-[9px] font-mono text-white/30 ml-2">{h}</span>
            </div>
          ))}
        </div>

        {/* Simple ground line */}
        <div className="absolute bottom-0 left-0 right-0 h-px bg-white/20 z-20"></div>

        {/* Object A */}
        <div className="absolute left-1/3 -translate-x-1/2 z-20 will-change-transform transition-transform duration-100" style={{ bottom: '0px', transform: `translateY(-${display.yA}vh)` }}>
          <div className="relative">
            {/* Object - Simple circle */}
            <div className="w-16 h-16 rounded-full flex items-center justify-center border border-emerald-500/40" style={{ background: 'rgba(52, 211, 153, 0.1)' }}>
              <div className="absolute -top-8 px-2 py-0.5 text-[9px] font-mono text-white/60">
                {display.yA.toFixed(1)}m
              </div>
            </div>

            {/* Velocity vector - Minimal arrow */}
            {showVectors && !isPaused && display.yA > 0.5 && (
              <div className="absolute top-full left-1/2 -translate-x-1/2 flex flex-col items-center mt-1">
                <div className="w-px bg-emerald-500/60" style={{ height: `${Math.min(display.vA * 2.5, 50)}px` }}>
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 border-l border-b border-emerald-500/60 rotate-[-45deg] translate-y-0.5"></div>
                </div>
                <span className="text-[8px] font-mono text-emerald-500/80 mt-1">{Math.abs(display.vA).toFixed(1)}</span>
              </div>
            )}
          </div>
        </div>

        {/* Object B */}
        <div className="absolute left-2/3 -translate-x-1/2 z-20 will-change-transform transition-transform duration-100" style={{ bottom: '0px', transform: `translateY(-${display.yB}vh)` }}>
          <div className="relative">
            {/* Object - Simple circle */}
            <div className="w-16 h-16 rounded-full flex items-center justify-center border border-amber-500/40" style={{ background: 'rgba(251, 191, 36, 0.1)' }}>
              {typeB === 'feather' && <div className="text-2xl opacity-60">🪶</div>}
              <div className="absolute -top-8 px-2 py-0.5 text-[9px] font-mono text-white/60">
                {display.yB.toFixed(1)}m
              </div>
            </div>

            {/* Velocity vector - Minimal arrow */}
            {showVectors && !isPaused && display.yB > 0.5 && (
              <div className="absolute top-full left-1/2 -translate-x-1/2 flex flex-col items-center mt-1">
                <div className="w-px bg-amber-500/60" style={{ height: `${Math.min(display.vB * 2.5, 50)}px` }}>
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 border-l border-b border-amber-500/60 rotate-[-45deg] translate-y-0.5"></div>
                </div>
                <span className="text-[8px] font-mono text-amber-500/80 mt-1">{Math.abs(display.vB).toFixed(1)}</span>
              </div>
            )}
          </div>
        </div>

        {/* Minimal Telemetry */}
        <div className="absolute top-6 right-6 z-40 pointer-events-none">
          <div className="bg-black/40 backdrop-blur-sm border border-white/10 px-4 py-3 rounded-lg text-white space-y-2">
            {/* Time */}
            <div className="flex items-center justify-between space-x-6 pb-2 border-b border-white/10">
              <span className="text-[8px] text-white/40 font-mono">TIME</span>
              <span className="text-xs font-mono text-white/80">{currentTime.toFixed(2)}s</span>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-4 text-[9px] font-mono">
              <div className="space-y-1">
                <div className="text-emerald-500/60">A</div>
                <div className="text-white/80">{display.yA.toFixed(1)}m</div>
                <div className="text-white/50">{Math.abs(display.vA).toFixed(1)} m/s</div>
              </div>
              <div className="space-y-1">
                <div className="text-amber-500/60">B</div>
                <div className="text-white/80">{display.yB.toFixed(1)}m</div>
                <div className="text-white/50">{Math.abs(display.vB).toFixed(1)} m/s</div>
              </div>
            </div>

            {/* Graph - Simplified */}
            {showGraph && history.length > 5 && (
              <div className="pt-2 border-t border-white/10">
                <svg className="w-48 h-12">
                  <polyline fill="none" stroke="rgba(52, 211, 153, 0.6)" strokeWidth="1" points={history.map((d, i) => `${i * (190 / history.length)},${48 - (d.vA * 1)}`).join(' ')} />
                  <polyline fill="none" stroke="rgba(251, 191, 36, 0.6)" strokeWidth="1" strokeDasharray="2 2" points={history.map((d, i) => `${i * (190 / history.length)},${48 - (d.vB * 1)}`).join(' ')} />
                </svg>
              </div>
            )}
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
