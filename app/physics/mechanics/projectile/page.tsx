'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import FormulaBox from '@/components/pedagogy/FormulaBox';
import GuidedExample from '@/components/pedagogy/GuidedExample';

type Environment = {
  name: string;
  gravity: number;
  density: number;
  ground: string;
  sky: string;
  stars?: boolean;
};

const ENVIRONMENTS: Record<string, Environment> = {
  earth: { 
    name: 'Terre', gravity: 9.81, density: 1.225, 
    ground: '#15803d', sky: 'linear-gradient(to bottom, #0ea5e9, #bae6fd)' 
  },
  moon: { 
    name: 'Lune', gravity: 1.62, density: 0, 
    ground: '#475569', sky: 'linear-gradient(to bottom, #020617, #0f172a)', stars: true
  },
  mars: { 
    name: 'Mars', gravity: 3.71, density: 0.02, 
    ground: '#7c2d12', sky: 'linear-gradient(to bottom, #991b1b, #fca5a5)'
  }
};

export default function ProjectileProPage() {
  const [envKey, setEnvKey] = useState('earth');
  const env = ENVIRONMENTS[envKey];
  
  const [velocity, setVelocity] = useState(30);
  const [angle, setAngle] = useState(45);
  const [isPaused, setIsPaused] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [history, setHistory] = useState<{x: number, y: number}[]>([]);
  
  // Stats
  const [maxHeight, setMaxHeight] = useState(0);
  const [range, setRange] = useState(0);

  const pos = useRef({ x: 0, y: 0 });
  const vel = useRef({ x: 0, y: 0 });
  
  const [displayPos, setDisplayPos] = useState({ x: 0, y: 0 });

  const requestRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);

  const reset = useCallback(() => {
    setIsPaused(true);
    setCurrentTime(0);
    setHistory([]);
    setMaxHeight(0);
    setRange(0);
    pos.current = { x: 0, y: 0 };
    const angleRad = (angle * Math.PI) / 180;
    vel.current = { 
      x: velocity * Math.cos(angleRad), 
      y: velocity * Math.sin(angleRad) 
    };
    setDisplayPos({ x: 0, y: 0 });
    lastTimeRef.current = null;
  }, [velocity, angle]);

  const animate = useCallback((time: number) => {
    if (lastTimeRef.current !== null) {
      const dt = Math.min((time - lastTimeRef.current) / 1000, 0.016);

      const m = 1; 
      const r = 0.1;
      const Cd = 0.47;
      const Area = Math.PI * r * r;
      
      const vMag = Math.sqrt(vel.current.x**2 + vel.current.y**2);
      const dragForce = 0.5 * env.density * vMag**2 * Cd * Area;
      
      const dragAcc = {
        x: vMag > 0 ? -(dragForce * (vel.current.x / vMag)) / m : 0,
        y: vMag > 0 ? -(dragForce * (vel.current.y / vMag)) / m : 0
      };

      vel.current.x += dragAcc.x * dt;
      vel.current.y += (dragAcc.y - env.gravity) * dt;

      pos.current.x += vel.current.x * dt;
      pos.current.y = Math.max(0, pos.current.y + vel.current.y * dt);

      if (pos.current.y > maxHeight) setMaxHeight(pos.current.y);
      
      setDisplayPos({ x: pos.current.x, y: pos.current.y });
      setHistory(prev => [...prev, { x: pos.current.x, y: pos.current.y }].slice(-200));
      setCurrentTime(t => t + dt);

      if (pos.current.y <= 0 && vel.current.y < 0) {
        setRange(pos.current.x);
        setIsPaused(true);
      }
    }
    lastTimeRef.current = time;
    if (!isPaused) requestRef.current = requestAnimationFrame(animate);
  }, [env, isPaused, maxHeight]);

  useEffect(() => {
    if (!isPaused) requestRef.current = requestAnimationFrame(animate);
    else if (requestRef.current) cancelAnimationFrame(requestRef.current);
    return () => { if (requestRef.current) cancelAnimationFrame(requestRef.current); };
  }, [isPaused, animate]);

  return (
    <div className="flex h-full bg-white overflow-hidden text-zinc-900 font-sans">
      {/* Sidebar - Identique à Math / Free Fall */}
      <aside className="w-80 border-r border-zinc-200 bg-white flex flex-col z-20 shadow-xl overflow-hidden">
        <div className="px-6 py-8 border-b border-zinc-100 bg-zinc-50/50">
          <h1 className="text-lg font-bold text-zinc-900 tracking-tight uppercase italic mb-2">
            Projectile
          </h1>
          <p className="text-[10px] text-zinc-500 leading-relaxed uppercase tracking-widest font-bold">
            Balistique & Trajectoire
          </p>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
          <CollapsibleSection title="Concepts de tir" icon="🎯" defaultOpen={true}>
            <div className="space-y-3 text-sm font-light text-zinc-600 leading-relaxed">
              <p>La trajectoire est influencée par la gravité et la résistance de l'air.</p>
              <FormulaBox variant="highlight" title="Composante Verticale">
                y(t) = v₀sin(θ)t - ½gt²
              </FormulaBox>
            </div>
          </CollapsibleSection>

          <section className="space-y-3">
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-zinc-500">Localisation</h3>
            <div className="grid grid-cols-1 gap-2">
              {Object.entries(ENVIRONMENTS).map(([key, value]) => (
                <button 
                  key={key}
                  onClick={() => { setEnvKey(key); reset(); }}
                  className={`w-full text-left px-3 py-2 rounded-lg border transition-all flex justify-between items-center ${
                    envKey === key 
                      ? 'bg-blue-50 border-blue-300 text-blue-900' 
                      : 'bg-white border-zinc-200 text-zinc-600 hover:border-blue-200'
                  }`}
                >
                  <span className="text-[10px] font-bold uppercase">{value.name}</span>
                  <span className="text-[9px] font-mono opacity-60">{value.gravity} m/s²</span>
                </button>
              ))}
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-zinc-500">Paramètres</h3>
            <div className="space-y-4">
               <div>
                 <div className="flex justify-between text-[10px] mb-2 font-bold uppercase text-zinc-400">
                   <span>Vitesse Initial (v₀)</span>
                   <span className="text-[#005088] font-mono">{velocity} m/s</span>
                 </div>
                 <input type="range" min="10" max="100" value={velocity} onChange={e => {setVelocity(Number(e.target.value)); reset();}} className="w-full accent-[#005088]" />
               </div>
               <div>
                 <div className="flex justify-between text-[10px] mb-2 font-bold uppercase text-zinc-400">
                   <span>Angle (θ)</span>
                   <span className="text-[#005088] font-mono">{angle}°</span>
                 </div>
                 <input type="range" min="0" max="90" value={angle} onChange={e => {setAngle(Number(e.target.value)); reset();}} className="w-full accent-[#005088]" />
               </div>
            </div>
          </section>

          <section className="space-y-3 p-4 bg-zinc-50 rounded-lg border border-zinc-200 font-mono">
             <div className="flex justify-between text-[10px]">
               <span className="text-zinc-400 uppercase">Apogée</span>
               <span className="text-zinc-900 font-bold">{maxHeight.toFixed(2)} m</span>
             </div>
             <div className="flex justify-between text-[10px]">
               <span className="text-zinc-400 uppercase">Portée</span>
               <span className="text-zinc-900 font-bold">{range > 0 ? range.toFixed(2) : '---'} m</span>
             </div>
          </section>

          <div className="pt-2 space-y-2">
            <button 
              onClick={() => { if(displayPos.y <= 0 && !isPaused) reset(); setIsPaused(!isPaused); }}
              className={`w-full py-3 rounded-lg text-[10px] font-bold uppercase tracking-[0.2em] transition-all ${
                isPaused 
                  ? 'bg-[#005088] text-white hover:bg-[#003d66]' 
                  : 'bg-rose-500 text-white animate-pulse'
              }`}
            >
              {isPaused ? 'Mise à feu' : 'Stop'}
            </button>
            <button onClick={reset} className="w-full py-3 border-2 border-zinc-100 text-zinc-400 rounded-lg text-[10px] font-bold uppercase tracking-widest hover:bg-zinc-50 transition-all text-center">Reset</button>
          </div>

          <section className="pt-4 border-t border-zinc-100">
            <h4 className="text-[9px] font-bold uppercase tracking-wider text-zinc-400 mb-3">Configurations types</h4>
            <GuidedExample 
              title="Portée Maximale"
              description="Angle de 45° pour maximiser la distance."
              icon="📐"
              onActivate={() => { setAngle(45); setVelocity(40); reset(); }}
            />
            <GuidedExample 
              title="Tir Lunaire"
              description="Observez l'absence de traînée sur la Lune."
              icon="🌙"
              onActivate={() => { setEnvKey('moon'); reset(); }}
            />
          </section>
        </div>
      </aside>

      <main className="flex-1 relative overflow-hidden transition-all duration-1000" style={{ background: env.sky }}>
        {env.stars && (
          <div className="absolute inset-0 opacity-40">
             {[...Array(30)].map((_, i) => (
               <div key={i} className="absolute w-0.5 h-0.5 bg-white rounded-full" style={{ top: `${Math.random()*100}%`, left: `${Math.random()*100}%` }}></div>
             ))}
          </div>
        )}
        
        <div className="absolute bottom-0 left-0 right-0 h-16 z-10 border-t-4 border-black/10" style={{ backgroundColor: env.ground }}></div>

        <svg className="absolute inset-0 w-full h-full pointer-events-none z-10">
           <polyline 
             fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="2" strokeDasharray="5 5"
             points={history.map(p => `${p.x * 4},${window.innerHeight - 64 - (p.y * 4)}`).join(' ')} 
           />
        </svg>

        <div 
          className="absolute z-20 will-change-transform"
          style={{ 
            left: '0', 
            bottom: '64px',
            transform: `translate3d(${displayPos.x * 4}px, -${displayPos.y * 4}px, 0)` 
          }}
        >
          <div className="w-6 h-6 rounded-full bg-slate-900 border-2 border-white shadow-2xl flex items-center justify-center">
             <div className="w-1 h-1 bg-[#0ea5e9] rounded-full animate-ping"></div>
          </div>
        </div>

        <div className="absolute left-8 top-1/2 -translate-y-1/2 flex flex-col space-y-24 opacity-10 pointer-events-none">
           <span className="text-8xl font-black text-black uppercase -rotate-90 tracking-tighter">PROJECTILE</span>
        </div>
      </main>
    </div>
  );
}
