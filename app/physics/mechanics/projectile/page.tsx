'use client';

import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import FormulaBox from '@/components/pedagogy/FormulaBox';
import GuidedExample from '@/components/pedagogy/GuidedExample';
import { BookOpen, Lightbulb, Pause, Play, RotateCcw, Target, Wind } from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';

const GRAVITIES: Record<string, { name: string; g: number }> = {
  earth: { name: 'Terre', g: 9.81 },
  moon: { name: 'Lune', g: 1.62 },
  mars: { name: 'Mars', g: 3.71 },
  jupiter: { name: 'Jupiter', g: 24.79 },
};

type Preset = {
  key: string;
  title: string;
  description: string;
  v0: number;
  angleDeg: number;
  drag: boolean;
};

const PRESETS: Preset[] = [
  { key: 'opt', title: 'Portée maximale', description: 'Angle optimal : 45° (sans air). Vérifiez !', v0: 25, angleDeg: 45, drag: false },
  { key: 'cannon', title: 'Tir tendu', description: 'Angle faible (20°) → trajectoire plate, portée réduite', v0: 30, angleDeg: 20, drag: false },
  { key: 'mortar', title: 'Mortier', description: 'Angle élevé (75°) → hauteur max, même portée que 15°', v0: 30, angleDeg: 75, drag: false },
  { key: 'withAir', title: 'Avec air', description: 'Même tir qu\'"optimal" mais avec résistance de l\'air', v0: 25, angleDeg: 45, drag: true },
];

export default function ProjectilePage() {
  // --- Paramètres ---
  const [v0, setV0] = useState(25); // vitesse initiale (m/s)
  const [angleDeg, setAngleDeg] = useState(45); // angle de tir
  const [mass, setMass] = useState(1.0); // kg
  const [gravityKey, setGravityKey] = useState<keyof typeof GRAVITIES>('earth');
  const g = GRAVITIES[gravityKey].g;
  const [drag, setDrag] = useState(false); // résistance de l'air
  const [dragCoeff, setDragCoeff] = useState(0.1); // k (force ≈ -k·v)

  // --- État dynamique ---
  const [t, setT] = useState(0);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [vel, setVel] = useState({ x: 0, y: 0 });
  const [trace, setTrace] = useState<{ x: number; y: number }[]>([]);
  const [maxH, setMaxH] = useState(0);
  const [landed, setLanded] = useState(false);
  const [flightTime, setFlightTime] = useState(0);
  const [range, setRange] = useState(0);

  // --- Affichage ---
  const [isPlaying, setIsPlaying] = useState(false);
  const [showIdeal, setShowIdeal] = useState(true);
  const [showForces, setShowForces] = useState(true);
  const [showDecomp, setShowDecomp] = useState(true);
  const [interactionCount, setInteractionCount] = useState(0);
  const [draggingVector, setDraggingVector] = useState(false);

  // --- Canvas dimensions ---
  const canvasRef = useRef<HTMLDivElement>(null);
  const [dim, setDim] = useState({ w: 0, h: 0 });
  useEffect(() => {
    if (!canvasRef.current) return;
    const update = () => {
      if (!canvasRef.current) return;
      setDim({ w: canvasRef.current.clientWidth, h: canvasRef.current.clientHeight });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(canvasRef.current);
    window.addEventListener('resize', update);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', update);
    };
  }, []);

  // --- Échelle & origine SVG ---
  const launchX = 90; // position du canon en pixels
  const groundY = dim.h - 80;

  // Calcul théorique sans frottement (pour ajuster l'échelle et afficher la trajectoire idéale)
  const angleRad = (angleDeg * Math.PI) / 180;
  const idealRange = useMemo(() => (v0 * v0 * Math.sin(2 * angleRad)) / g, [v0, angleRad, g]);
  const idealMaxH = useMemo(() => (v0 * v0 * Math.pow(Math.sin(angleRad), 2)) / (2 * g), [v0, angleRad, g]);
  const idealTflight = useMemo(() => (2 * v0 * Math.sin(angleRad)) / g, [v0, angleRad, g]);

  // Pixel par mètre : adapter pour tout rentrer
  const PX_PER_M = useMemo(() => {
    const maxDistM = Math.max(idealRange * 1.15, 10);
    const maxHeightM = Math.max(idealMaxH * 1.35, 5);
    const widthFactor = (dim.w - launchX - 60) / maxDistM;
    const heightFactor = (groundY - 60) / maxHeightM;
    return Math.max(8, Math.min(widthFactor, heightFactor, 60));
  }, [idealRange, idealMaxH, dim.w, groundY]);

  // --- Trajectoire idéale (précalculée) ---
  const idealPath = useMemo(() => {
    const pts: { x: number; y: number }[] = [];
    const steps = 100;
    for (let i = 0; i <= steps; i++) {
      const ti = (i / steps) * idealTflight;
      const x = v0 * Math.cos(angleRad) * ti;
      const y = v0 * Math.sin(angleRad) * ti - 0.5 * g * ti * ti;
      pts.push({ x: launchX + x * PX_PER_M, y: groundY - y * PX_PER_M });
    }
    return pts;
  }, [v0, angleRad, g, idealTflight, PX_PER_M, groundY]);

  // --- Simulation (Verlet avec drag optionnel) ---
  const stateRef = useRef({ pos, vel, t, trace, maxH, landed });
  stateRef.current = { pos, vel, t, trace, maxH, landed };

  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isPlaying) {
      lastTimeRef.current = null;
      return;
    }
    const loop = (time: number) => {
      if (lastTimeRef.current === null) lastTimeRef.current = time;
      const dtRaw = (time - lastTimeRef.current) / 1000;
      lastTimeRef.current = time;
      const dtStep = 0.002;
      const nSteps = Math.min(40, Math.max(1, Math.floor(dtRaw / dtStep)));

      const s = stateRef.current;
      let px = s.pos.x, py = s.pos.y;
      let vx = s.vel.x, vy = s.vel.y;
      let tt = s.t;
      let mh = s.maxH;
      const traceAcc: { x: number; y: number }[] = [...s.trace];
      let stopped = s.landed;

      for (let i = 0; i < nSteps; i++) {
        if (stopped) break;
        // Forces : gravité + éventuel drag
        let ax = 0;
        let ay = -g;
        if (drag) {
          const speed = Math.sqrt(vx * vx + vy * vy);
          const fDrag = dragCoeff * speed;
          if (speed > 0) {
            ax -= (fDrag * vx) / (mass * speed) * speed;
            ay -= (fDrag * vy) / (mass * speed) * speed;
          }
        }
        vx += ax * dtStep;
        vy += ay * dtStep;
        px += vx * dtStep;
        py += vy * dtStep;
        tt += dtStep;
        if (py > mh) mh = py;

        // Impact au sol
        if (py <= 0 && tt > 0.01) {
          py = 0;
          vy = 0;
          vx = 0;
          stopped = true;
          setLanded(true);
          setFlightTime(tt);
          setRange(px);
          break;
        }
      }

      traceAcc.push({ x: px, y: py });
      if (traceAcc.length > 600) traceAcc.splice(0, traceAcc.length - 600);

      setPos({ x: px, y: py });
      setVel({ x: vx, y: vy });
      setT(tt);
      setMaxH(mh);
      setTrace(traceAcc);

      if (!stopped) {
        rafRef.current = requestAnimationFrame(loop);
      }
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, drag, dragCoeff, g, mass]);

  // --- Lancement / Reset ---
  const launch = () => {
    setPos({ x: 0, y: 0 });
    setVel({ x: v0 * Math.cos(angleRad), y: v0 * Math.sin(angleRad) });
    setT(0);
    setTrace([]);
    setMaxH(0);
    setLanded(false);
    setFlightTime(0);
    setRange(0);
    setIsPlaying(true);
    setInteractionCount((c) => c + 1);
  };

  const reset = () => {
    setIsPlaying(false);
    setPos({ x: 0, y: 0 });
    setVel({ x: 0, y: 0 });
    setT(0);
    setTrace([]);
    setMaxH(0);
    setLanded(false);
    setFlightTime(0);
    setRange(0);
  };

  const applyPreset = (p: Preset) => {
    setV0(p.v0);
    setAngleDeg(p.angleDeg);
    setDrag(p.drag);
    reset();
    setInteractionCount((c) => c + 1);
  };

  // --- Drag du vecteur vitesse initiale ---
  const launchScreenX = launchX;
  const launchScreenY = groundY;
  const vectorTipX = launchScreenX + v0 * Math.cos(angleRad) * 4; // 4 px / (m/s) visuellement
  const vectorTipY = launchScreenY - v0 * Math.sin(angleRad) * 4;

  const handleMouseDown = (e: React.MouseEvent) => {
    if (isPlaying) return;
    const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const dx = mx - vectorTipX;
    const dy = my - vectorTipY;
    if (Math.sqrt(dx * dx + dy * dy) < 24) {
      setDraggingVector(true);
      setInteractionCount((c) => c + 1);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!draggingVector) return;
    const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const dx = mx - launchScreenX;
    const dy = launchScreenY - my;
    const newV0 = Math.max(2, Math.min(60, Math.sqrt(dx * dx + dy * dy) / 4));
    const newAngle = Math.max(5, Math.min(89, (Math.atan2(Math.max(0, dy), Math.max(1, dx)) * 180) / Math.PI));
    setV0(newV0);
    setAngleDeg(newAngle);
  };
  const handleMouseUp = () => setDraggingVector(false);

  // --- Stats en temps réel ---
  const currentHeight = pos.y;
  const currentSpeed = Math.sqrt(vel.x * vel.x + vel.y * vel.y);
  const projX = launchX + pos.x * PX_PER_M;
  const projY = groundY - pos.y * PX_PER_M;

  // --- Feedback contextuel ---
  const feedback = useMemo(() => {
    if (interactionCount === 0) {
      return { emoji: '🎯', text: 'Glissez la pointe du vecteur rouge pour régler v₀ et l\'angle, puis cliquez Lancer.' };
    }
    if (landed && Math.abs(angleDeg - 45) < 2 && !drag) {
      return { emoji: '🎉', text: `Parfait ! À 45°, la portée est maximale : ${range.toFixed(2)} m.` };
    }
    if (landed && drag) {
      return { emoji: '💨', text: `Avec frottement, la portée n'est plus maximale à 45°. Essayez un angle plus faible !` };
    }
    if (landed) {
      const diff = idealRange - range;
      if (Math.abs(diff) < 0.1) {
        return { emoji: '✅', text: `Portée : ${range.toFixed(2)} m. Correspond à la formule théorique.` };
      }
      return { emoji: '📏', text: `Portée réelle : ${range.toFixed(2)} m vs théorique : ${idealRange.toFixed(2)} m.` };
    }
    if (isPlaying) {
      return { emoji: '✨', text: `Vol en cours — h actuelle : ${currentHeight.toFixed(1)} m, vitesse : ${currentSpeed.toFixed(1)} m/s.` };
    }
    const msg = drag
      ? `Avec air, la trajectoire n'est plus parabolique.`
      : `Portée théorique : ${idealRange.toFixed(2)} m, hauteur max : ${idealMaxH.toFixed(2)} m.`;
    return { emoji: '🧮', text: msg };
  }, [interactionCount, landed, angleDeg, drag, range, idealRange, idealMaxH, isPlaying, currentHeight, currentSpeed]);

  return (
    <div className="flex h-full bg-[#fefefe] font-sans overflow-hidden select-none text-zinc-900">
      {/* ============ SIDEBAR ============ */}
      <aside className="w-[340px] border-r border-zinc-200 bg-white flex flex-col z-20 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-zinc-100 bg-zinc-50/50">
          <div className="text-[9px] font-mono font-bold uppercase tracking-[0.25em] text-zinc-400 mb-1">
            Mécanique · MEC·02
          </div>
          <h1 className="text-base font-bold tracking-tight italic text-zinc-900">Tir Balistique</h1>
          <p className="text-[10px] text-zinc-500 mt-1 leading-relaxed">
            Trajectoire, portée, hauteur max — et l'effet de l'air.
          </p>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {/* Feedback contextuel */}
          <div className="p-3 rounded-lg border border-blue-100 bg-blue-50/60">
            <div className="flex items-start gap-2">
              <span className="text-base leading-none mt-0.5">{feedback.emoji}</span>
              <p className="text-[11px] leading-relaxed text-blue-900">{feedback.text}</p>
            </div>
          </div>

          {/* Contrôles */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <button
                onClick={() => (isPlaying ? setIsPlaying(false) : launch())}
                disabled={landed && !isPlaying}
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-zinc-900 text-white rounded-lg hover:bg-zinc-800 transition-colors text-[11px] font-bold uppercase tracking-wider disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {isPlaying ? <Pause size={14} /> : <Play size={14} />}
                {isPlaying ? 'Pause' : 'Lancer'}
              </button>
              <button
                onClick={reset}
                className="px-3 py-2 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors text-zinc-600"
                title="Réinitialiser"
              >
                <RotateCcw size={14} />
              </button>
            </div>
            <div className="text-[10px] font-mono text-zinc-400 text-center">
              t = {t.toFixed(2)} s
            </div>
          </div>

          {/* Paramètres */}
          <div className="space-y-4">
            <div className="text-[9px] font-bold uppercase tracking-[0.2em] text-zinc-500">Conditions initiales</div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-[10px] font-medium text-zinc-600">Vitesse v₀</label>
                <span className="text-[11px] font-mono font-bold text-zinc-900">{v0.toFixed(1)} m/s</span>
              </div>
              <input
                type="range"
                min="2"
                max="60"
                step="0.5"
                value={v0}
                onChange={(e) => {
                  setV0(parseFloat(e.target.value));
                  reset();
                }}
                className="w-full accent-zinc-900"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-[10px] font-medium text-zinc-600">Angle θ</label>
                <span className="text-[11px] font-mono font-bold text-zinc-900">{angleDeg.toFixed(0)}°</span>
              </div>
              <input
                type="range"
                min="5"
                max="89"
                step="1"
                value={angleDeg}
                onChange={(e) => {
                  setAngleDeg(parseFloat(e.target.value));
                  reset();
                }}
                className="w-full accent-zinc-900"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-[10px] font-medium text-zinc-600">Masse m</label>
                <span className="text-[11px] font-mono font-bold text-zinc-900">{mass.toFixed(2)} kg</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="10"
                step="0.1"
                value={mass}
                onChange={(e) => setMass(parseFloat(e.target.value))}
                className="w-full accent-zinc-900"
              />
            </div>

            {/* Gravité */}
            <div>
              <div className="text-[10px] font-medium text-zinc-600 mb-1.5">Planète</div>
              <div className="grid grid-cols-2 gap-1.5">
                {(Object.keys(GRAVITIES) as (keyof typeof GRAVITIES)[]).map((k) => (
                  <button
                    key={k}
                    onClick={() => {
                      setGravityKey(k);
                      reset();
                    }}
                    className={`px-2 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-md border transition-all ${
                      gravityKey === k
                        ? 'bg-zinc-900 text-white border-zinc-900'
                        : 'bg-white text-zinc-600 border-zinc-200 hover:bg-zinc-50'
                    }`}
                  >
                    <div>{GRAVITIES[k].name}</div>
                    <div className="text-[8px] font-mono opacity-70 mt-0.5">{GRAVITIES[k].g} m/s²</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Résistance de l'air */}
            <div className="p-3 border border-zinc-200 rounded-lg bg-zinc-50/70 space-y-2">
              <label className="flex items-center justify-between text-[11px] text-zinc-800 font-bold cursor-pointer">
                <span className="flex items-center gap-2">
                  <Wind size={12} /> Résistance de l'air
                </span>
                <input
                  type="checkbox"
                  checked={drag}
                  onChange={(e) => {
                    setDrag(e.target.checked);
                    reset();
                  }}
                  className="accent-zinc-900"
                />
              </label>
              {drag && (
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-[10px] font-medium text-zinc-600">Coefficient k</label>
                    <span className="text-[10px] font-mono font-bold text-zinc-900">{dragCoeff.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min="0.02"
                    max="0.5"
                    step="0.02"
                    value={dragCoeff}
                    onChange={(e) => {
                      setDragCoeff(parseFloat(e.target.value));
                      reset();
                    }}
                    className="w-full accent-zinc-900"
                  />
                  <p className="text-[9px] text-zinc-500 mt-1">Force = -k·v (modèle linéaire simplifié)</p>
                </div>
              )}
            </div>
          </div>

          {/* Affichage */}
          <div className="space-y-2">
            <div className="text-[9px] font-bold uppercase tracking-[0.2em] text-zinc-500">Affichage</div>
            {[
              { key: 'ideal', label: 'Trajectoire idéale', state: showIdeal, set: setShowIdeal },
              { key: 'forces', label: 'Vecteurs vitesse', state: showForces, set: setShowForces },
              { key: 'decomp', label: 'Composantes vₓ et v_y', state: showDecomp, set: setShowDecomp },
            ].map((opt) => (
              <label key={opt.key} className="flex items-center justify-between text-[11px] text-zinc-700 cursor-pointer">
                <span>{opt.label}</span>
                <input
                  type="checkbox"
                  checked={opt.state}
                  onChange={(e) => opt.set(e.target.checked)}
                  className="accent-zinc-900"
                />
              </label>
            ))}
          </div>

          {/* Stats */}
          <div className="space-y-2 p-3 bg-zinc-50 rounded-lg border border-zinc-200">
            <div className="text-[9px] font-bold uppercase tracking-[0.2em] text-zinc-500 mb-1">Mesures théoriques</div>
            <Stat label="Portée R" value={`${idealRange.toFixed(2)} m`} />
            <Stat label="Hauteur max h_max" value={`${idealMaxH.toFixed(2)} m`} />
            <Stat label="Durée de vol t_f" value={`${idealTflight.toFixed(2)} s`} />
            <div className="h-px bg-zinc-200 my-1"></div>
            <div className="text-[9px] font-bold uppercase tracking-[0.2em] text-zinc-500 mb-1">Temps réel</div>
            <Stat label="x(t)" value={`${pos.x.toFixed(2)} m`} />
            <Stat label="y(t)" value={`${pos.y.toFixed(2)} m`} />
            <Stat label="vₓ" value={`${vel.x.toFixed(2)} m/s`} />
            <Stat label="v_y" value={`${vel.y.toFixed(2)} m/s`} />
            <Stat label="|v|" value={`${currentSpeed.toFixed(2)} m/s`} />
            {landed && (
              <>
                <div className="h-px bg-zinc-200 my-1"></div>
                <Stat label="Portée obtenue" value={`${range.toFixed(2)} m`} highlight />
                <Stat label="Temps de vol" value={`${flightTime.toFixed(2)} s`} />
                <Stat label="Hauteur atteinte" value={`${maxH.toFixed(2)} m`} />
              </>
            )}
          </div>

          {/* Formules */}
          <FormulaBox title="Portée (sans air)" variant="subtle">
            R = v₀²·sin(2θ) / g
            <div className="mt-2 text-[10px] text-zinc-600 font-normal">
              v₀ = {v0.toFixed(1)} m/s, θ = {angleDeg.toFixed(0)}°, g = {g.toFixed(2)} m/s²<br />
              <span className="font-mono">R = {idealRange.toFixed(3)} m</span>
            </div>
          </FormulaBox>

          <FormulaBox title="Hauteur max" variant="subtle">
            h_max = v₀²·sin²(θ) / (2g)
          </FormulaBox>

          <FormulaBox title="Angle optimal" variant="highlight">
            θ = 45° → portée maximale
            <div className="mt-2 text-[10px] text-amber-900 font-normal">
              Deux angles complémentaires (θ et 90°-θ) donnent la même portée !
            </div>
          </FormulaBox>

          {/* Théorie */}
          <CollapsibleSection title="Principe du mouvement" icon={BookOpen}>
            <p className="mb-2">
              Sans air, un projectile subit uniquement la <strong>gravité</strong>.
              La trajectoire est une <strong>parabole</strong>.
            </p>
            <p className="mb-2">
              Décomposition en deux mouvements indépendants :
            </p>
            <ul className="list-disc list-inside space-y-1">
              <li><strong>Horizontal</strong> : uniforme, v_x = v₀·cos(θ)</li>
              <li><strong>Vertical</strong> : uniformément accéléré, v_y(t) = v₀·sin(θ) - g·t</li>
            </ul>
          </CollapsibleSection>

          <CollapsibleSection title="Pourquoi 45° ?" icon={Lightbulb}>
            <p className="mb-2">
              La portée s'écrit R = (v₀²/g)·sin(2θ).
              Comme sin atteint son maximum en 90°, on a <strong>2θ = 90°</strong>, donc <strong>θ = 45°</strong>.
            </p>
            <p className="text-[11px] text-zinc-500 italic">
              Cette règle ne tient plus avec la résistance de l'air : l'angle optimal devient plus faible (30-40° en pratique).
            </p>
          </CollapsibleSection>

          <CollapsibleSection title="Effet de l'air" icon={Wind}>
            <p className="mb-2">
              L'air exerce une force de frottement opposée à la vitesse.
              La trajectoire devient <strong>asymétrique</strong> (descente plus raide que la montée).
            </p>
            <p className="text-[11px] text-zinc-500">
              Ici on modélise F = -k·v (frottement linéaire). Dans la réalité, F ∝ v² (frottement quadratique).
            </p>
          </CollapsibleSection>

          {/* Scénarios */}
          <div className="space-y-2">
            <div className="text-[9px] font-bold uppercase tracking-[0.2em] text-zinc-500 mb-2">
              Scénarios
            </div>
            {PRESETS.map((p) => (
              <GuidedExample
                key={p.key}
                title={p.title}
                description={p.description}
                icon={p.drag ? Wind : Target}
                onActivate={() => applyPreset(p)}
              />
            ))}
          </div>
        </div>
      </aside>

      {/* ============ CANVAS ============ */}
      <main
        ref={canvasRef}
        className="flex-1 relative overflow-hidden"
        style={{ cursor: draggingVector ? 'grabbing' : 'default' }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <ProjectileCanvas
          dim={dim}
          launchX={launchX}
          groundY={groundY}
          PX_PER_M={PX_PER_M}
          v0={v0}
          angleRad={angleRad}
          angleDeg={angleDeg}
          idealPath={idealPath}
          trace={trace}
          projX={projX}
          projY={projY}
          pos={pos}
          vel={vel}
          mass={mass}
          g={g}
          drag={drag}
          dragCoeff={dragCoeff}
          isPlaying={isPlaying}
          landed={landed}
          showIdeal={showIdeal}
          showForces={showForces}
          showDecomp={showDecomp}
          draggingVector={draggingVector}
          vectorTipX={vectorTipX}
          vectorTipY={vectorTipY}
          idealRange={idealRange}
          idealMaxH={idealMaxH}
        />

        {/* HUD */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-3 bg-white/90 backdrop-blur-md border border-zinc-200 rounded-full px-4 py-2 shadow-sm">
          <div className="flex items-center gap-1.5">
            <div className={`w-1.5 h-1.5 rounded-full ${isPlaying ? 'bg-emerald-500 animate-pulse' : landed ? 'bg-amber-400' : 'bg-zinc-300'}`}></div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-600">
              {isPlaying ? 'En vol' : landed ? 'Atterri' : 'Prêt'}
            </span>
          </div>
          <div className="h-3 w-px bg-zinc-200"></div>
          <span className="text-[10px] font-mono text-zinc-500">
            v₀ = {v0.toFixed(1)} m/s
          </span>
          <div className="h-3 w-px bg-zinc-200"></div>
          <span className="text-[10px] font-mono text-zinc-500">
            θ = {angleDeg.toFixed(0)}°
          </span>
        </div>

        {/* Légende */}
        <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-md border border-zinc-200 rounded-lg px-3 py-2 shadow-sm space-y-1">
          <LegendRow color="#dc2626" text="Vecteur vitesse v(t)" />
          {showIdeal && <LegendRow color="#a855f7" text="Trajectoire idéale (sans air)" dashed />}
          <LegendRow color="#059669" text="Trajectoire réelle" />
          {showDecomp && (
            <>
              <LegendRow color="#2563eb" text="vₓ (composante horizontale)" />
              <LegendRow color="#d97706" text="v_y (composante verticale)" />
            </>
          )}
        </div>
      </main>
    </div>
  );
}

function Stat({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex justify-between items-baseline">
      <span className="text-[10px] text-zinc-500">{label}</span>
      <span className={`font-mono text-[11px] font-bold ${highlight ? 'text-amber-600' : 'text-zinc-900'}`}>
        {value}
      </span>
    </div>
  );
}

function LegendRow({ color, text, dashed = false }: { color: string; text: string; dashed?: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <svg width="18" height="4">
        <line x1="0" y1="2" x2="18" y2="2" stroke={color} strokeWidth="2" strokeDasharray={dashed ? '3 2' : undefined} />
      </svg>
      <span className="text-[10px] text-zinc-600">{text}</span>
    </div>
  );
}

// ===================== CANVAS =====================

interface ProjectileCanvasProps {
  dim: { w: number; h: number };
  launchX: number;
  groundY: number;
  PX_PER_M: number;
  v0: number;
  angleRad: number;
  angleDeg: number;
  idealPath: { x: number; y: number }[];
  trace: { x: number; y: number }[];
  projX: number;
  projY: number;
  pos: { x: number; y: number };
  vel: { x: number; y: number };
  mass: number;
  g: number;
  drag: boolean;
  dragCoeff: number;
  isPlaying: boolean;
  landed: boolean;
  showIdeal: boolean;
  showForces: boolean;
  showDecomp: boolean;
  draggingVector: boolean;
  vectorTipX: number;
  vectorTipY: number;
  idealRange: number;
  idealMaxH: number;
}

function ProjectileCanvas(p: ProjectileCanvasProps) {
  const {
    dim, launchX, groundY, PX_PER_M, v0, angleRad, angleDeg, idealPath, trace,
    projX, projY, pos, vel, mass, g, drag, dragCoeff, isPlaying, landed,
    showIdeal, showForces, showDecomp, draggingVector, vectorTipX, vectorTipY,
    idealRange, idealMaxH,
  } = p;

  const speed = Math.sqrt(vel.x * vel.x + vel.y * vel.y);
  const speedFactor = Math.min(1, speed / (v0 || 1));
  const projRadius = 7 + Math.cbrt(Math.max(0.1, mass)) * 3;

  // Tracés en pixels
  const idealPolyline = idealPath.map((pt) => `${pt.x},${pt.y}`).join(' ');
  const tracePolyline = trace.map((pt) => `${launchX + pt.x * PX_PER_M},${groundY - pt.y * PX_PER_M}`).join(' ');

  return (
    <svg width="100%" height="100%" className="absolute inset-0 pointer-events-none">
      <defs>
        {/* Ciel gradient */}
        <linearGradient id="sky-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#cfe6f9" />
          <stop offset="60%" stopColor="#e9f1f8" />
          <stop offset="100%" stopColor="#f5f9fc" />
        </linearGradient>

        {/* Sol */}
        <linearGradient id="ground-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8b9a6b" />
          <stop offset="50%" stopColor="#6b7a4d" />
          <stop offset="100%" stopColor="#4a5a38" />
        </linearGradient>

        {/* Projectile métallique */}
        <radialGradient id="proj-metal" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#e5a57a" />
          <stop offset="40%" stopColor="#a16040" />
          <stop offset="100%" stopColor="#3a1e14" />
        </radialGradient>

        {/* Canon */}
        <linearGradient id="cannon-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4a5366" />
          <stop offset="50%" stopColor="#2f3542" />
          <stop offset="100%" stopColor="#1a1f2a" />
        </linearGradient>

        <filter id="proj-shadow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="2.5" />
          <feOffset dx="1" dy="3" />
          <feComponentTransfer><feFuncA type="linear" slope="0.35" /></feComponentTransfer>
          <feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>

        <filter id="motion-blur-h">
          <feGaussianBlur stdDeviation={`${speedFactor * 1.5} 0`} />
        </filter>

        {/* Markers */}
        <marker id="arr-red" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <polygon points="0 0, 8 4, 0 8" fill="#dc2626" />
        </marker>
        <marker id="arr-blue" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <polygon points="0 0, 8 4, 0 8" fill="#2563eb" />
        </marker>
        <marker id="arr-orange" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <polygon points="0 0, 8 4, 0 8" fill="#d97706" />
        </marker>
        <marker id="arr-green" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <polygon points="0 0, 8 4, 0 8" fill="#059669" />
        </marker>

        {/* Grille subtile */}
        <pattern id="grid-proj" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#c8d0dc" strokeWidth="0.5" opacity="0.35" />
        </pattern>
      </defs>

      {/* Ciel */}
      <rect width="100%" height="100%" fill="url(#sky-grad)" />
      <rect width="100%" height={groundY} fill="url(#grid-proj)" opacity="0.6" />

      {/* Sol herbe */}
      <rect x="0" y={groundY} width="100%" height={dim.h - groundY} fill="url(#ground-grad)" />
      {/* Ligne sol */}
      <line x1="0" y1={groundY} x2="100%" y2={groundY} stroke="#3f5024" strokeWidth="2" />
      {/* Brins d'herbe décoratifs */}
      {Array.from({ length: 60 }).map((_, i) => {
        const gx = (i * dim.w) / 60 + 10;
        const h = 3 + (i % 5);
        return (
          <line
            key={`blade-${i}`}
            x1={gx}
            y1={groundY}
            x2={gx + (i % 2 ? 1 : -1)}
            y2={groundY - h}
            stroke="#3f5024"
            strokeWidth="1"
            opacity="0.6"
          />
        );
      })}

      {/* Repères distance sur le sol (tous les 5m) */}
      {Array.from({ length: Math.ceil(idealRange / 5) + 2 }).map((_, i) => {
        const xm = i * 5;
        const xp = launchX + xm * PX_PER_M;
        if (xp > dim.w - 10) return null;
        return (
          <g key={`dist-${i}`}>
            <line x1={xp} y1={groundY} x2={xp} y2={groundY + 6} stroke="#3f5024" strokeWidth="1" />
            {i > 0 && (
              <text x={xp} y={groundY + 20} textAnchor="middle" className="text-[9px] font-mono" fill="#3f5024">
                {xm}m
              </text>
            )}
          </g>
        );
      })}

      {/* Repères hauteur sur l'axe vertical */}
      {Array.from({ length: Math.ceil(idealMaxH / 5) + 2 }).map((_, i) => {
        const ym = i * 5;
        const yp = groundY - ym * PX_PER_M;
        if (yp < 40) return null;
        return (
          <g key={`hgt-${i}`} opacity="0.5">
            <line x1={launchX - 15} y1={yp} x2={launchX - 8} y2={yp} stroke="#64748b" strokeWidth="1" />
            {i > 0 && (
              <text x={launchX - 20} y={yp + 3} textAnchor="end" className="text-[9px] font-mono" fill="#64748b">
                {ym}m
              </text>
            )}
          </g>
        );
      })}

      {/* Trajectoire idéale (parabole théorique) */}
      {showIdeal && (
        <polyline
          points={idealPolyline}
          fill="none"
          stroke="#a855f7"
          strokeWidth="2"
          strokeDasharray="5 4"
          opacity="0.55"
        />
      )}

      {/* Trajectoire réelle (live) */}
      {trace.length > 2 && (
        <polyline
          points={tracePolyline}
          fill="none"
          stroke="#059669"
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity="0.9"
        />
      )}

      {/* Marqueur portée (ligne verticale à l'atterrissage) */}
      {(landed || (!isPlaying && pos.x === 0)) && (
        <g opacity="0.7">
          <line
            x1={launchX + idealRange * PX_PER_M}
            y1={groundY - 12}
            x2={launchX + idealRange * PX_PER_M}
            y2={groundY + 12}
            stroke="#a855f7"
            strokeWidth="1.5"
          />
          <text
            x={launchX + idealRange * PX_PER_M}
            y={groundY - 16}
            textAnchor="middle"
            className="text-[10px] font-mono font-bold"
            fill="#7e22ce"
          >
            R = {idealRange.toFixed(1)}m
          </text>
        </g>
      )}

      {/* Marqueur hauteur max */}
      {showIdeal && idealMaxH > 1 && (
        <g opacity="0.45">
          <line
            x1={launchX + (idealRange / 2) * PX_PER_M - 20}
            y1={groundY - idealMaxH * PX_PER_M}
            x2={launchX + (idealRange / 2) * PX_PER_M + 20}
            y2={groundY - idealMaxH * PX_PER_M}
            stroke="#a855f7"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          <text
            x={launchX + (idealRange / 2) * PX_PER_M}
            y={groundY - idealMaxH * PX_PER_M - 6}
            textAnchor="middle"
            className="text-[9px] font-mono"
            fill="#7e22ce"
          >
            h_max = {idealMaxH.toFixed(1)}m
          </text>
        </g>
      )}

      {/* Canon (base) */}
      <g>
        {/* Plateforme */}
        <rect x={launchX - 28} y={groundY - 10} width="56" height="14" fill="#2f3542" rx="2" />
        <rect x={launchX - 22} y={groundY - 14} width="44" height="6" fill="#4a5366" rx="1" />
        {/* Axe central */}
        <circle cx={launchX} cy={groundY - 14} r="3" fill="#c4a572" />
        {/* Tube du canon (orienté selon l'angle) */}
        <g transform={`translate(${launchX}, ${groundY - 14}) rotate(${-angleDeg})`}>
          <rect x="0" y="-6" width="55" height="12" fill="url(#cannon-grad)" rx="2" />
          <rect x="50" y="-8" width="6" height="16" fill="#1a1f2a" rx="1" />
        </g>
      </g>

      {/* Vecteur vitesse initiale (drag handle) — visible seulement avant lancement */}
      {!isPlaying && !landed && (
        <g className="pointer-events-auto">
          <line
            x1={launchX}
            y1={groundY}
            x2={vectorTipX}
            y2={vectorTipY}
            stroke="#dc2626"
            strokeWidth="3"
            markerEnd="url(#arr-red)"
            opacity="0.9"
          />
          {/* Décomposition vₓ, v_y */}
          {showDecomp && (
            <g opacity="0.55">
              <line
                x1={launchX}
                y1={groundY}
                x2={vectorTipX}
                y2={groundY}
                stroke="#2563eb"
                strokeWidth="2"
                strokeDasharray="4 3"
                markerEnd="url(#arr-blue)"
              />
              <line
                x1={vectorTipX}
                y1={groundY}
                x2={vectorTipX}
                y2={vectorTipY}
                stroke="#d97706"
                strokeWidth="2"
                strokeDasharray="4 3"
                markerEnd="url(#arr-orange)"
              />
              <text
                x={(launchX + vectorTipX) / 2}
                y={groundY + 15}
                textAnchor="middle"
                className="text-[10px] font-mono font-bold"
                fill="#2563eb"
              >
                vₓ = {(v0 * Math.cos(angleRad)).toFixed(1)}
              </text>
              <text
                x={vectorTipX + 8}
                y={(groundY + vectorTipY) / 2}
                className="text-[10px] font-mono font-bold"
                fill="#d97706"
              >
                v_y = {(v0 * Math.sin(angleRad)).toFixed(1)}
              </text>
            </g>
          )}
          {/* Cercle poignée */}
          <circle
            cx={vectorTipX}
            cy={vectorTipY}
            r="9"
            fill="white"
            stroke="#dc2626"
            strokeWidth="2"
            style={{ cursor: 'grab' }}
          />
          <circle cx={vectorTipX} cy={vectorTipY} r="4" fill="#dc2626" />
          <text
            x={vectorTipX + 14}
            y={vectorTipY - 6}
            className="text-[11px] font-mono font-bold"
            fill="#dc2626"
          >
            v₀ = {v0.toFixed(1)} m/s
          </text>
          {/* Arc d'angle */}
          {angleDeg > 2 && (
            <>
              <path
                d={`M ${launchX + 40} ${groundY} A 40 40 0 0 0 ${launchX + Math.cos(angleRad) * 40} ${groundY - Math.sin(angleRad) * 40}`}
                stroke="#ea580c"
                strokeWidth="1.5"
                fill="none"
              />
              <text
                x={launchX + Math.cos(angleRad / 2) * 55}
                y={groundY - Math.sin(angleRad / 2) * 55}
                textAnchor="middle"
                className="text-[11px] font-mono font-bold"
                fill="#ea580c"
              >
                θ = {angleDeg.toFixed(0)}°
              </text>
            </>
          )}
        </g>
      )}

      {/* Vecteurs forces pendant le vol */}
      {isPlaying && showForces && pos.y > 0.1 && (
        <g>
          {/* Poids mg */}
          <line
            x1={projX}
            y1={projY}
            x2={projX}
            y2={projY + Math.min(60, mass * g * 2.5)}
            stroke="#dc2626"
            strokeWidth="2"
            markerEnd="url(#arr-red)"
            opacity="0.9"
          />
          <text
            x={projX + 8}
            y={projY + Math.min(45, mass * g * 2)}
            className="text-[10px] font-mono font-bold"
            fill="#dc2626"
          >
            mg
          </text>

          {/* Vitesse actuelle */}
          <line
            x1={projX}
            y1={projY}
            x2={projX + vel.x * 5}
            y2={projY - vel.y * 5}
            stroke="#059669"
            strokeWidth="2.5"
            markerEnd="url(#arr-green)"
          />

          {/* Drag (si actif) */}
          {drag && speed > 0.2 && (
            <line
              x1={projX}
              y1={projY}
              x2={projX - vel.x * dragCoeff * 20}
              y2={projY + vel.y * dragCoeff * 20}
              stroke="#3b82f6"
              strokeWidth="2"
              markerEnd="url(#arr-blue)"
              opacity="0.8"
            />
          )}
        </g>
      )}

      {/* Particules de traînée */}
      {isPlaying && speedFactor > 0.15 && Array.from({ length: 4 }).map((_, i) => {
        const back = (i + 1) * 2;
        const idx = Math.max(0, trace.length - 1 - back);
        if (!trace[idx]) return null;
        const tx = launchX + trace[idx].x * PX_PER_M;
        const ty = groundY - trace[idx].y * PX_PER_M;
        return (
          <circle
            key={`sp-${i}`}
            cx={tx}
            cy={ty}
            r={projRadius * (1 - (i + 1) * 0.2)}
            fill="#a16040"
            opacity={0.18 - i * 0.035}
          />
        );
      })}

      {/* Projectile */}
      <g filter="url(#proj-shadow)">
        <circle
          cx={projX}
          cy={projY}
          r={projRadius}
          fill="url(#proj-metal)"
        />
        <circle
          cx={projX - projRadius * 0.3}
          cy={projY - projRadius * 0.35}
          r={projRadius * 0.4}
          fill="rgba(255,255,255,0.45)"
        />
      </g>

      {/* Position actuelle (labels x, y) en vol */}
      {isPlaying && (
        <text
          x={projX + projRadius + 8}
          y={projY - projRadius - 4}
          className="text-[9px] font-mono font-bold"
          fill="#18181b"
        >
          ({pos.x.toFixed(1)}, {pos.y.toFixed(1)})m
        </text>
      )}

      {/* Cratère d'impact */}
      {landed && (
        <g>
          <ellipse
            cx={projX}
            cy={groundY + 2}
            rx={projRadius * 1.8}
            ry={projRadius * 0.5}
            fill="#3f2f1a"
            opacity="0.6"
          />
          <text
            x={projX}
            y={groundY + 32}
            textAnchor="middle"
            className="text-[10px] font-mono font-bold"
            fill="#3f2f1a"
          >
            💥 impact
          </text>
        </g>
      )}
    </svg>
  );
}
