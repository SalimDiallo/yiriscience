'use client';

import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import FormulaBox from '@/components/pedagogy/FormulaBox';
import GuidedExample from '@/components/pedagogy/GuidedExample';
import { BookOpen, Lightbulb, Moon, Pause, Play, RotateCcw, Sparkles } from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

type Gravity = { name: string; g: number; color: string };

const GRAVITIES: Record<string, Gravity> = {
  earth: { name: 'Terre', g: 9.81, color: '#2563eb' },
  moon: { name: 'Lune', g: 1.62, color: '#a3a3a3' },
  mars: { name: 'Mars', g: 3.71, color: '#dc2626' },
  jupiter: { name: 'Jupiter', g: 24.79, color: '#d97706' },
};

type Preset = {
  key: string;
  title: string;
  description: string;
  L: number;
  theta0: number; // radians
  gravity: keyof typeof GRAVITIES;
};

const PRESETS: Preset[] = [
  {
    key: 'small',
    title: 'Petite oscillation',
    description: '10° — l\'approximation linéaire est quasi parfaite',
    L: 1.0,
    theta0: (10 * Math.PI) / 180,
    gravity: 'earth',
  },
  {
    key: 'large',
    title: 'Grand angle',
    description: '75° — l\'approximation devient fausse, voyez l\'écart !',
    L: 1.0,
    theta0: (75 * Math.PI) / 180,
    gravity: 'earth',
  },
  {
    key: 'lunar',
    title: 'Pendule lunaire',
    description: 'g = 1,62 m/s² — les oscillations sont 2,5× plus lentes',
    L: 1.0,
    theta0: (30 * Math.PI) / 180,
    gravity: 'moon',
  },
  {
    key: 'long',
    title: 'Pendule long',
    description: 'L = 2,5 m — période longue (~3,17 s)',
    L: 2.5,
    theta0: (25 * Math.PI) / 180,
    gravity: 'earth',
  },
];

export default function PendulumPage() {
  // --- Paramètres physiques ---
  const [L, setL] = useState(1.0); // longueur en mètres
  const [mass, setMass] = useState(1.0); // masse en kg
  const [gravityKey, setGravityKey] = useState<keyof typeof GRAVITIES>('earth');
  const g = GRAVITIES[gravityKey].g;
  const [damping, setDamping] = useState(0.1); // coefficient d'amortissement b (1/s) — frottements

  // --- État dynamique ---
  const [theta, setTheta] = useState((30 * Math.PI) / 180); // angle actuel
  const [omega, setOmega] = useState(0); // vitesse angulaire
  const [theta0, setTheta0] = useState((30 * Math.PI) / 180); // angle initial (amplitude)
  const [thetaLinear, setThetaLinear] = useState((30 * Math.PI) / 180); // angle pour comparaison linéaire
  const [omegaLinear, setOmegaLinear] = useState(0);
  const [tElapsed, setTElapsed] = useState(0);

  // --- Options d'affichage ---
  const [isPlaying, setIsPlaying] = useState(false);
  const [showForces, setShowForces] = useState(true);
  const [showLinear, setShowLinear] = useState(true);
  const [showTrace, setShowTrace] = useState(true);
  const [showEnergies, setShowEnergies] = useState(true);
  const [interactionCount, setInteractionCount] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [traceExact, setTraceExact] = useState<{ x: number; y: number }[]>([]);

  // --- Dimensions du canvas SVG ---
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

  // --- Simulation RK4 (avec amortissement visqueux : θ̈ + b·θ̇ + (g/L)·sinθ = 0) ---
  const rk4Step = useCallback(
    (theta: number, omega: number, dt: number, linear: boolean) => {
      const accel = (th: number, om: number) =>
        (linear ? -(g / L) * th : -(g / L) * Math.sin(th)) - damping * om;
      const k1x = omega;
      const k1v = accel(theta, omega);
      const k2x = omega + 0.5 * dt * k1v;
      const k2v = accel(theta + 0.5 * dt * k1x, omega + 0.5 * dt * k1v);
      const k3x = omega + 0.5 * dt * k2v;
      const k3v = accel(theta + 0.5 * dt * k2x, omega + 0.5 * dt * k2v);
      const k4x = omega + dt * k3v;
      const k4v = accel(theta + dt * k3x, omega + dt * k3v);
      return {
        theta: theta + (dt / 6) * (k1x + 2 * k2x + 2 * k3x + k4x),
        omega: omega + (dt / 6) * (k1v + 2 * k2v + 2 * k3v + k4v),
      };
    },
    [g, L, damping],
  );

  // --- Boucle d'animation ---
  const lastTimeRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const stateRef = useRef({ theta, omega, thetaLinear, omegaLinear });
  stateRef.current = { theta, omega, thetaLinear, omegaLinear };

  useEffect(() => {
    if (!isPlaying) {
      lastTimeRef.current = null;
      return;
    }
    const loop = (t: number) => {
      if (lastTimeRef.current === null) lastTimeRef.current = t;
      const dtRaw = (t - lastTimeRef.current) / 1000;
      lastTimeRef.current = t;
      const dtStep = 0.001;
      const nSteps = Math.min(30, Math.max(1, Math.floor(dtRaw / dtStep)));
      let { theta: th, omega: om, thetaLinear: thL, omegaLinear: omL } = stateRef.current;
      for (let i = 0; i < nSteps; i++) {
        const exact = rk4Step(th, om, dtStep, false);
        const lin = rk4Step(thL, omL, dtStep, true);
        th = exact.theta;
        om = exact.omega;
        thL = lin.theta;
        omL = lin.omega;
      }
      setTheta(th);
      setOmega(om);
      setThetaLinear(thL);
      setOmegaLinear(omL);
      setTElapsed((v) => v + nSteps * dtStep);

      // Arrêt naturel : si l'amortissement est actif et que le pendule a quasiment cessé d'osciller
      if (damping > 0 && Math.abs(th) < 0.003 && Math.abs(om) < 0.01 && Math.abs(thL) < 0.003 && Math.abs(omL) < 0.01) {
        setTheta(0);
        setOmega(0);
        setThetaLinear(0);
        setOmegaLinear(0);
        setIsPlaying(false);
        return;
      }

      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, rk4Step]);

  // --- Reset quand paramètres changent ---
  const resetSim = useCallback(
    (newTheta0?: number) => {
      const th = newTheta0 ?? theta0;
      setTheta(th);
      setOmega(0);
      setThetaLinear(th);
      setOmegaLinear(0);
      setTElapsed(0);
      setTraceExact([]);
    },
    [theta0],
  );

  // --- Calculs dérivés ---
  const periodLinear = useMemo(() => 2 * Math.PI * Math.sqrt(L / g), [L, g]);
  // Correction ordre 2 (série de puissances de sin(θ₀/2))
  const periodExact = useMemo(() => {
    const k = Math.sin(theta0 / 2);
    // T ≈ T₀ · (1 + k²/4 + 9k⁴/64 + ...) — on garde l'ordre 2
    return periodLinear * (1 + (k * k) / 4 + (9 * k * k * k * k) / 64);
  }, [theta0, periodLinear]);

  // Énergies (bob exact)
  const h = useMemo(() => L * (1 - Math.cos(theta)), [L, theta]);
  const Ep = useMemo(() => mass * g * h, [mass, g, h]);
  const v = useMemo(() => Math.abs(omega) * L, [omega, L]);
  const Ec = useMemo(() => 0.5 * mass * v * v, [mass, v]);
  const Etot = Ec + Ep;
  const Emax = useMemo(() => mass * g * L * (1 - Math.cos(theta0)), [mass, g, L, theta0]);
  const deviation = useMemo(() => Math.abs(theta - thetaLinear) * (180 / Math.PI), [theta, thetaLinear]);

  // --- Positions écran (SVG) ---
  // Échelle adaptative : le pendule doit tenir à l'écran quelle que soit sa longueur
  const PX_PER_M = useMemo(() => {
    const available = dim.h - 200; // marge haut (pivot) + bas
    if (available <= 0) return 160;
    return Math.max(80, Math.min(220, available / Math.max(1.2, L)));
  }, [dim.h, L]);
  const pivotX = dim.w / 2;
  const pivotY = Math.max(100, dim.h * 0.18);

  const bobX = pivotX + Math.sin(theta) * L * PX_PER_M;
  const bobY = pivotY + Math.cos(theta) * L * PX_PER_M;
  const bobLinearX = pivotX + Math.sin(thetaLinear) * L * PX_PER_M;
  const bobLinearY = pivotY + Math.cos(thetaLinear) * L * PX_PER_M;

  // Trace : alimentée par le loop d'animation via un effet dédié (piloté par theta)
  useEffect(() => {
    if (!isPlaying || !showTrace) return;
    setTraceExact((prev) => {
      const next = [...prev, { x: bobX, y: bobY }];
      return next.length > 400 ? next.slice(-400) : next;
    });
  }, [theta, isPlaying, showTrace, bobX, bobY]);

  // --- Handlers de drag SVG ---
  const handleCanvasMouseDown = (e: React.MouseEvent) => {
    const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const dx = mx - bobX;
    const dy = my - bobY;
    if (Math.sqrt(dx * dx + dy * dy) < 32) {
      setDragging(true);
      setIsPlaying(false);
      setInteractionCount((c) => c + 1);
    }
  };

  const handleCanvasMouseMove = (e: React.MouseEvent) => {
    if (!dragging) return;
    const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
    const mx = e.clientX - rect.left - pivotX;
    const my = e.clientY - rect.top - pivotY;
    const newTheta = Math.atan2(mx, my);
    const clamped = Math.max(-Math.PI * 0.9, Math.min(Math.PI * 0.9, newTheta));
    setTheta(clamped);
    setThetaLinear(clamped);
    setTheta0(clamped);
    setOmega(0);
    setOmegaLinear(0);
    setTElapsed(0);
    setTraceExact([]);
  };

  const handleCanvasMouseUp = () => setDragging(false);

  // --- Presets ---
  const applyPreset = (p: Preset) => {
    setL(p.L);
    setGravityKey(p.gravity);
    setTheta0(p.theta0);
    setTheta(p.theta0);
    setThetaLinear(p.theta0);
    setOmega(0);
    setOmegaLinear(0);
    setTElapsed(0);
    setTraceExact([]);
    setIsPlaying(false);
    setInteractionCount((c) => c + 1);
  };

  // --- Feedback contextuel ---
  const feedback = useMemo(() => {
    if (interactionCount === 0) {
      return { emoji: '👋', text: 'Faites glisser le bob pour définir l\'angle initial, puis lancez la simulation.' };
    }
    if (!isPlaying && tElapsed === 0) {
      return { emoji: '▶️', text: 'Appuyez sur Lancer pour démarrer l\'oscillation.' };
    }
    const angleDeg = Math.abs(theta0) * (180 / Math.PI);
    if (angleDeg < 15) {
      return {
        emoji: '✨',
        text: `À ${angleDeg.toFixed(0)}°, l'approximation linéaire est excellente (écart < 1%).`,
      };
    }
    if (angleDeg < 45) {
      return {
        emoji: '🔍',
        text: `À ${angleDeg.toFixed(0)}°, l'écart avec la solution exacte devient visible (~${deviation.toFixed(1)}°).`,
      };
    }
    return {
      emoji: '⚠️',
      text: `À ${angleDeg.toFixed(0)}°, l'approximation petits angles est fausse. Période corrigée : +${(((periodExact / periodLinear) - 1) * 100).toFixed(1)}%.`,
    };
  }, [interactionCount, isPlaying, tElapsed, theta0, deviation, periodExact, periodLinear]);

  const theta0Deg = (theta0 * 180) / Math.PI;

  return (
    <div className="flex h-full bg-[#fefefe] font-sans overflow-hidden select-none text-zinc-900">
      {/* ============ SIDEBAR ============ */}
      <aside className="w-[340px] border-r border-zinc-200 bg-white flex flex-col z-20 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-zinc-100 bg-zinc-50/50">
          <div className="text-[9px] font-mono font-bold uppercase tracking-[0.25em] text-zinc-400 mb-1">
            Mécanique · MEC·01
          </div>
          <h1 className="text-base font-bold tracking-tight italic text-zinc-900">Pendule Simple</h1>
          <p className="text-[10px] text-zinc-500 mt-1 leading-relaxed">
            Oscillations, énergie et approximation petits angles.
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
                onClick={() => {
                  setIsPlaying((p) => !p);
                  setInteractionCount((c) => c + 1);
                }}
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-zinc-900 text-white rounded-lg hover:bg-zinc-800 transition-colors text-[11px] font-bold uppercase tracking-wider"
              >
                {isPlaying ? <Pause size={14} /> : <Play size={14} />}
                {isPlaying ? 'Pause' : 'Lancer'}
              </button>
              <button
                onClick={() => resetSim()}
                className="px-3 py-2 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors text-zinc-600"
                title="Réinitialiser"
              >
                <RotateCcw size={14} />
              </button>
            </div>
            <div className="text-[10px] font-mono text-zinc-400 text-center">
              t = {tElapsed.toFixed(2)} s
            </div>
          </div>

          {/* Paramètres */}
          <div className="space-y-4">
            <div className="text-[9px] font-bold uppercase tracking-[0.2em] text-zinc-500">Paramètres</div>

            {/* Longueur */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-[10px] font-medium text-zinc-600">Longueur L</label>
                <span className="text-[11px] font-mono font-bold text-zinc-900">{L.toFixed(2)} m</span>
              </div>
              <input
                type="range"
                min="0.3"
                max="3"
                step="0.05"
                value={L}
                onChange={(e) => {
                  setL(parseFloat(e.target.value));
                }}
                className="w-full accent-zinc-900"
              />
            </div>

            {/* Masse */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-[10px] font-medium text-zinc-600">Masse m</label>
                <span className="text-[11px] font-mono font-bold text-zinc-900">{mass.toFixed(2)} kg</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="5"
                step="0.1"
                value={mass}
                onChange={(e) => setMass(parseFloat(e.target.value))}
                className="w-full accent-zinc-900"
              />
            </div>

            {/* Angle initial */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-[10px] font-medium text-zinc-600">Angle initial θ₀</label>
                <span className="text-[11px] font-mono font-bold text-zinc-900">{theta0Deg.toFixed(0)}°</span>
              </div>
              <input
                type="range"
                min="-150"
                max="150"
                step="1"
                value={theta0Deg}
                onChange={(e) => {
                  const rad = (parseFloat(e.target.value) * Math.PI) / 180;
                  setTheta0(rad);
                  setTheta(rad);
                  setThetaLinear(rad);
                  setOmega(0);
                  setOmegaLinear(0);
                  setTElapsed(0);
                  setIsPlaying(false);
                }}
                className="w-full accent-zinc-900"
              />
            </div>

            {/* Frottements */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-[10px] font-medium text-zinc-600">Frottements b</label>
                <span className="text-[11px] font-mono font-bold text-zinc-900">{damping.toFixed(2)} s⁻¹</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={damping}
                onChange={(e) => setDamping(parseFloat(e.target.value))}
                className="w-full accent-zinc-900"
              />
              <div className="text-[9px] text-zinc-400 mt-1">
                {damping === 0 ? 'Sans frottement (oscille indéfiniment)' : damping < 0.2 ? 'Léger amortissement' : damping < 0.5 ? 'Amortissement marqué' : 'Amortissement fort'}
              </div>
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
          </div>

          {/* Affichage */}
          <div className="space-y-2">
            <div className="text-[9px] font-bold uppercase tracking-[0.2em] text-zinc-500">Affichage</div>
            {[
              { key: 'forces', label: 'Vecteurs force', state: showForces, set: setShowForces },
              { key: 'linear', label: 'Approx. linéaire (fantôme)', state: showLinear, set: setShowLinear },
              { key: 'trace', label: 'Trajectoire', state: showTrace, set: setShowTrace },
              { key: 'energies', label: 'Barres d\'énergie', state: showEnergies, set: setShowEnergies },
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
            <div className="text-[9px] font-bold uppercase tracking-[0.2em] text-zinc-500 mb-1">Mesures</div>
            <Stat label="Période (linéaire)" value={`${periodLinear.toFixed(3)} s`} />
            <Stat label="Période (exacte)" value={`${periodExact.toFixed(3)} s`} highlight={Math.abs(theta0Deg) > 30} />
            <Stat label="Écart période" value={`+${((periodExact / periodLinear - 1) * 100).toFixed(2)} %`} />
            <div className="h-px bg-zinc-200 my-1"></div>
            <Stat label="θ (exact)" value={`${((theta * 180) / Math.PI).toFixed(1)}°`} />
            <Stat label="ω" value={`${omega.toFixed(2)} rad/s`} />
            <Stat label="v = L·ω" value={`${v.toFixed(2)} m/s`} />
            <div className="h-px bg-zinc-200 my-1"></div>
            <Stat label="Énergie totale" value={`${Etot.toFixed(3)} J`} />
            <Stat label="Écart exact/linéaire" value={`${deviation.toFixed(2)}°`} highlight={deviation > 2} />
          </div>

          {/* Formules */}
          <FormulaBox title="Période (petits angles)" variant="subtle">
            T = 2π√(L/g)
            <div className="mt-2 text-[10px] text-zinc-600 font-normal">
              Avec L = {L.toFixed(2)} m et g = {g.toFixed(2)} m/s²<br />
              <span className="font-mono">T ≈ {periodLinear.toFixed(3)} s</span>
            </div>
          </FormulaBox>

          <FormulaBox title="Équation du mouvement" variant="highlight">
            θ̈ + (g/L)·sin(θ) = 0
            <div className="mt-2 text-[10px] text-amber-900 font-normal">
              Non-linéaire. Pour θ petit, sin(θ) ≈ θ, et on retrouve T = 2π√(L/g).
            </div>
          </FormulaBox>

          {/* Théorie */}
          <CollapsibleSection title="Qu'est-ce qu'un pendule ?" icon={BookOpen}>
            <p className="mb-2">
              Un <strong>pendule simple</strong> est une masse ponctuelle suspendue à un fil sans masse, oscillant sous l'effet de la gravité.
            </p>
            <ul className="list-disc list-inside space-y-1 mb-2">
              <li>La <strong>longueur L</strong> est la distance pivot → masse</li>
              <li>La <strong>gravité g</strong> impose la force de rappel</li>
              <li>La <strong>période T</strong> est le temps d'un aller-retour complet</li>
            </ul>
            <p className="text-[11px] mt-2 text-zinc-500 italic">
              Curiosité : la période ne dépend <strong>pas</strong> de la masse ! (Galilée, 1602)
            </p>
          </CollapsibleSection>

          <CollapsibleSection title="L'approximation des petits angles" icon={Lightbulb}>
            <p className="mb-2">
              Pour θ petit (≲ 15°), on peut écrire <span className="font-mono">sin(θ) ≈ θ</span>.
            </p>
            <p className="mb-2">
              L'équation devient <strong>linéaire</strong> : θ̈ + (g/L)·θ = 0. C'est un oscillateur harmonique.
            </p>
            <p className="text-[11px] text-zinc-500">
              Au-delà de 30°, l'erreur devient significative : à 90°, la période réelle est ~18% plus longue que T₀.
            </p>
          </CollapsibleSection>

          <CollapsibleSection title="Conservation de l'énergie" icon={Sparkles}>
            <p className="mb-2">Sans frottement, l'énergie totale est constante :</p>
            <div className="font-mono text-[11px] bg-zinc-50 p-2 rounded border border-zinc-200 my-2">
              E = ½·m·v² + m·g·h
            </div>
            <p>
              Aux extrémités : <strong>toute l'énergie est potentielle</strong> (v = 0).
              Au point le plus bas : <strong>toute l'énergie est cinétique</strong> (h = 0).
            </p>
          </CollapsibleSection>

          {/* Exemples guidés */}
          <div className="space-y-2">
            <div className="text-[9px] font-bold uppercase tracking-[0.2em] text-zinc-500 mb-2">
              Scénarios
            </div>
            {PRESETS.map((p) => (
              <GuidedExample
                key={p.key}
                title={p.title}
                description={p.description}
                icon={p.key === 'lunar' ? Moon : undefined}
                onActivate={() => applyPreset(p)}
              />
            ))}
          </div>
        </div>
      </aside>

      {/* ============ CANVAS SVG IMMERSIF ============ */}
      <main
        ref={canvasRef}
        className="flex-1 relative overflow-hidden"
        style={{ cursor: dragging ? 'grabbing' : 'default' }}
        onMouseDown={handleCanvasMouseDown}
        onMouseMove={handleCanvasMouseMove}
        onMouseUp={handleCanvasMouseUp}
        onMouseLeave={handleCanvasMouseUp}
      >
        <PendulumCanvas
          dim={dim}
          pivotX={pivotX}
          pivotY={pivotY}
          L={L}
          PX_PER_M={PX_PER_M}
          theta={theta}
          theta0={theta0}
          omega={omega}
          thetaLinear={thetaLinear}
          mass={mass}
          g={g}
          bobX={bobX}
          bobY={bobY}
          bobLinearX={bobLinearX}
          bobLinearY={bobLinearY}
          traceExact={traceExact}
          showLinear={showLinear}
          showForces={showForces}
          showTrace={showTrace}
          isPlaying={isPlaying}
          dragging={dragging}
        />

        {/* HUD haut-centre : état de la simulation */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-3 bg-white/90 backdrop-blur-md border border-zinc-200 rounded-full px-4 py-2 shadow-sm">
          <div className="flex items-center gap-1.5">
            <div className={`w-1.5 h-1.5 rounded-full ${isPlaying ? 'bg-emerald-500 animate-pulse' : 'bg-zinc-300'}`}></div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-600">
              {isPlaying ? 'En cours' : 'Arrêté'}
            </span>
          </div>
          <div className="h-3 w-px bg-zinc-200"></div>
          <span className="text-[10px] font-mono text-zinc-500">
            θ = {((theta * 180) / Math.PI).toFixed(1)}°
          </span>
          <div className="h-3 w-px bg-zinc-200"></div>
          <span className="text-[10px] font-mono text-zinc-500">
            ω = {omega.toFixed(2)} rad/s
          </span>
        </div>

        {/* Barres d'énergie en haut-droit */}
        {showEnergies && (
          <div className="absolute top-20 right-4 w-52 bg-white/95 backdrop-blur-md border border-zinc-200 rounded-xl p-3 shadow-sm">
            <div className="text-[9px] font-bold uppercase tracking-[0.2em] text-zinc-500 mb-2">
              Énergies
            </div>
            <EnergyBar label="Cinétique Ec" value={Ec} max={Emax || 1} color="#2563eb" />
            <EnergyBar label="Potentielle Ep" value={Ep} max={Emax || 1} color="#059669" />
            <div className="h-px bg-zinc-200 my-2"></div>
            <EnergyBar label="Totale E" value={Etot} max={Emax || 1} color="#18181b" />
            <div className="text-[9px] text-zinc-500 mt-2 leading-relaxed">
              Sans frottement, E = Ec + Ep est <strong>constante</strong>. L'énergie se transfère entre les deux formes.
            </div>
          </div>
        )}

        {/* Légende bas-gauche */}
        <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-md border border-zinc-200 rounded-lg px-3 py-2 shadow-sm space-y-1">
          <LegendRow color="#18181b" text="Solution exacte (non-linéaire)" />
          {showLinear && <LegendRow color="#64748b" text="Approx. petits angles (fantôme)" dashed />}
          {showForces && (
            <>
              <LegendRow color="#dc2626" text="Poids mg" />
              <LegendRow color="#2563eb" text="Tension T" />
              <LegendRow color="#059669" text="Force tangentielle" />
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

function EnergyBar({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div className="mb-2">
      <div className="flex justify-between items-baseline mb-0.5">
        <span className="text-[10px] text-zinc-600">{label}</span>
        <span className="text-[10px] font-mono font-bold text-zinc-900">{value.toFixed(3)} J</span>
      </div>
      <div className="h-1.5 bg-zinc-100 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-75"
          style={{ width: `${pct}%`, backgroundColor: color }}
        ></div>
      </div>
    </div>
  );
}

function LegendRow({ color, text, dashed = false }: { color: string; text: string; dashed?: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <svg width="18" height="4">
        <line
          x1="0"
          y1="2"
          x2="18"
          y2="2"
          stroke={color}
          strokeWidth="2"
          strokeDasharray={dashed ? '3 2' : undefined}
        />
      </svg>
      <span className="text-[10px] text-zinc-600">{text}</span>
    </div>
  );
}

// ========================================================================
// CANVAS SVG IMMERSIF
// ========================================================================

interface PendulumCanvasProps {
  dim: { w: number; h: number };
  pivotX: number;
  pivotY: number;
  L: number;
  PX_PER_M: number;
  theta: number;
  theta0: number;
  omega: number;
  thetaLinear: number;
  mass: number;
  g: number;
  bobX: number;
  bobY: number;
  bobLinearX: number;
  bobLinearY: number;
  traceExact: { x: number; y: number }[];
  showLinear: boolean;
  showForces: boolean;
  showTrace: boolean;
  isPlaying: boolean;
  dragging: boolean;
}

function PendulumCanvas(p: PendulumCanvasProps) {
  const {
    dim, pivotX, pivotY, L, PX_PER_M,
    theta, theta0, omega, thetaLinear, mass, g,
    bobX, bobY, bobLinearX, bobLinearY,
    traceExact, showLinear, showForces, showTrace, isPlaying, dragging,
  } = p;

  const theta0Deg = (theta0 * 180) / Math.PI;
  const bobRadius = 10 + Math.cbrt(Math.max(0.1, mass)) * 8;
  const floorY = pivotY + L * PX_PER_M + 20;

  // Motion blur intensity (selon vitesse)
  const speedFactor = Math.min(1, Math.abs(omega) / 4);

  return (
    <svg width="100%" height="100%" className="absolute inset-0 pointer-events-none">
      <defs>
        {/* Dégradé d'arrière-plan atmosphérique */}
        <radialGradient id="bg-glow" cx="50%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#fafbfd" />
          <stop offset="60%" stopColor="#eef1f6" />
          <stop offset="100%" stopColor="#dde3ed" />
        </radialGradient>

        {/* Bob : sphère métallique avec reflet */}
        <radialGradient id="bob-metal" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#8a94a8" />
          <stop offset="40%" stopColor="#3a4354" />
          <stop offset="100%" stopColor="#0f1420" />
        </radialGradient>

        {/* Reflet spéculaire sur le bob */}
        <radialGradient id="bob-highlight" cx="35%" cy="25%" r="25%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.8)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </radialGradient>

        {/* Pivot doré */}
        <radialGradient id="pivot-gold" cx="30%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#f7d774" />
          <stop offset="60%" stopColor="#c4a572" />
          <stop offset="100%" stopColor="#8a7248" />
        </radialGradient>

        {/* Poutre métallique */}
        <linearGradient id="beam-metal" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4a5366" />
          <stop offset="50%" stopColor="#2f3542" />
          <stop offset="100%" stopColor="#1a1f2a" />
        </linearGradient>

        {/* Ombre portée du bob */}
        <filter id="bob-shadow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="3" />
          <feOffset dx="2" dy="4" />
          <feComponentTransfer><feFuncA type="linear" slope="0.35" /></feComponentTransfer>
          <feMerge>
            <feMergeNode />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        {/* Glow autour du bob en mouvement */}
        <filter id="bob-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" result="glow" />
          <feMerge>
            <feMergeNode in="glow" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        {/* Motion blur sur la corde quand ça va vite */}
        <filter id="motion-blur">
          <feGaussianBlur stdDeviation={`${speedFactor * 1.5} 0`} />
        </filter>

        {/* Sol : gradient subtil */}
        <linearGradient id="floor-gradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(0,0,0,0.08)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0)" />
        </linearGradient>

        {/* Arc amplitude */}
        <linearGradient id="amplitude-arc" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#a855f7" stopOpacity="0.1" />
          <stop offset="50%" stopColor="#9333ea" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#a855f7" stopOpacity="0.1" />
        </linearGradient>

        {/* Markers flèches forces */}
        <marker id="arr-red" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <polygon points="0 0, 8 4, 0 8" fill="#dc2626" />
        </marker>
        <marker id="arr-blue" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <polygon points="0 0, 8 4, 0 8" fill="#2563eb" />
        </marker>
        <marker id="arr-green" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <polygon points="0 0, 8 4, 0 8" fill="#059669" />
        </marker>

        {/* Grille subtile */}
        <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#c8d0dc" strokeWidth="0.5" opacity="0.5" />
        </pattern>
      </defs>

      {/* Fond atmosphérique */}
      <rect width="100%" height="100%" fill="url(#bg-glow)" />
      <rect width="100%" height="100%" fill="url(#grid)" opacity="0.35" />

      {/* Sol avec léger dégradé */}
      <rect x="0" y={floorY} width="100%" height="100%" fill="url(#floor-gradient)" />
      <line x1="0" y1={floorY} x2="100%" y2={floorY} stroke="#94a3b8" strokeWidth="1" opacity="0.4" />
      <text x={dim.w - 14} y={floorY - 8} textAnchor="end" className="text-[10px] font-mono" fill="#64748b">
        sol · h = 0
      </text>

      {/* Repères de hauteur */}
      {Array.from({ length: 5 }).map((_, i) => {
        const y = floorY - i * (L * PX_PER_M) / 4;
        return (
          <g key={i} opacity="0.25">
            <line x1="0" y1={y} x2="100%" y2={y} stroke="#94a3b8" strokeWidth="0.5" strokeDasharray="2 6" />
          </g>
        );
      })}

      {/* Ligne verticale de référence (pivot → point le plus bas) */}
      <line
        x1={pivotX}
        y1={pivotY}
        x2={pivotX}
        y2={pivotY + L * PX_PER_M}
        stroke="#cbd5e1"
        strokeWidth="1"
        strokeDasharray="2 4"
      />

      {/* Arc amplitude θ₀ (zone d'oscillation) */}
      {Math.abs(theta0) > 0.05 && (
        <g>
          {/* Zone remplie */}
          <path
            d={`M ${pivotX} ${pivotY} L ${pivotX + Math.sin(-Math.abs(theta0)) * L * PX_PER_M} ${pivotY + Math.cos(-Math.abs(theta0)) * L * PX_PER_M} A ${L * PX_PER_M} ${L * PX_PER_M} 0 0 1 ${pivotX + Math.sin(Math.abs(theta0)) * L * PX_PER_M} ${pivotY + Math.cos(Math.abs(theta0)) * L * PX_PER_M} Z`}
            fill="url(#amplitude-arc)"
            opacity="0.15"
          />
          {/* Arc pointillé de l'amplitude actuelle */}
          <path
            d={`M ${pivotX + Math.sin(theta0) * L * PX_PER_M * 0.4} ${pivotY + Math.cos(theta0) * L * PX_PER_M * 0.4} A ${L * PX_PER_M * 0.4} ${L * PX_PER_M * 0.4} 0 0 ${theta0 > 0 ? 0 : 1} ${pivotX} ${pivotY + L * PX_PER_M * 0.4}`}
            stroke="#9333ea"
            strokeWidth="1.5"
            fill="none"
            strokeDasharray="4 3"
            opacity="0.7"
          />
          <text
            x={pivotX + Math.sin(theta0 / 2) * L * PX_PER_M * 0.48}
            y={pivotY + Math.cos(theta0 / 2) * L * PX_PER_M * 0.48}
            textAnchor="middle"
            className="text-[12px] font-mono font-bold"
            fill="#7e22ce"
          >
            θ₀ = {Math.abs(theta0Deg).toFixed(0)}°
          </text>
        </g>
      )}

      {/* Trace de la trajectoire */}
      {showTrace && traceExact.length > 2 && (
        <polyline
          points={traceExact.map((pt) => `${pt.x},${pt.y}`).join(' ')}
          fill="none"
          stroke="#059669"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.4"
        />
      )}

      {/* Support (poutre + poteau arrière) */}
      {/* Poteau arrière */}
      <rect
        x={pivotX - 140}
        y={pivotY - 4}
        width="6"
        height={floorY - pivotY + 4}
        fill="url(#beam-metal)"
      />
      {/* Socle */}
      <rect x={pivotX - 160} y={floorY - 8} width="46" height="8" fill="#1a1f2a" rx="1" />
      {/* Poutre horizontale */}
      <rect
        x={pivotX - 145}
        y={pivotY - 12}
        width="170"
        height="10"
        fill="url(#beam-metal)"
        rx="1"
      />
      {/* Mini-fixation verticale poutre → pivot */}
      <rect x={pivotX - 3} y={pivotY - 2} width="6" height="8" fill="#2f3542" />
      {/* Rivets décoratifs sur la poutre */}
      {Array.from({ length: 5 }).map((_, i) => (
        <circle
          key={`rivet-${i}`}
          cx={pivotX - 130 + i * 30}
          cy={pivotY - 7}
          r="1.5"
          fill="#1a1f2a"
          opacity="0.7"
        />
      ))}

      {/* Fantôme linéaire */}
      {showLinear && (
        <g opacity="0.5">
          <line
            x1={pivotX}
            y1={pivotY}
            x2={bobLinearX}
            y2={bobLinearY}
            stroke="#94a3b8"
            strokeWidth="1.5"
            strokeDasharray="5 4"
          />
          <circle
            cx={bobLinearX}
            cy={bobLinearY}
            r={bobRadius - 2}
            fill="rgba(255,255,255,0.6)"
            stroke="#64748b"
            strokeWidth="1.5"
            strokeDasharray="3 2"
          />
          <text
            x={bobLinearX}
            y={bobLinearY + 4}
            textAnchor="middle"
            className="text-[9px] font-mono font-bold"
            fill="#64748b"
          >
            lin
          </text>
        </g>
      )}

      {/* Corde exacte */}
      <line
        x1={pivotX}
        y1={pivotY}
        x2={bobX}
        y2={bobY}
        stroke="#1a1f2a"
        strokeWidth="2.5"
        strokeLinecap="round"
        filter={isPlaying && speedFactor > 0.3 ? 'url(#motion-blur)' : undefined}
      />

      {/* Vecteurs forces */}
      {showForces && (
        <g>
          {/* Poids mg */}
          <line
            x1={bobX}
            y1={bobY}
            x2={bobX}
            y2={bobY + Math.min(80, mass * g * 4)}
            stroke="#dc2626"
            strokeWidth="2.5"
            markerEnd="url(#arr-red)"
          />
          <text
            x={bobX + 10}
            y={bobY + Math.min(60, mass * g * 3)}
            className="text-[11px] font-mono font-bold"
            fill="#dc2626"
          >
            mg
          </text>

          {/* Tension T */}
          <line
            x1={bobX}
            y1={bobY}
            x2={bobX - Math.sin(theta) * 75}
            y2={bobY - Math.cos(theta) * 75}
            stroke="#2563eb"
            strokeWidth="2.5"
            markerEnd="url(#arr-blue)"
          />
          <text
            x={bobX - Math.sin(theta) * 90}
            y={bobY - Math.cos(theta) * 90}
            textAnchor="middle"
            className="text-[11px] font-mono font-bold"
            fill="#2563eb"
          >
            T
          </text>

          {/* Force tangentielle -mg·sin(θ) */}
          {Math.abs(theta) > 0.01 && (() => {
            const Ft = -mass * g * Math.sin(theta);
            const scale = 4;
            const len = Ft * scale;
            const tx = Math.cos(theta);
            const ty = -Math.sin(theta);
            return (
              <g>
                <line
                  x1={bobX}
                  y1={bobY}
                  x2={bobX + tx * len}
                  y2={bobY + ty * len}
                  stroke="#059669"
                  strokeWidth="2.5"
                  markerEnd="url(#arr-green)"
                />
                <text
                  x={bobX + tx * len * 1.3}
                  y={bobY + ty * len * 1.3}
                  textAnchor="middle"
                  className="text-[10px] font-mono font-bold"
                  fill="#059669"
                >
                  -mg sinθ
                </text>
              </g>
            );
          })()}
        </g>
      )}

      {/* Pivot doré (anneau) */}
      <g>
        <circle cx={pivotX} cy={pivotY} r="9" fill="#1a1f2a" />
        <circle cx={pivotX} cy={pivotY} r="7" fill="url(#pivot-gold)" />
        <circle cx={pivotX - 2} cy={pivotY - 2} r="2" fill="rgba(255,255,255,0.5)" />
      </g>

      {/* Halo sol (ombre de contact dynamique) */}
      <ellipse
        cx={bobX}
        cy={floorY + 2}
        rx={bobRadius * 1.2}
        ry={bobRadius * 0.35}
        fill="rgba(0,0,0,0.15)"
        opacity={1 - Math.abs(Math.cos(theta) - 1) * 0.7}
      />

      {/* Bob métallique avec reflet et glow */}
      <g filter="url(#bob-shadow)">
        <circle
          cx={bobX}
          cy={bobY}
          r={bobRadius}
          fill="url(#bob-metal)"
          className="pointer-events-auto"
          style={{ cursor: dragging ? 'grabbing' : (isPlaying ? 'default' : 'grab') }}
        />
        {/* Reflet spéculaire */}
        <circle
          cx={bobX - bobRadius * 0.3}
          cy={bobY - bobRadius * 0.4}
          r={bobRadius * 0.45}
          fill="url(#bob-highlight)"
        />
        {/* Mini reflet de bord */}
        <circle
          cx={bobX - bobRadius * 0.15}
          cy={bobY - bobRadius * 0.6}
          r={bobRadius * 0.12}
          fill="rgba(255,255,255,0.9)"
        />
      </g>

      {/* Angle actuel θ au pivot */}
      {Math.abs(theta) > 0.03 && (
        <g>
          <path
            d={`M ${pivotX} ${pivotY + 35} A 35 35 0 0 ${theta > 0 ? 1 : 0} ${
              pivotX + Math.sin(theta) * 35
            } ${pivotY + Math.cos(theta) * 35}`}
            stroke="#ea580c"
            strokeWidth="2"
            fill="none"
          />
          <text
            x={pivotX + Math.sin(theta / 2) * 48}
            y={pivotY + Math.cos(theta / 2) * 48 + 3}
            textAnchor="middle"
            className="text-[12px] font-mono font-bold"
            fill="#ea580c"
          >
            θ
          </text>
        </g>
      )}

      {/* Indicateur vitesse ω (quand en mouvement) */}
      {isPlaying && Math.abs(omega) > 0.5 && (
        <g opacity="0.7">
          <text
            x={bobX}
            y={bobY - bobRadius - 10}
            textAnchor="middle"
            className="text-[10px] font-mono font-bold"
            fill="#18181b"
          >
            ω = {omega.toFixed(2)} rad/s
          </text>
        </g>
      )}

      {/* Particules de vitesse (trail derrière le bob) */}
      {isPlaying && speedFactor > 0.2 && Array.from({ length: 5 }).map((_, i) => {
        const delta = (i + 1) * 0.025;
        const thBehind = theta - omega * delta;
        const px = pivotX + Math.sin(thBehind) * L * PX_PER_M;
        const py = pivotY + Math.cos(thBehind) * L * PX_PER_M;
        return (
          <circle
            key={`sp-${i}`}
            cx={px}
            cy={py}
            r={bobRadius * (1 - (i + 1) * 0.15)}
            fill="#1a1f2a"
            opacity={0.08 - i * 0.015}
          />
        );
      })}
    </svg>
  );
}
