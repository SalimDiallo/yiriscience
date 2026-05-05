'use client';

import ExperimentSidebar from '@/components/ExperimentSidebar';
import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import FormulaBox from '@/components/pedagogy/FormulaBox';
import GuidedExample from '@/components/pedagogy/GuidedExample';
import { Battery, BookOpen, Lightbulb, Pause, Play, RotateCcw, Zap } from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

type Mode = 'charge' | 'discharge';

type Preset = {
  key: string;
  title: string;
  description: string;
  R: number; // ohms
  C: number; // farads
  U0: number; // volts (tension d'alimentation)
  mode: Mode;
};

const PRESETS: Preset[] = [
  { key: 'slow', title: 'Circuit lent (τ grand)', description: 'R = 10 kΩ, C = 1 mF → τ = 10 s', R: 10000, C: 1e-3, U0: 9, mode: 'charge' },
  { key: 'fast', title: 'Circuit rapide (τ petit)', description: 'R = 1 kΩ, C = 10 µF → τ = 10 ms', R: 1000, C: 1e-5, U0: 5, mode: 'charge' },
  { key: 'discharge', title: 'Décharge complète', description: 'Le condensateur chargé se vide exponentiellement', R: 4700, C: 1e-4, U0: 12, mode: 'discharge' },
  { key: 'five-tau', title: 'Règle des 5τ', description: 'Après 5τ, le régime permanent est atteint (99%)', R: 2200, C: 4.7e-4, U0: 6, mode: 'charge' },
];

export default function RCCircuitPage() {
  // --- Composants ---
  const [R, setR] = useState(4700); // Ω
  const [C, setC] = useState(1e-4); // F
  const [U0, setU0] = useState(9); // V
  const [mode, setMode] = useState<Mode>('charge');

  // --- État dynamique ---
  const [t, setT] = useState(0);
  const [uC, setUC] = useState(0); // tension du condensateur
  const [isPlaying, setIsPlaying] = useState(false);
  const [interactionCount, setInteractionCount] = useState(0);
  const [history, setHistory] = useState<{ t: number; uC: number; i: number }[]>([]);

  // --- Canvas ---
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
    return () => { ro.disconnect(); window.removeEventListener('resize', update); };
  }, []);

  // --- Calculs ---
  const tau = R * C;
  // Accélération temporelle : on joue à 1s réel = "x_tau" seconds simulées selon l'échelle
  const simSpeed = Math.max(1, 5 / tau); // ajuster pour voir quelque chose même avec τ grand

  // Courbe théorique
  const uCTarget = mode === 'charge' ? U0 : 0;
  const i = mode === 'charge' ? (U0 - uC) / R : -uC / R;

  // --- Simulation ---
  const stateRef = useRef({ t, uC, history });
  stateRef.current = { t, uC, history };
  const lastTimeRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isPlaying) {
      lastTimeRef.current = null;
      return;
    }
    const loop = (time: number) => {
      if (lastTimeRef.current === null) lastTimeRef.current = time;
      const dtRaw = ((time - lastTimeRef.current) / 1000) * simSpeed;
      lastTimeRef.current = time;
      const dtStep = tau * 0.005;
      const nSteps = Math.min(50, Math.max(1, Math.floor(dtRaw / dtStep)));

      let tt = stateRef.current.t;
      let u = stateRef.current.uC;
      const hist = [...stateRef.current.history];

      for (let k = 0; k < nSteps; k++) {
        // du/dt = (U_target - u) / τ  (solution exponentielle)
        const du = ((uCTarget - u) / tau) * dtStep;
        u += du;
        tt += dtStep;
        if (hist.length === 0 || tt - hist[hist.length - 1].t > tau * 0.02) {
          const current = mode === 'charge' ? (U0 - u) / R : -u / R;
          hist.push({ t: tt, uC: u, i: current });
        }
      }
      // Limite la longueur de l'historique
      while (hist.length > 600) hist.shift();

      setT(tt);
      setUC(u);
      setHistory(hist);

      // Stop auto si atteint 99.5% du régime permanent
      if (mode === 'charge' && Math.abs(u - U0) < U0 * 0.005 && tt > tau * 5) {
        setIsPlaying(false);
        return;
      }
      if (mode === 'discharge' && Math.abs(u) < U0 * 0.005 && tt > tau * 5) {
        setIsPlaying(false);
        return;
      }

      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, tau, uCTarget, U0, R, mode, simSpeed]);

  const start = useCallback(() => {
    // Si mode charge, on part de 0. Si décharge, on part de U0.
    if (t === 0 || (mode === 'charge' && uC === 0) || (mode === 'discharge' && uC === U0)) {
      setIsPlaying(true);
    } else {
      setIsPlaying(true);
    }
    setInteractionCount((c) => c + 1);
  }, [t, mode, uC, U0]);

  const reset = useCallback(() => {
    setIsPlaying(false);
    setT(0);
    setUC(mode === 'charge' ? 0 : U0);
    setHistory([]);
  }, [mode, U0]);

  // Reset à chaque changement de mode
  useEffect(() => {
    reset();
  }, [mode, U0, R, C, reset]);

  const applyPreset = (p: Preset) => {
    setR(p.R);
    setC(p.C);
    setU0(p.U0);
    setMode(p.mode);
    setInteractionCount((c) => c + 1);
  };

  // --- Helpers d'affichage ---
  const formatR = (v: number) => {
    if (v >= 1e6) return `${(v / 1e6).toFixed(2)} MΩ`;
    if (v >= 1e3) return `${(v / 1e3).toFixed(2)} kΩ`;
    return `${v.toFixed(0)} Ω`;
  };
  const formatC = (v: number) => {
    if (v >= 1e-3) return `${(v * 1e3).toFixed(2)} mF`;
    if (v >= 1e-6) return `${(v * 1e6).toFixed(1)} µF`;
    if (v >= 1e-9) return `${(v * 1e9).toFixed(0)} nF`;
    return `${(v * 1e12).toFixed(0)} pF`;
  };
  const formatT = (v: number) => {
    if (v >= 1) return `${v.toFixed(2)} s`;
    if (v >= 1e-3) return `${(v * 1e3).toFixed(2)} ms`;
    return `${(v * 1e6).toFixed(0)} µs`;
  };

  // --- Feedback ---
  const feedback = useMemo(() => {
    if (interactionCount === 0) {
      return { emoji: '🔋', text: 'Réglez R et C puis appuyez sur Lancer pour voir le condensateur se charger.' };
    }
    if (!isPlaying && t === 0) {
      return { emoji: '▶️', text: `τ = RC = ${formatT(tau)}. Prêt pour la ${mode === 'charge' ? 'charge' : 'décharge'}.` };
    }
    const fraction = mode === 'charge' ? uC / U0 : (U0 - uC) / U0;
    const tauPassed = t / tau;
    if (tauPassed < 1) return { emoji: '⚡', text: `t = ${tauPassed.toFixed(2)}·τ. U_C atteint ${(fraction * 100).toFixed(0)}% (< 63%).` };
    if (tauPassed < 3) return { emoji: '📈', text: `Après τ, U_C = 63% U₀. Après 3τ : 95%. Vous en êtes à ${tauPassed.toFixed(1)}·τ.` };
    if (tauPassed < 5) return { emoji: '✨', text: `À 5τ, le régime permanent est atteint (99%). Encore un peu...` };
    return { emoji: '✅', text: `Régime permanent atteint (${(fraction * 100).toFixed(1)}%). Tout transitoire se termine après ~5τ.` };
  }, [interactionCount, isPlaying, t, tau, uC, U0, mode]);

  return (
    <div className="flex h-full bg-[#fefefe] font-sans overflow-hidden select-none text-zinc-900">
      <ExperimentSidebar
        title="Circuit RC"
        storageKey="rc-circuit"
        defaultWidth={340}
        minWidth={280}
        maxWidth={520}
      >
        <ExperimentSidebar.Section>
          <div className="text-[9px] font-mono font-bold uppercase tracking-[0.25em] opacity-60 mb-1">
            Électromagnétisme · ELM·02
          </div>
          <p className="text-[11px] opacity-70 leading-relaxed">
            Charge, décharge, constante de temps τ = RC.
          </p>
          <div className="mt-3 p-3 rounded-lg border border-blue-100 bg-blue-50/60">
            <div className="flex items-start gap-2">
              <span className="text-base leading-none mt-0.5">{feedback.emoji}</span>
              <p className="text-[11px] leading-relaxed text-blue-900">{feedback.text}</p>
            </div>
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Mode">
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setMode('charge')}
              className={`px-3 py-2 text-[10px] font-bold uppercase tracking-wider border transition-all ${
                mode === 'charge' ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)]' : 'bg-transparent border-[rgba(30,58,95,0.25)] hover:bg-[rgba(30,58,95,0.06)]'
              }`}
            >
              Charge
            </button>
            <button
              onClick={() => setMode('discharge')}
              className={`px-3 py-2 text-[10px] font-bold uppercase tracking-wider border transition-all ${
                mode === 'discharge' ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)]' : 'bg-transparent border-[rgba(30,58,95,0.25)] hover:bg-[rgba(30,58,95,0.06)]'
              }`}
            >
              Décharge
            </button>
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Contrôles">
          <div className="flex items-center gap-2">
            <button
              onClick={() => (isPlaying ? setIsPlaying(false) : start())}
              className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-[var(--color-primary)] text-white hover:opacity-90 transition-opacity text-[11px] font-bold uppercase tracking-wider"
            >
              {isPlaying ? <Pause size={14} /> : <Play size={14} />}
              {isPlaying ? 'Pause' : 'Lancer'}
            </button>
            <button onClick={reset} className="px-3 py-2 border border-[rgba(30,58,95,0.25)] hover:bg-[rgba(30,58,95,0.06)] transition-colors">
              <RotateCcw size={14} />
            </button>
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Composants">
          <div className="space-y-3">
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-[11px] opacity-70">Résistance R</label>
                <span className="text-[11px] font-mono" style={{ fontWeight: 700 }}>{formatR(R)}</span>
              </div>
              <input
                type="range"
                min={Math.log10(100)}
                max={Math.log10(1e6)}
                step="0.05"
                value={Math.log10(R)}
                onChange={(e) => setR(Math.round(Math.pow(10, parseFloat(e.target.value))))}
                className="w-full accent-[var(--color-primary)]"
              />
            </div>
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-[11px] opacity-70">Capacité C</label>
                <span className="text-[11px] font-mono" style={{ fontWeight: 700 }}>{formatC(C)}</span>
              </div>
              <input
                type="range"
                min={Math.log10(1e-9)}
                max={Math.log10(1e-2)}
                step="0.05"
                value={Math.log10(C)}
                onChange={(e) => setC(Math.pow(10, parseFloat(e.target.value)))}
                className="w-full accent-[var(--color-primary)]"
              />
            </div>
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-[11px] opacity-70">Tension U₀</label>
                <span className="text-[11px] font-mono" style={{ fontWeight: 700 }}>{U0.toFixed(1)} V</span>
              </div>
              <input type="range" min="1" max="24" step="0.5" value={U0} onChange={(e) => setU0(parseFloat(e.target.value))} className="w-full accent-[var(--color-primary)]" />
            </div>
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Constante de temps">
          <div className="space-y-2">
            <Stat label="τ = R·C" value={formatT(tau)} highlight />
            <Stat label="5τ (régime permanent)" value={formatT(tau * 5)} />
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Temps réel">
          <div className="space-y-2">
            <Stat label="t" value={formatT(t)} />
            <Stat label="t / τ" value={`${(t / tau).toFixed(2)}`} />
            <Stat label="U_C(t)" value={`${uC.toFixed(3)} V`} highlight />
            <Stat label="I(t)" value={`${(i * 1000).toFixed(3)} mA`} />
            <Stat label="Q = C·U_C" value={`${(C * uC * 1e6).toFixed(3)} µC`} />
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Formules">
          <div className="space-y-3">
            <FormulaBox title={mode === 'charge' ? 'Charge' : 'Décharge'} variant="highlight">
              {mode === 'charge' ? 'U_C(t) = U₀·(1 - e^(-t/τ))' : 'U_C(t) = U₀·e^(-t/τ)'}
              <div className="mt-2 text-[10px] text-amber-900 font-normal">
                τ = R·C = {formatR(R)} × {formatC(C)} = {formatT(tau)}
              </div>
            </FormulaBox>

            <FormulaBox title="Valeurs clés" variant="subtle">
              t = τ → {mode === 'charge' ? '63%' : '37%'} de U₀<br />
              t = 3τ → {mode === 'charge' ? '95%' : '5%'} de U₀<br />
              t = 5τ → {mode === 'charge' ? '99%' : '1%'} de U₀
            </FormulaBox>

            <FormulaBox title="Loi de Kirchhoff" variant="subtle">
              U₀ = R·I + U_C
              <div className="mt-2 text-[10px] text-zinc-600 font-normal">
                Avec I = C·(dU_C/dt), on obtient l'équation différentielle τ·U_C' + U_C = U₀.
              </div>
            </FormulaBox>
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Théorie">
          <div className="space-y-3">
            <CollapsibleSection title="Qu'est-ce qu'un condensateur ?" icon={BookOpen}>
              <p className="mb-2">
                Un <strong>condensateur</strong> stocke de l'énergie sous forme de champ électrique. Il est caractérisé par sa <strong>capacité C</strong> (farads, F).
              </p>
              <p className="mb-2">
                Relation fondamentale : <span className="font-mono">Q = C·U</span>
                <br />(la charge stockée est proportionnelle à la tension).
              </p>
              <p className="text-[11px] opacity-60">
                Dans un circuit RC, il ne peut pas se charger/décharger instantanément à cause de R.
              </p>
            </CollapsibleSection>

            <CollapsibleSection title="Pourquoi une exponentielle ?" icon={Lightbulb}>
              <p className="mb-2">
                L'équation différentielle <span className="font-mono">τ·U_C' + U_C = U₀</span> a une solution de la forme exponentielle.
              </p>
              <p>
                Plus U_C se rapproche de U₀, plus la différence de potentiel (U₀ - U_C) diminue, donc plus le courant décroît → charge de plus en plus lente.
              </p>
            </CollapsibleSection>

            <CollapsibleSection title="Applications" icon={Zap}>
              <ul className="list-disc list-inside space-y-1">
                <li><strong>Filtre passe-bas</strong> (RC) : supprime les hautes fréquences</li>
                <li><strong>Temporisateur</strong> : clignotants, déclenchement retardé</li>
                <li><strong>Lissage</strong> : alimentations électroniques</li>
                <li><strong>Flash photo</strong> : décharge rapide stockée</li>
                <li><strong>Mémoires DRAM</strong> : stockage de bits par charge</li>
              </ul>
            </CollapsibleSection>
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Scénarios" noDivider>
          <div className="space-y-2">
            {PRESETS.map((p) => (
              <GuidedExample
                key={p.key}
                title={p.title}
                description={p.description}
                icon={p.mode === 'discharge' ? Battery : undefined}
                onActivate={() => applyPreset(p)}
              />
            ))}
          </div>
        </ExperimentSidebar.Section>
      </ExperimentSidebar>

      <main ref={canvasRef} className="flex-1 relative overflow-hidden">
        <RCCircuitCanvas
          dim={dim}
          R={R}
          C={C}
          U0={U0}
          uC={uC}
          i={i}
          tau={tau}
          t={t}
          history={history}
          mode={mode}
          isPlaying={isPlaying}
          formatR={formatR}
          formatC={formatC}
          formatT={formatT}
        />

        {/* HUD */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-3 bg-white/90 backdrop-blur-md border border-zinc-200 rounded-full px-4 py-2 shadow-sm">
          <div className="flex items-center gap-1.5">
            <div className={`w-1.5 h-1.5 rounded-full ${isPlaying ? 'bg-emerald-500 animate-pulse' : 'bg-zinc-300'}`}></div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-600">
              {isPlaying ? 'En cours' : 'Prêt'}
            </span>
          </div>
          <div className="h-3 w-px bg-zinc-200"></div>
          <span className="text-[10px] font-mono text-zinc-500">τ = {formatT(tau)}</span>
          <div className="h-3 w-px bg-zinc-200"></div>
          <span className="text-[10px] font-mono text-zinc-500">
            U_C = {uC.toFixed(2)} V
          </span>
        </div>

        <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-md border border-zinc-200 rounded-lg px-3 py-2 shadow-sm space-y-1">
          <LegendRow color="#2563eb" text="U_C(t) tension condensateur" />
          <LegendRow color="#dc2626" text="I(t) courant" />
          <LegendRow color="#9333ea" text="Repères τ, 3τ, 5τ" dashed />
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
      <svg width="18" height="4"><line x1="0" y1="2" x2="18" y2="2" stroke={color} strokeWidth="2" strokeDasharray={dashed ? '3 2' : undefined} /></svg>
      <span className="text-[10px] text-zinc-600">{text}</span>
    </div>
  );
}

// ===================== CANVAS =====================

interface RCCanvasProps {
  dim: { w: number; h: number };
  R: number;
  C: number;
  U0: number;
  uC: number;
  i: number;
  tau: number;
  t: number;
  history: { t: number; uC: number; i: number }[];
  mode: Mode;
  isPlaying: boolean;
  formatR: (v: number) => string;
  formatC: (v: number) => string;
  formatT: (v: number) => string;
}

function RCCircuitCanvas(p: RCCanvasProps) {
  const { dim, R, C, U0, uC, i, tau, t, history, mode, isPlaying, formatR, formatC, formatT } = p;

  // Layout : partie haute = schéma du circuit, partie basse = graphique
  const circuitH = Math.min(220, dim.h * 0.38);
  const graphTop = circuitH + 30;
  const graphLeft = 80;
  const graphRight = dim.w - 30;
  const graphBottom = dim.h - 50;
  const graphW = graphRight - graphLeft;
  const graphH = graphBottom - graphTop;

  const fraction = uC / U0;
  const currentFraction = Math.abs(i) / (U0 / R);

  // Graphique : 5τ sur l'axe x
  const tMax = tau * 5.5;
  const yMax = U0 * 1.1;

  const toGraphX = (time: number) => graphLeft + (time / tMax) * graphW;
  const toGraphY = (voltage: number) => graphBottom - (voltage / yMax) * graphH;

  // Points de la courbe U_C
  const uCurve = history.map((pt) => `${toGraphX(pt.t)},${toGraphY(pt.uC)}`).join(' ');
  // Points de la courbe I (scalée à 0..U0 pour superposer)
  const maxI = U0 / R;
  const iCurve = history.map((pt) => `${toGraphX(pt.t)},${toGraphY(Math.abs(pt.i) / maxI * U0)}`).join(' ');

  // Courbe théorique (pour comparaison)
  const theoryPoints: string[] = [];
  for (let k = 0; k <= 100; k++) {
    const tk = (k / 100) * tMax;
    const uk = mode === 'charge' ? U0 * (1 - Math.exp(-tk / tau)) : U0 * Math.exp(-tk / tau);
    theoryPoints.push(`${toGraphX(tk)},${toGraphY(uk)}`);
  }

  // Positions du circuit
  const circuitCY = circuitH / 2 + 20;
  const battLeft = dim.w * 0.2;
  const resCenter = dim.w * 0.45;
  const capCenter = dim.w * 0.7;
  const wireY = circuitCY;
  const wireBottomY = circuitCY + 80;

  return (
    <svg width="100%" height="100%" className="absolute inset-0 pointer-events-none">
      <defs>
        <linearGradient id="rc-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fafbfd" />
          <stop offset="100%" stopColor="#e6ebf3" />
        </linearGradient>

        <linearGradient id="batt-grad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="50%" stopColor="#64748b" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>

        <pattern id="grid-rc" width="30" height="30" patternUnits="userSpaceOnUse">
          <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#c8d0dc" strokeWidth="0.5" opacity="0.3" />
        </pattern>

        <marker id="arr-i" markerWidth="8" markerHeight="8" refX="5" refY="4" orient="auto">
          <polygon points="0 0, 8 4, 0 8" fill="#dc2626" />
        </marker>
      </defs>

      <rect width="100%" height="100%" fill="url(#rc-bg)" />
      <rect width="100%" height="100%" fill="url(#grid-rc)" opacity="0.5" />

      {/* ========= Schéma du circuit ========= */}
      <g>
        {/* Rails horizontaux (fils) */}
        <line x1="40" y1={wireY} x2={dim.w - 40} y2={wireY} stroke="#1a1f2a" strokeWidth="2.5" />
        <line x1="40" y1={wireBottomY} x2={dim.w - 40} y2={wireBottomY} stroke="#1a1f2a" strokeWidth="2.5" />
        {/* Fils verticaux aux extrémités */}
        <line x1="40" y1={wireY} x2="40" y2={wireBottomY} stroke="#1a1f2a" strokeWidth="2.5" />
        <line x1={dim.w - 40} y1={wireY} x2={dim.w - 40} y2={wireBottomY} stroke="#1a1f2a" strokeWidth="2.5" />

        {/* Pile (batterie) */}
        <g transform={`translate(${battLeft}, ${wireY})`}>
          <line x1="-30" y1="0" x2="-5" y2="0" stroke="#fefefe" strokeWidth="3.5" />
          <line x1="5" y1="0" x2="30" y2="0" stroke="#fefefe" strokeWidth="3.5" />
          {/* Borne longue (+) */}
          <line x1="-5" y1="-14" x2="-5" y2="14" stroke="#1a1f2a" strokeWidth="3" />
          {/* Borne courte (-) */}
          <line x1="5" y1="-8" x2="5" y2="8" stroke="#1a1f2a" strokeWidth="3" />
          <text x="-5" y="-22" textAnchor="middle" className="text-[11px] font-mono font-bold" fill="#059669">+</text>
          <text x="5" y="-22" textAnchor="middle" className="text-[11px] font-mono font-bold" fill="#dc2626">−</text>
          <text x="0" y="38" textAnchor="middle" className="text-[10px] font-mono font-bold" fill="#1a1f2a">
            U₀ = {U0.toFixed(1)} V
          </text>
        </g>

        {/* Résistance (zigzag) */}
        <g transform={`translate(${resCenter}, ${wireY})`}>
          <line x1="-40" y1="0" x2="-25" y2="0" stroke="#fefefe" strokeWidth="3.5" />
          <line x1="25" y1="0" x2="40" y2="0" stroke="#fefefe" strokeWidth="3.5" />
          <path d="M -25 0 L -20 -10 L -15 10 L -10 -10 L -5 10 L 0 -10 L 5 10 L 10 -10 L 15 10 L 20 -10 L 25 0" stroke="#18181b" strokeWidth="2.5" fill="none" />
          <text x="0" y="-22" textAnchor="middle" className="text-[10px] font-mono font-bold" fill="#18181b">R</text>
          <text x="0" y="38" textAnchor="middle" className="text-[9px] font-mono" fill="#475569">
            {formatR(R)}
          </text>
        </g>

        {/* Condensateur (deux traits parallèles) */}
        <g transform={`translate(${capCenter}, ${wireY})`}>
          <line x1="-40" y1="0" x2="-8" y2="0" stroke="#fefefe" strokeWidth="3.5" />
          <line x1="8" y1="0" x2="40" y2="0" stroke="#fefefe" strokeWidth="3.5" />
          <line x1="-8" y1="-20" x2="-8" y2="20" stroke="#18181b" strokeWidth="3" />
          <line x1="8" y1="-20" x2="8" y2="20" stroke="#18181b" strokeWidth="3" />
          {/* Remplissage du condensateur (niveau de charge) */}
          <rect
            x="-8"
            y="-20"
            width={16 * fraction}
            height="40"
            fill={mode === 'charge' ? '#3b82f6' : '#9333ea'}
            opacity="0.35"
          />
          {/* + et - sur les armatures selon la polarité */}
          {uC > 0.01 && (
            <>
              <text x="-18" y="-24" textAnchor="middle" className="text-[11px] font-mono font-bold" fill="#dc2626">+</text>
              <text x="18" y="-24" textAnchor="middle" className="text-[11px] font-mono font-bold" fill="#2563eb">−</text>
            </>
          )}
          <text x="0" y="-32" textAnchor="middle" className="text-[10px] font-mono font-bold" fill="#18181b">C</text>
          <text x="0" y="48" textAnchor="middle" className="text-[9px] font-mono" fill="#475569">
            {formatC(C)}
          </text>
          <text x="0" y="60" textAnchor="middle" className="text-[10px] font-mono font-bold" fill="#2563eb">
            U_C = {uC.toFixed(2)} V
          </text>
        </g>

        {/* Interrupteur (au niveau du bas) */}
        <g transform={`translate(${battLeft + 80}, ${wireBottomY})`}>
          <circle cx="-10" cy="0" r="3" fill="#18181b" />
          <circle cx="10" cy="0" r="3" fill="#18181b" />
          <line x1="-10" y1="0" x2="6" y2="-8" stroke="#18181b" strokeWidth="2.5" />
          <text x="0" y="20" textAnchor="middle" className="text-[9px] font-mono" fill="#475569">
            K (fermé)
          </text>
        </g>

        {/* Indicateur de courant (point qui se déplace) */}
        {isPlaying && currentFraction > 0.01 && Array.from({ length: 6 }).map((_, idx) => {
          const phase = ((t * 3 + idx / 6) % 1);
          // Chemin du courant : pile → haut droit → condensateur → bas → pile
          let x: number, y: number;
          const totalLen = 4;
          const pos = phase * totalLen;
          if (pos < 1) {
            // Haut-gauche → haut-droit
            x = 40 + pos * (dim.w - 80);
            y = wireY;
          } else if (pos < 2) {
            x = dim.w - 40;
            y = wireY + (pos - 1) * (wireBottomY - wireY);
          } else if (pos < 3) {
            x = (dim.w - 40) - (pos - 2) * (dim.w - 80);
            y = wireBottomY;
          } else {
            x = 40;
            y = wireBottomY - (pos - 3) * (wireBottomY - wireY);
          }
          return (
            <circle
              key={`cur-${idx}`}
              cx={x}
              cy={y}
              r="3"
              fill="#dc2626"
              opacity={currentFraction}
            />
          );
        })}

        {/* Label sens du courant */}
        <g transform={`translate(${dim.w * 0.55}, ${wireY - 18})`}>
          <line x1="0" y1="0" x2="22" y2="0" stroke="#dc2626" strokeWidth="2" markerEnd="url(#arr-i)" opacity={0.4 + currentFraction * 0.6} />
          <text x="30" y="4" className="text-[10px] font-mono font-bold" fill="#dc2626">
            I = {(i * 1000).toFixed(2)} mA
          </text>
        </g>
      </g>

      {/* ========= Graphique U_C(t) et I(t) ========= */}
      <g>
        {/* Cadre */}
        <rect x={graphLeft} y={graphTop} width={graphW} height={graphH} fill="white" stroke="#cbd5e1" strokeWidth="1" />

        {/* Repères τ, 3τ, 5τ */}
        {[1, 3, 5].map((k) => {
          const x = toGraphX(tau * k);
          return (
            <g key={`tau-${k}`} opacity="0.55">
              <line x1={x} y1={graphTop} x2={x} y2={graphBottom} stroke="#9333ea" strokeWidth="1" strokeDasharray="4 3" />
              <text x={x} y={graphTop - 4} textAnchor="middle" className="text-[9px] font-mono font-bold" fill="#9333ea">
                {k === 1 ? 'τ' : `${k}τ`}
              </text>
            </g>
          );
        })}

        {/* Valeurs 63%, 95%, 99% sur l'axe y */}
        {(mode === 'charge' ? [0.63, 0.95, 0.99] : [0.37, 0.05, 0.01]).map((f, idx) => {
          const v = U0 * f;
          const y = toGraphY(v);
          return (
            <g key={`frac-${idx}`} opacity="0.4">
              <line x1={graphLeft} y1={y} x2={graphRight} y2={y} stroke="#9333ea" strokeWidth="0.8" strokeDasharray="2 4" />
              <text x={graphLeft - 6} y={y + 3} textAnchor="end" className="text-[8px] font-mono" fill="#9333ea">
                {(f * 100).toFixed(0)}%
              </text>
            </g>
          );
        })}

        {/* Axe X */}
        <line x1={graphLeft} y1={graphBottom} x2={graphRight} y2={graphBottom} stroke="#18181b" strokeWidth="1.5" />
        <text x={graphRight} y={graphBottom + 16} textAnchor="end" className="text-[10px] font-mono font-bold" fill="#18181b">
          t →
        </text>

        {/* Axe Y */}
        <line x1={graphLeft} y1={graphTop} x2={graphLeft} y2={graphBottom} stroke="#18181b" strokeWidth="1.5" />
        <text x={graphLeft - 50} y={graphTop + 10} className="text-[10px] font-mono font-bold" fill="#18181b">
          U (V), I
        </text>

        {/* Graduations y */}
        {Array.from({ length: 5 }).map((_, k) => {
          const v = (k / 4) * U0;
          const y = toGraphY(v);
          return (
            <g key={`y-${k}`}>
              <line x1={graphLeft - 4} y1={y} x2={graphLeft} y2={y} stroke="#18181b" strokeWidth="1" />
              <text x={graphLeft - 6} y={y + 3} textAnchor="end" className="text-[9px] font-mono" fill="#475569">
                {v.toFixed(1)}
              </text>
            </g>
          );
        })}

        {/* Graduations x (à τ, 2τ, 3τ, 4τ, 5τ) */}
        {[0, 1, 2, 3, 4, 5].map((k) => {
          const time = tau * k;
          const x = toGraphX(time);
          return (
            <g key={`x-${k}`}>
              <line x1={x} y1={graphBottom} x2={x} y2={graphBottom + 4} stroke="#18181b" strokeWidth="1" />
              <text x={x} y={graphBottom + 16} textAnchor="middle" className="text-[9px] font-mono" fill="#475569">
                {formatT(time)}
              </text>
            </g>
          );
        })}

        {/* Courbe théorique */}
        <polyline
          points={theoryPoints.join(' ')}
          fill="none"
          stroke="#2563eb"
          strokeWidth="1.5"
          strokeDasharray="4 3"
          opacity="0.45"
        />

        {/* Courbe U_C mesurée */}
        {history.length > 1 && (
          <polyline points={uCurve} fill="none" stroke="#2563eb" strokeWidth="2.5" strokeLinecap="round" />
        )}

        {/* Courbe I (rouge, scalée) */}
        {history.length > 1 && (
          <polyline points={iCurve} fill="none" stroke="#dc2626" strokeWidth="2" strokeLinecap="round" opacity="0.85" />
        )}

        {/* Point actuel sur la courbe */}
        {history.length > 0 && (
          <g>
            <circle cx={toGraphX(t)} cy={toGraphY(uC)} r="5" fill="#2563eb" stroke="white" strokeWidth="2" />
            <circle cx={toGraphX(t)} cy={toGraphY(Math.abs(i) / maxI * U0)} r="4" fill="#dc2626" stroke="white" strokeWidth="1.5" />
          </g>
        )}

        {/* Labels courbes */}
        <text x={graphRight - 90} y={graphTop + 18} className="text-[10px] font-mono font-bold" fill="#2563eb">
          U_C(t)
        </text>
        <text x={graphRight - 90} y={graphTop + 34} className="text-[10px] font-mono font-bold" fill="#dc2626">
          |I(t)|
        </text>
        <text x={graphRight - 90} y={graphTop + 50} className="text-[8px] font-mono" fill="#2563eb" opacity="0.7">
          - - - théorie
        </text>
      </g>
    </svg>
  );
}
