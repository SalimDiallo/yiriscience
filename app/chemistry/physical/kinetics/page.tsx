'use client';

import ExperimentSidebar from '@/components/ExperimentSidebar';
import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import FormulaBox from '@/components/pedagogy/FormulaBox';
import { BookOpen, Flame, Lightbulb, Pause, Play, RotateCcw, Sparkles } from 'lucide-react';
import Link from 'next/link';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

const R = 8.314; // J/(mol·K)

type Order = 0 | 1 | 2;

type Preset = {
  key: string;
  title: string;
  description: string;
  Ea: number; // kJ/mol
  A: number; // facteur pré-exponentiel (s⁻¹ pour ordre 1)
  T: number; // K
  C0: number; // mol/L
  order: Order;
};

const PRESETS: Preset[] = [
  {
    key: 'fast',
    title: 'Réaction rapide',
    description: 'Ea = 30 kJ/mol — décomposition presque immédiate à 25 °C.',
    Ea: 30,
    A: 1e10,
    T: 298,
    C0: 1.0,
    order: 1,
  },
  {
    key: 'moderate',
    title: 'Réaction modérée',
    description: 'Ea = 75 kJ/mol — quelques minutes à température ambiante.',
    Ea: 75,
    A: 1e11,
    T: 298,
    C0: 1.0,
    order: 1,
  },
  {
    key: 'slow',
    title: 'Réaction lente',
    description: 'Ea = 100 kJ/mol — la chaleur accélère drastiquement (règle ×2 par +10 K).',
    Ea: 100,
    A: 1e12,
    T: 298,
    C0: 1.0,
    order: 1,
  },
  {
    key: 'order2',
    title: 'Ordre 2',
    description: 'A + A → P, v = k[A]². Décroissance hyperbolique.',
    Ea: 60,
    A: 1e9,
    T: 313,
    C0: 1.0,
    order: 2,
  },
];

// k = A · exp(-Ea/RT)
function arrhenius(A: number, Ea_kJ: number, T: number): number {
  return A * Math.exp(-(Ea_kJ * 1000) / (R * T));
}

// [A](t) selon l'ordre
function concentrationAt(order: Order, C0: number, k: number, t: number): number {
  if (order === 0) return Math.max(0, C0 - k * t);
  if (order === 1) return C0 * Math.exp(-k * t);
  // ordre 2 : 1/[A] = 1/[A]₀ + kt
  return 1 / (1 / C0 + k * t);
}

// Demi-vie
function halfLife(order: Order, C0: number, k: number): number {
  if (order === 0) return C0 / (2 * k);
  if (order === 1) return Math.LN2 / k;
  return 1 / (k * C0);
}

export default function KineticsPage() {
  const [order, setOrder] = useState<Order>(1);
  const [Ea, setEa] = useState(75); // kJ/mol
  const [A, setA] = useState(1e11);
  const [T, setT] = useState(298); // K
  const [C0, setC0] = useState(1.0);
  const [t, setTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [interactionCount, setInteractionCount] = useState(0);

  const k = useMemo(() => arrhenius(A, Ea, T), [A, Ea, T]);
  const tHalf = useMemo(() => halfLife(order, C0, k), [order, C0, k]);
  const tMax = useMemo(() => Math.min(1e6, Math.max(5 * tHalf, 1)), [tHalf]);

  const C = useMemo(() => concentrationAt(order, C0, k, t), [order, C0, k, t]);
  const v = useMemo(() => k * Math.pow(C, order), [k, C, order]);

  // Animation
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const tRef = useRef(t);
  tRef.current = t;

  useEffect(() => {
    if (!isPlaying) {
      lastTimeRef.current = null;
      return;
    }
    const loop = (rt: number) => {
      if (lastTimeRef.current === null) lastTimeRef.current = rt;
      const dt = (rt - lastTimeRef.current) / 1000;
      lastTimeRef.current = rt;
      // Vitesse adaptative : on parcourt tMax en ~10 s
      const next = tRef.current + dt * (tMax / 10);
      if (next >= tMax) {
        setTime(tMax);
        setIsPlaying(false);
        return;
      }
      setTime(next);
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => { if (rafRef.current !== null) cancelAnimationFrame(rafRef.current); };
  }, [isPlaying, tMax]);

  // Courbe C(t)
  const curve = useMemo(() => {
    const N = 240;
    const pts: { t: number; C: number }[] = [];
    for (let i = 0; i <= N; i++) {
      const ti = (i / N) * tMax;
      pts.push({ t: ti, C: concentrationAt(order, C0, k, ti) });
    }
    return pts;
  }, [order, C0, k, tMax]);

  // Arrhenius : ln(k) vs 1/T pour différentes températures
  const arrheniusCurve = useMemo(() => {
    const Tmin = 250;
    const Tmax = 500;
    const N = 50;
    const pts: { invT: number; lnk: number; T: number }[] = [];
    for (let i = 0; i <= N; i++) {
      const Ti = Tmin + (i / N) * (Tmax - Tmin);
      const ki = arrhenius(A, Ea, Ti);
      pts.push({ invT: 1000 / Ti, lnk: Math.log(ki), T: Ti });
    }
    return pts;
  }, [A, Ea]);

  const applyPreset = (p: Preset) => {
    setEa(p.Ea);
    setA(p.A);
    setT(p.T);
    setC0(p.C0);
    setOrder(p.order);
    setTime(0);
    setIsPlaying(false);
    setInteractionCount((c) => c + 1);
  };

  const reset = useCallback(() => { setTime(0); setIsPlaying(false); }, []);

  // T+10 acceleration ratio (règle empirique)
  const accelRatio = useMemo(() => arrhenius(A, Ea, T + 10) / k, [A, Ea, T, k]);

  const feedback = useMemo(() => {
    if (interactionCount === 0) {
      return { emoji: '👋', text: 'Faites varier T ou Ea pour observer l\'effet sur la vitesse de réaction.' };
    }
    if (T < 280) {
      return { emoji: '❄️', text: `T = ${T} K (${(T - 273).toFixed(0)} °C) — réaction très lente, t₁/₂ = ${formatTime(tHalf)}.` };
    }
    if (T > 400) {
      return { emoji: '🔥', text: `T = ${T} K (${(T - 273).toFixed(0)} °C) — réaction très accélérée, k = ${k.toExponential(2)} s⁻¹.` };
    }
    return {
      emoji: '⚗️',
      text: `+10 K → vitesse × ${accelRatio.toFixed(2)}. k = ${k.toExponential(2)} ${order === 1 ? 's⁻¹' : order === 2 ? 'L·mol⁻¹·s⁻¹' : 'mol·L⁻¹·s⁻¹'}.`,
    };
  }, [interactionCount, T, tHalf, k, accelRatio, order]);

  // Geometry
  const W = 720;
  const H = 280;
  const PAD_L = 60;
  const PAD_R = 20;
  const PAD_T = 20;
  const PAD_B = 36;
  const xS = (ti: number) => PAD_L + (ti / tMax) * (W - PAD_L - PAD_R);
  const yS = (Ci: number) => PAD_T + (1 - Ci / C0) * (H - PAD_T - PAD_B);
  const curvePath = useMemo(() => curve.map((p, i) => `${i === 0 ? 'M' : 'L'}${xS(p.t).toFixed(1)},${yS(p.C).toFixed(1)}`).join(' '), [curve, tMax, C0]); // eslint-disable-line react-hooks/exhaustive-deps

  // Arrhenius geometry
  const AW = 720;
  const AH = 240;
  const APAD_L = 60;
  const APAD_R = 20;
  const APAD_T = 20;
  const APAD_B = 36;
  const lnks = arrheniusCurve.map((p) => p.lnk);
  const lnkMin = Math.min(...lnks);
  const lnkMax = Math.max(...lnks);
  const invTMin = arrheniusCurve[arrheniusCurve.length - 1].invT;
  const invTMax = arrheniusCurve[0].invT;
  const xA = (invT: number) => APAD_L + ((invT - invTMin) / (invTMax - invTMin)) * (AW - APAD_L - APAD_R);
  const yA = (lnk: number) => APAD_T + (1 - (lnk - lnkMin) / (lnkMax - lnkMin || 1)) * (AH - APAD_T - APAD_B);
  const arrhPath = useMemo(() => arrheniusCurve.map((p, i) => `${i === 0 ? 'M' : 'L'}${xA(p.invT).toFixed(1)},${yA(p.lnk).toFixed(1)}`).join(' '), [arrheniusCurve]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="flex h-full bg-[#fefefe] font-sans overflow-hidden select-none text-zinc-900">
      <ExperimentSidebar
        title="Cinétique Chimique"
        storageKey="kinetics"
        defaultWidth={340}
        minWidth={280}
        maxWidth={520}
      >
        <ExperimentSidebar.Section>
          <div className="flex items-center space-x-2 text-[9px] uppercase tracking-[0.25em] opacity-60 mb-2" style={{ fontWeight: 700 }}>
            <Link href="/chemistry" className="hover:opacity-100 transition-opacity">Chimie</Link>
            <span>/</span>
            <Link href="/chemistry/physical" className="hover:opacity-100 transition-opacity">Physique</Link>
          </div>
          <div className="text-[9px] font-mono font-bold uppercase tracking-[0.25em] opacity-60 mb-1">
            Phys.-Chimie · PHY·01
          </div>
          <p className="text-[11px] opacity-70 leading-relaxed">
            Loi d&apos;Arrhenius et lois de vitesse intégrées.
          </p>
          <div className="mt-3 p-3 rounded-lg border border-emerald-100 bg-emerald-50/60">
            <div className="flex items-start gap-2">
              <span className="text-base leading-none mt-0.5">{feedback.emoji}</span>
              <p className="text-[11px] leading-relaxed text-emerald-900">{feedback.text}</p>
            </div>
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Contrôles">
          <div className="flex items-center gap-2">
            <button
              onClick={() => { setIsPlaying((p) => !p); setInteractionCount((c) => c + 1); }}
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

        <ExperimentSidebar.Section title="Ordre de la réaction">
          <div className="grid grid-cols-3 gap-1.5">
            {[0, 1, 2].map((o) => (
              <button
                key={o}
                onClick={() => { setOrder(o as Order); setTime(0); setInteractionCount((c) => c + 1); }}
                className={`px-2 py-2 text-[10px] border transition-colors ${order === o ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)]' : 'border-[rgba(30,58,95,0.25)] hover:bg-[rgba(30,58,95,0.06)]'}`}
              >
                <div className="uppercase tracking-wider" style={{ fontWeight: 700 }}>Ordre {o}</div>
                <div className="text-[9px] opacity-70 font-mono mt-0.5">{o === 0 ? 'v = k' : o === 1 ? 'v = k[A]' : 'v = k[A]²'}</div>
              </button>
            ))}
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Préréglages">
          <div className="space-y-1.5">
            {PRESETS.map((p) => (
              <button
                key={p.key}
                onClick={() => applyPreset(p)}
                className="w-full text-left px-3 py-2 border border-[rgba(30,58,95,0.25)] hover:bg-[rgba(30,58,95,0.06)] transition-colors"
              >
                <div className="text-[11px]" style={{ fontWeight: 700 }}>{p.title}</div>
                <div className="text-[9px] opacity-70 mt-0.5">{p.description}</div>
              </button>
            ))}
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Paramètres">
          <div className="space-y-3">
            <Slider label="Température T" unit="K" value={T} setValue={(v) => { setT(v); setTime(0); setInteractionCount((c) => c + 1); }} min={250} max={500} step={1} fmt={(v) => `${v.toFixed(0)} (${(v - 273).toFixed(0)} °C)`} />
            <Slider label="Énergie d'activation Ea" unit="kJ/mol" value={Ea} setValue={(v) => { setEa(v); setTime(0); }} min={10} max={200} step={1} fmt={(v) => v.toFixed(0)} />
            <SliderLog label="Facteur A" unit="s⁻¹" value={A} setValue={(v) => { setA(v); setTime(0); }} min={6} max={14} fmt={(v) => v.toExponential(1)} />
            <Slider label="[A]₀ initiale" unit="mol/L" value={C0} setValue={(v) => { setC0(v); setTime(0); }} min={0.1} max={2} step={0.05} fmt={(v) => v.toFixed(2)} />
            <Slider label="Temps t" unit="s" value={t} setValue={(v) => { setTime(v); setIsPlaying(false); setInteractionCount((c) => c + 1); }} min={0} max={tMax} step={tMax / 500} fmt={formatTime} />
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Mesures">
          <div className="space-y-2">
            <Stat label="k(T)" value={`${k.toExponential(2)}`} highlight />
            <Stat label="Demi-vie t₁/₂" value={formatTime(tHalf)} />
            <Stat label="[A](t)" value={`${C.toFixed(4)} mol/L`} />
            <Stat label="Vitesse v" value={`${v.toExponential(2)} mol·L⁻¹·s⁻¹`} />
            <Stat label="Avancement" value={`${(((C0 - C) / C0) * 100).toFixed(1)} %`} />
            <div className="h-px bg-[rgba(30,58,95,0.18)] my-1" />
            <Stat label="Effet +10 K" value={`× ${accelRatio.toFixed(2)}`} />
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Formules">
          <div className="space-y-3">
            <FormulaBox title="Loi d'Arrhenius" variant="highlight">
              k = A · exp(-Ea / RT)
              <div className="mt-2 text-[10px] text-amber-900 font-normal">
                ln(k) = ln(A) − Ea/R · 1/T → tracé linéaire de pente −Ea/R.
              </div>
            </FormulaBox>

            <FormulaBox title={`Ordre ${order} — loi intégrée`} variant="subtle">
              {order === 0 && '[A] = [A]₀ − k·t'}
              {order === 1 && '[A] = [A]₀ · exp(−k·t)'}
              {order === 2 && '1/[A] = 1/[A]₀ + k·t'}
              <div className="mt-2 text-[10px] text-zinc-600 font-normal">
                t₁/₂ = {order === 0 ? '[A]₀/(2k)' : order === 1 ? 'ln(2)/k' : '1/(k·[A]₀)'}
              </div>
            </FormulaBox>
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Théorie" noDivider>
          <div className="space-y-3">
            <CollapsibleSection title="Vitesse de réaction" icon={BookOpen}>
              <p className="mb-2">
                La <strong>vitesse</strong> mesure la disparition d&apos;un réactif (ou l&apos;apparition d&apos;un produit) par unité de temps.
              </p>
              <p className="mb-2">
                Pour A → P : v = −d[A]/dt = k · [A]ⁿ où <strong>n</strong> est l&apos;ordre de la réaction (souvent expérimental).
              </p>
            </CollapsibleSection>

            <CollapsibleSection title="Effet de la température" icon={Lightbulb}>
              <p className="mb-2">
                La constante <strong>k</strong> dépend exponentiellement de T. Une élévation de seulement 10 K peut doubler ou tripler la vitesse.
              </p>
              <p className="mb-2">
                <strong>Ea</strong> est la barrière énergétique : seules les molécules suffisamment énergétiques (au-dessus de Ea) peuvent réagir.
              </p>
              <p className="text-[11px] opacity-60 italic">
                Distribution de Maxwell-Boltzmann : la fraction de molécules avec E ≥ Ea croît rapidement avec T.
              </p>
            </CollapsibleSection>

            <CollapsibleSection title="Catalyse" icon={Sparkles}>
              <p className="mb-2">
                Un <strong>catalyseur</strong> abaisse Ea sans être consommé. Il offre un chemin réactionnel alternatif d&apos;énergie plus basse.
              </p>
              <p className="text-[11px] opacity-60">
                Diviser Ea par 2 multiplie typiquement k par plusieurs ordres de grandeur.
              </p>
            </CollapsibleSection>
          </div>
        </ExperimentSidebar.Section>
      </ExperimentSidebar>

      <main className="flex-1 flex flex-col overflow-auto bg-zinc-50 p-6 gap-4">
        {/* Visualisation moléculaire */}
        <div className="bg-white rounded-lg border border-zinc-200 p-6">
          <div className="text-[9px] font-bold uppercase tracking-[0.25em] text-zinc-400 mb-3">
            <Flame size={12} className="inline mr-1" />
            Population moléculaire — A → produits
          </div>
          <Beaker C={C} C0={C0} T={T} />
        </div>

        {/* Courbe C(t) */}
        <div className="bg-white rounded-lg border border-zinc-200 p-4">
          <div className="text-[9px] font-bold uppercase tracking-[0.25em] text-zinc-400 mb-2">
            Concentration [A](t)
          </div>
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
            {/* Grille */}
            {Array.from({ length: 6 }).map((_, i) => {
              const Ci = (C0 * i) / 5;
              return (
                <g key={i}>
                  <line x1={PAD_L} x2={W - PAD_R} y1={yS(Ci)} y2={yS(Ci)} stroke="#e4e4e7" strokeWidth="0.5" />
                  <text x={PAD_L - 6} y={yS(Ci) + 3} textAnchor="end" fontSize="9" fill="#a1a1aa" fontFamily="monospace">{Ci.toFixed(2)}</text>
                </g>
              );
            })}
            {Array.from({ length: 6 }).map((_, i) => {
              const ti = (tMax * i) / 5;
              return (
                <g key={i}>
                  <line x1={xS(ti)} x2={xS(ti)} y1={PAD_T} y2={H - PAD_B} stroke="#e4e4e7" strokeWidth="0.5" />
                  <text x={xS(ti)} y={H - PAD_B + 14} textAnchor="middle" fontSize="9" fill="#a1a1aa" fontFamily="monospace">{formatTime(ti)}</text>
                </g>
              );
            })}
            <line x1={PAD_L} x2={PAD_L} y1={PAD_T} y2={H - PAD_B} stroke="#71717a" strokeWidth="1" />
            <line x1={PAD_L} x2={W - PAD_R} y1={H - PAD_B} y2={H - PAD_B} stroke="#71717a" strokeWidth="1" />
            <text x={PAD_L - 45} y={PAD_T + 12} fontSize="10" fill="#52525b" fontFamily="monospace">[A]</text>
            <text x={W - PAD_R} y={H - 4} textAnchor="end" fontSize="10" fill="#52525b" fontFamily="monospace">t</text>

            {/* Demi-vie */}
            {tHalf < tMax && (
              <>
                <line x1={xS(tHalf)} x2={xS(tHalf)} y1={PAD_T} y2={H - PAD_B} stroke="#10b981" strokeWidth="1" strokeDasharray="3,3" />
                <line x1={PAD_L} x2={W - PAD_R} y1={yS(C0 / 2)} y2={yS(C0 / 2)} stroke="#10b981" strokeWidth="0.5" strokeDasharray="3,3" opacity="0.5" />
                <text x={xS(tHalf) + 4} y={yS(C0 / 2) - 4} fontSize="9" fill="#10b981" fontFamily="monospace">t₁/₂</text>
              </>
            )}

            <path d={curvePath} fill="none" stroke="#0369a1" strokeWidth="2" />
            {/* Point courant */}
            <circle cx={xS(t)} cy={yS(C)} r="6" fill="#0369a1" stroke="white" strokeWidth="2" />
          </svg>
        </div>

        {/* Arrhenius plot */}
        <div className="bg-white rounded-lg border border-zinc-200 p-4">
          <div className="text-[9px] font-bold uppercase tracking-[0.25em] text-zinc-400 mb-2">
            Tracé d&apos;Arrhenius — ln(k) = ln(A) − (Ea/R) · (1/T)
          </div>
          <svg viewBox={`0 0 ${AW} ${AH}`} className="w-full">
            {/* Grille */}
            {Array.from({ length: 5 }).map((_, i) => {
              const lnki = lnkMin + ((lnkMax - lnkMin) * i) / 4;
              return (
                <g key={i}>
                  <line x1={APAD_L} x2={AW - APAD_R} y1={yA(lnki)} y2={yA(lnki)} stroke="#e4e4e7" strokeWidth="0.5" />
                  <text x={APAD_L - 6} y={yA(lnki) + 3} textAnchor="end" fontSize="9" fill="#a1a1aa" fontFamily="monospace">{lnki.toFixed(1)}</text>
                </g>
              );
            })}
            {Array.from({ length: 6 }).map((_, i) => {
              const invTi = invTMin + ((invTMax - invTMin) * i) / 5;
              return (
                <g key={i}>
                  <line x1={xA(invTi)} x2={xA(invTi)} y1={APAD_T} y2={AH - APAD_B} stroke="#e4e4e7" strokeWidth="0.5" />
                  <text x={xA(invTi)} y={AH - APAD_B + 14} textAnchor="middle" fontSize="9" fill="#a1a1aa" fontFamily="monospace">{invTi.toFixed(2)}</text>
                </g>
              );
            })}
            <line x1={APAD_L} x2={APAD_L} y1={APAD_T} y2={AH - APAD_B} stroke="#71717a" strokeWidth="1" />
            <line x1={APAD_L} x2={AW - APAD_R} y1={AH - APAD_B} y2={AH - APAD_B} stroke="#71717a" strokeWidth="1" />
            <text x={APAD_L - 50} y={APAD_T + 12} fontSize="10" fill="#52525b" fontFamily="monospace">ln(k)</text>
            <text x={AW - APAD_R} y={AH - 4} textAnchor="end" fontSize="10" fill="#52525b" fontFamily="monospace">1000/T (K⁻¹)</text>

            <path d={arrhPath} fill="none" stroke="#0369a1" strokeWidth="2" />
            {/* Point courant */}
            <circle cx={xA(1000 / T)} cy={yA(Math.log(k))} r="6" fill="#dc2626" stroke="white" strokeWidth="2" />
            <text x={xA(1000 / T) + 8} y={yA(Math.log(k)) - 6} fontSize="10" fill="#dc2626" fontFamily="monospace">T = {T} K</text>

            {/* Pente théorique */}
            <text x={AW - APAD_R - 8} y={APAD_T + 14} textAnchor="end" fontSize="9" fill="#52525b" fontFamily="monospace">pente = −Ea/R = {(-Ea * 1000 / R / 1000).toFixed(2)} (×10³)</text>
          </svg>
        </div>
      </main>
    </div>
  );
}

function formatTime(t: number): string {
  if (t < 1e-3) return `${(t * 1e6).toFixed(1)} µs`;
  if (t < 1) return `${(t * 1000).toFixed(1)} ms`;
  if (t < 60) return `${t.toFixed(1)} s`;
  if (t < 3600) return `${(t / 60).toFixed(1)} min`;
  if (t < 86400) return `${(t / 3600).toFixed(1)} h`;
  return `${(t / 86400).toFixed(1)} j`;
}

function Slider({ label, unit, value, setValue, min, max, step, fmt }: { label: string; unit?: string; value: number; setValue: (v: number) => void; min: number; max: number; step: number; fmt: (v: number) => string }) {
  return (
    <div>
      <div className="flex justify-between items-center mb-1.5">
        <label className="text-[10px] font-medium text-zinc-600">{label}</label>
        <span className="text-[11px] font-mono font-bold text-zinc-900">{fmt(value)} {unit}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => setValue(parseFloat(e.target.value))} className="w-full accent-zinc-900" />
    </div>
  );
}

function SliderLog({ label, unit, value, setValue, min, max, fmt }: { label: string; unit?: string; value: number; setValue: (v: number) => void; min: number; max: number; fmt: (v: number) => string }) {
  const logVal = Math.log10(value);
  return (
    <div>
      <div className="flex justify-between items-center mb-1.5">
        <label className="text-[10px] font-medium text-zinc-600">{label}</label>
        <span className="text-[11px] font-mono font-bold text-zinc-900">{fmt(value)} {unit}</span>
      </div>
      <input type="range" min={min} max={max} step={0.1} value={logVal} onChange={(e) => setValue(Math.pow(10, parseFloat(e.target.value)))} className="w-full accent-zinc-900" />
    </div>
  );
}

function Stat({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex justify-between items-center text-[11px]">
      <span className="text-zinc-500">{label}</span>
      <span className={`font-mono font-bold ${highlight ? 'text-emerald-700' : 'text-zinc-900'}`}>{value}</span>
    </div>
  );
}

// Bécher avec particules dont la couleur évolue de A (bleu) à P (vert) selon avancement
function Beaker({ C, C0, T }: { C: number; C0: number; T: number }) {
  const N = 60; // nombre de particules
  const fracA = C / C0;
  // Vitesse moyenne ~ √T (Boltzmann)
  const speed = Math.sqrt(T / 298);
  // Particules pseudo-aléatoires (positions stables, animation par CSS via T)
  const particles = useMemo(() => {
    const arr: { x: number; y: number; r: number; idx: number }[] = [];
    for (let i = 0; i < N; i++) {
      // Distribution uniforme dans le bécher
      const x = 25 + (Math.sin(i * 12.9898) * 10000 % 1) * 270;
      const y = 30 + (Math.sin(i * 78.233) * 10000 % 1) * 90;
      arr.push({ x: ((x % 270) + 270) % 270 + 25, y: ((y % 90) + 90) % 90 + 30, r: 3 + (i % 3), idx: i });
    }
    return arr;
  }, []);

  return (
    <div className="flex items-center gap-6">
      <svg viewBox="0 0 320 160" className="flex-1 max-w-2xl">
        {/* Bécher */}
        <path d="M20,15 L20,140 Q20,150 30,150 L290,150 Q300,150 300,140 L300,15" fill="none" stroke="#52525b" strokeWidth="1.5" />
        <line x1="20" x2="300" y1="15" y2="15" stroke="#52525b" strokeWidth="1.5" />
        <rect x="20" y="20" width="280" height="125" fill="#f0f9ff" opacity="0.5" />

        {/* Thermomètre indicatif */}
        <g transform="translate(305, 30)">
          <rect x="0" y="0" width="8" height="80" fill="white" stroke="#52525b" strokeWidth="0.5" rx="2" />
          <rect x="2" y={2 + (1 - (T - 250) / 250) * 76} width="4" height={(T - 250) / 250 * 76} fill="#dc2626" rx="1" />
          <text x="4" y="92" textAnchor="middle" fontSize="7" fill="#52525b" fontFamily="monospace">{T}K</text>
        </g>

        {/* Particules */}
        {particles.map((p) => {
          const isA = (p.idx / N) < fracA;
          const wiggle = Math.sin(p.idx * 7.3) * speed * 4;
          return (
            <circle
              key={p.idx}
              cx={p.x + wiggle}
              cy={p.y + Math.cos(p.idx * 5.1) * speed * 3}
              r={p.r}
              fill={isA ? '#0369a1' : '#10b981'}
              opacity="0.85"
            >
              <animate
                attributeName="cx"
                values={`${p.x};${p.x + 8 * speed};${p.x - 6 * speed};${p.x}`}
                dur={`${4 / speed}s`}
                repeatCount="indefinite"
              />
              <animate
                attributeName="cy"
                values={`${p.y};${p.y + 5 * speed};${p.y - 7 * speed};${p.y}`}
                dur={`${3 / speed}s`}
                repeatCount="indefinite"
              />
            </circle>
          );
        })}

        {/* Légende */}
        <g transform="translate(25, 158)">
          <circle cx="0" cy="0" r="4" fill="#0369a1" />
          <text x="8" y="3" fontSize="9" fill="#52525b" fontFamily="monospace">A : {(fracA * 100).toFixed(0)}%</text>
          <circle cx="80" cy="0" r="4" fill="#10b981" />
          <text x="88" y="3" fontSize="9" fill="#52525b" fontFamily="monospace">P : {((1 - fracA) * 100).toFixed(0)}%</text>
        </g>
      </svg>
    </div>
  );
}
