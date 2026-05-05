'use client';

import ExperimentSidebar from '@/components/ExperimentSidebar';
import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import FormulaBox from '@/components/pedagogy/FormulaBox';
import { ArrowLeftRight, BookOpen, Lightbulb, Pause, Play, RotateCcw, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

// Réaction simple A ⇌ B (ou A + B ⇌ C selon mode)
type Mode = 'simple' | 'haber';

type Preset = {
  key: string;
  title: string;
  description: string;
  mode: Mode;
  Kc: number; // constante d'équilibre à 298 K
  deltaH: number; // kJ/mol (pour T-dependence via Van't Hoff)
  // Concentrations initiales
  init: number[]; // pour 'simple' : [A0, B0]; pour 'haber' : [N2, H2, NH3]
};

const PRESETS: Preset[] = [
  {
    key: 'balanced',
    title: 'A ⇌ B équilibré',
    description: 'K = 1 — équilibre 50/50 atteint à partir de [A]₀ = 1.',
    mode: 'simple',
    Kc: 1,
    deltaH: -20,
    init: [1.0, 0],
  },
  {
    key: 'forward',
    title: 'A ⇌ B très avancé',
    description: 'K = 25 — produits largement majoritaires.',
    mode: 'simple',
    Kc: 25,
    deltaH: -50,
    init: [1.0, 0],
  },
  {
    key: 'haber',
    title: 'Synthèse de l\'ammoniac',
    description: 'N₂ + 3H₂ ⇌ 2NH₃, exothermique. Le Chatelier : haute P, basse T.',
    mode: 'haber',
    Kc: 0.5,
    deltaH: -92,
    init: [1.0, 3.0, 0],
  },
];

const RGAS = 8.314;

// Van't Hoff : Kc(T) = Kc(T0) · exp(-ΔH/R · (1/T - 1/T0))
function KcAtT(K0: number, deltaH_kJ: number, T: number, T0 = 298): number {
  return K0 * Math.exp(-(deltaH_kJ * 1000) / RGAS * (1 / T - 1 / T0));
}

// Calcul de l'avancement à l'équilibre pour A ⇌ B
// [A]eq = [A]₀ + [B]₀ - x_total où x = avancement
// K = [B]/[A] = ([B]₀ + ξ) / ([A]₀ - ξ) → ξ = (K[A]₀ - [B]₀) / (1 + K)
type EqState = { A: number; B: number; N2: number; H2: number; NH3: number; xi: number };

function equilibriumSimple(A0: number, B0: number, K: number): EqState {
  const xi = (K * A0 - B0) / (1 + K);
  return { A: A0 - xi, B: B0 + xi, N2: 0, H2: 0, NH3: 0, xi };
}

// Pour Haber : N₂ + 3H₂ ⇌ 2NH₃, Kc = [NH₃]² / ([N₂][H₂]³)
// Résolution numérique par bissection sur l'avancement ξ ∈ [-NH3/2, min(N2, H2/3)]
function equilibriumHaber(N2_0: number, H2_0: number, NH3_0: number, K: number): EqState {
  const f = (xi: number) => {
    const N2 = N2_0 - xi;
    const H2 = H2_0 - 3 * xi;
    const NH3 = NH3_0 + 2 * xi;
    if (N2 <= 0 || H2 <= 0 || NH3 < 0) return Number.NaN;
    return (NH3 * NH3) / (N2 * Math.pow(H2, 3)) - K;
  };
  let lo = -NH3_0 / 2 + 1e-8;
  let hi = Math.min(N2_0, H2_0 / 3) - 1e-8;
  if (lo >= hi) return { A: 0, B: 0, N2: N2_0, H2: H2_0, NH3: NH3_0, xi: 0 };
  // Bissection
  let flo = f(lo);
  let fhi = f(hi);
  if (Number.isNaN(flo) || Number.isNaN(fhi) || flo * fhi > 0) {
    // Pas de changement de signe : on prend l'extrême le plus proche
    return { A: 0, B: 0, N2: N2_0, H2: H2_0, NH3: NH3_0, xi: 0 };
  }
  for (let i = 0; i < 80; i++) {
    const mid = 0.5 * (lo + hi);
    const fm = f(mid);
    if (Number.isNaN(fm)) break;
    if (fm * flo < 0) {
      hi = mid;
      fhi = fm;
    } else {
      lo = mid;
      flo = fm;
    }
  }
  const xi = 0.5 * (lo + hi);
  return { A: 0, B: 0, N2: N2_0 - xi, H2: H2_0 - 3 * xi, NH3: NH3_0 + 2 * xi, xi };
}

export default function EquilibriumPage() {
  const [mode, setMode] = useState<Mode>('simple');
  const [K298, setK298] = useState(2.0);
  const [deltaH, setDeltaH] = useState(-30);
  const [T, setT] = useState(298);
  // Concentrations initiales / actuelles
  const [A0, setA0] = useState(1.0);
  const [B0, setB0] = useState(0);
  const [N2_0, setN2_0] = useState(1.0);
  const [H2_0, setH2_0] = useState(3.0);
  const [NH3_0, setNH3_0] = useState(0);
  // Variables d'état (concentrations actuelles, animées vers l'équilibre)
  const [A, setA] = useState(1.0);
  const [B, setB] = useState(0);
  const [N2, setN2] = useState(1.0);
  const [H2, setH2] = useState(3.0);
  const [NH3, setNH3] = useState(0);
  const [history, setHistory] = useState<{ t: number; vals: number[] }[]>([{ t: 0, vals: [1, 0] }]);
  const [tElapsed, setTElapsed] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [interactionCount, setInteractionCount] = useState(0);

  const K = useMemo(() => KcAtT(K298, deltaH, T), [K298, deltaH, T]);

  // Équilibre théorique
  const eq = useMemo(() => {
    if (mode === 'simple') return equilibriumSimple(A, B, K);
    const r = equilibriumHaber(N2, H2, NH3, K);
    return { ...r };
  }, [mode, A, B, N2, H2, NH3, K]);

  // Quotient réactionnel Q
  const Q = useMemo(() => {
    if (mode === 'simple') return A === 0 ? Infinity : B / A;
    return (NH3 * NH3) / (N2 * Math.pow(H2, 3) || 1e-12);
  }, [mode, A, B, N2, H2, NH3]);

  // Animation : approche exponentielle vers l'équilibre
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const stateRef = useRef({ A, B, N2, H2, NH3, mode, eq, tElapsed });
  stateRef.current = { A, B, N2, H2, NH3, mode, eq, tElapsed };

  useEffect(() => {
    if (!isPlaying) {
      lastTimeRef.current = null;
      return;
    }
    const tau = 2.5; // s, constante de relaxation cinétique
    const loop = (rt: number) => {
      if (lastTimeRef.current === null) lastTimeRef.current = rt;
      const dt = (rt - lastTimeRef.current) / 1000;
      lastTimeRef.current = rt;
      const s = stateRef.current;
      const factor = 1 - Math.exp(-dt / tau);
      if (s.mode === 'simple') {
        const eqS = equilibriumSimple(s.A, s.B, K);
        const newA = s.A + (eqS.A - s.A) * factor;
        const newB = s.B + (eqS.B - s.B) * factor;
        setA(newA);
        setB(newB);
        const newT = s.tElapsed + dt;
        setTElapsed(newT);
        setHistory((h) => [...h, { t: newT, vals: [newA, newB] }].slice(-300));
        // Stop si proche de l'équilibre
        if (Math.abs(eqS.A - newA) < 1e-4 && Math.abs(eqS.B - newB) < 1e-4) {
          setIsPlaying(false);
          return;
        }
      } else {
        const eqH = equilibriumHaber(s.N2, s.H2, s.NH3, K);
        const newN2 = s.N2 + (eqH.N2 - s.N2) * factor;
        const newH2 = s.H2 + (eqH.H2 - s.H2) * factor;
        const newNH3 = s.NH3 + (eqH.NH3 - s.NH3) * factor;
        setN2(newN2);
        setH2(newH2);
        setNH3(newNH3);
        const newT = s.tElapsed + dt;
        setTElapsed(newT);
        setHistory((h) => [...h, { t: newT, vals: [newN2, newH2, newNH3] }].slice(-300));
        if (
          Math.abs(eqH.N2 - newN2) < 1e-4 &&
          Math.abs(eqH.H2 - newH2) < 1e-4 &&
          Math.abs(eqH.NH3 - newNH3) < 1e-4
        ) {
          setIsPlaying(false);
          return;
        }
      }
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => { if (rafRef.current !== null) cancelAnimationFrame(rafRef.current); };
  }, [isPlaying, K]);

  const applyPreset = (p: Preset) => {
    setMode(p.mode);
    setK298(p.Kc);
    setDeltaH(p.deltaH);
    setT(298);
    if (p.mode === 'simple') {
      setA0(p.init[0]); setB0(p.init[1]);
      setA(p.init[0]); setB(p.init[1]);
      setHistory([{ t: 0, vals: [p.init[0], p.init[1]] }]);
    } else {
      setN2_0(p.init[0]); setH2_0(p.init[1]); setNH3_0(p.init[2]);
      setN2(p.init[0]); setH2(p.init[1]); setNH3(p.init[2]);
      setHistory([{ t: 0, vals: [p.init[0], p.init[1], p.init[2]] }]);
    }
    setTElapsed(0);
    setIsPlaying(false);
    setInteractionCount((c) => c + 1);
  };

  const reset = useCallback(() => {
    if (mode === 'simple') {
      setA(A0); setB(B0);
      setHistory([{ t: 0, vals: [A0, B0] }]);
    } else {
      setN2(N2_0); setH2(H2_0); setNH3(NH3_0);
      setHistory([{ t: 0, vals: [N2_0, H2_0, NH3_0] }]);
    }
    setTElapsed(0);
    setIsPlaying(false);
  }, [mode, A0, B0, N2_0, H2_0, NH3_0]);

  // Perturbations Le Chatelier
  const perturb = (which: string) => {
    setInteractionCount((c) => c + 1);
    if (mode === 'simple') {
      if (which === '+A') setA((v) => v + 0.5);
      if (which === '-B') setB((v) => Math.max(0, v - 0.3));
    } else {
      if (which === '+N2') setN2((v) => v + 0.5);
      if (which === '+H2') setH2((v) => v + 1.0);
      if (which === '-NH3') setNH3((v) => Math.max(0, v - 0.3));
    }
  };

  const feedback = useMemo(() => {
    if (interactionCount === 0) {
      return { emoji: '👋', text: 'Lancez la simulation pour observer l\'évolution vers l\'équilibre.' };
    }
    if (Math.abs(Q - K) < 0.01) {
      return { emoji: '⚖️', text: `Système à l'équilibre : Q = K = ${K.toFixed(3)}.` };
    }
    if (Q < K) {
      return { emoji: '➡️', text: `Q = ${Q.toFixed(3)} < K = ${K.toFixed(3)} — la réaction évolue dans le sens direct (formation de produits).` };
    }
    return { emoji: '⬅️', text: `Q = ${Q.toFixed(3)} > K = ${K.toFixed(3)} — la réaction évolue dans le sens inverse (formation de réactifs).` };
  }, [interactionCount, Q, K]);

  // Geometry pour la courbe
  const W = 720;
  const H = 280;
  const PAD_L = 50;
  const PAD_R = 20;
  const PAD_T = 20;
  const PAD_B = 36;
  const cMax = mode === 'simple' ? Math.max(A0 + B0, A + B, 2) * 1.1 : Math.max(H2_0, H2 + 1, 4) * 1.1;
  const tWindow = Math.max(10, tElapsed * 1.2);
  const xS = (ti: number) => PAD_L + (ti / tWindow) * (W - PAD_L - PAD_R);
  const yS = (Ci: number) => PAD_T + (1 - Ci / cMax) * (H - PAD_T - PAD_B);

  const series = useMemo(() => {
    if (mode === 'simple') {
      return [
        { name: '[A]', color: '#0369a1', idx: 0 },
        { name: '[B]', color: '#10b981', idx: 1 },
      ];
    }
    return [
      { name: '[N₂]', color: '#0369a1', idx: 0 },
      { name: '[H₂]', color: '#a16207', idx: 1 },
      { name: '[NH₃]', color: '#10b981', idx: 2 },
    ];
  }, [mode]);

  const seriesPaths = useMemo(() => series.map((s) => ({
    ...s,
    d: history.map((h, i) => `${i === 0 ? 'M' : 'L'}${xS(h.t).toFixed(1)},${yS(h.vals[s.idx] ?? 0).toFixed(1)}`).join(' '),
  })), [history, series, tWindow, cMax]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="flex h-full bg-[#fefefe] font-sans overflow-hidden select-none text-zinc-900">
      <ExperimentSidebar
        title="Équilibre Chimique"
        storageKey="equilibrium"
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
            Phys.-Chimie · PHY·02
          </div>
          <p className="text-[11px] opacity-70 leading-relaxed">
            Loi d&apos;action de masse, Kc et principe de Le Chatelier.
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
              {isPlaying ? 'Pause' : 'Évoluer'}
            </button>
            <button onClick={reset} className="px-3 py-2 border border-[rgba(30,58,95,0.25)] hover:bg-[rgba(30,58,95,0.06)] transition-colors">
              <RotateCcw size={14} />
            </button>
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Réaction">
          <div className="grid grid-cols-2 gap-1.5">
            <button
              onClick={() => { setMode('simple'); reset(); }}
              className={`px-2 py-2 text-[10px] border transition-colors ${mode === 'simple' ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)]' : 'border-[rgba(30,58,95,0.25)] hover:bg-[rgba(30,58,95,0.06)]'}`}
            >
              <div className="uppercase tracking-wider" style={{ fontWeight: 700 }}>A ⇌ B</div>
            </button>
            <button
              onClick={() => { setMode('haber'); reset(); }}
              className={`px-2 py-2 text-[10px] border transition-colors ${mode === 'haber' ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)]' : 'border-[rgba(30,58,95,0.25)] hover:bg-[rgba(30,58,95,0.06)]'}`}
            >
              <div className="uppercase tracking-wider" style={{ fontWeight: 700 }}>N₂ + 3H₂ ⇌ 2NH₃</div>
            </button>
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
            <SliderLog label="K (à 298 K)" value={K298} setValue={(v) => { setK298(v); }} min={-3} max={3} fmt={(v) => v.toFixed(3)} />
            <Slider label="ΔH" unit="kJ/mol" value={deltaH} setValue={(v) => setDeltaH(v)} min={-200} max={200} step={5} fmt={(v) => v.toFixed(0)} />
            <Slider label="Température T" unit="K" value={T} setValue={(v) => setT(v)} min={250} max={800} step={5} fmt={(v) => `${v.toFixed(0)} (${(v - 273).toFixed(0)}°C)`} />
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Perturbations">
          <div className="grid grid-cols-2 gap-1.5">
            {mode === 'simple' ? (
              <>
                <button onClick={() => perturb('+A')} className="px-2 py-2 text-[10px] border border-[rgba(30,58,95,0.25)] hover:bg-[rgba(30,58,95,0.06)] font-mono">+ 0,5 [A]</button>
                <button onClick={() => perturb('-B')} className="px-2 py-2 text-[10px] border border-[rgba(30,58,95,0.25)] hover:bg-[rgba(30,58,95,0.06)] font-mono">− 0,3 [B]</button>
              </>
            ) : (
              <>
                <button onClick={() => perturb('+N2')} className="px-2 py-2 text-[10px] border border-[rgba(30,58,95,0.25)] hover:bg-[rgba(30,58,95,0.06)] font-mono">+ 0,5 [N₂]</button>
                <button onClick={() => perturb('+H2')} className="px-2 py-2 text-[10px] border border-[rgba(30,58,95,0.25)] hover:bg-[rgba(30,58,95,0.06)] font-mono">+ 1,0 [H₂]</button>
                <button onClick={() => perturb('-NH3')} className="px-2 py-2 text-[10px] border border-[rgba(30,58,95,0.25)] hover:bg-[rgba(30,58,95,0.06)] font-mono col-span-2">− 0,3 [NH₃]</button>
              </>
            )}
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Mesures">
          <div className="space-y-2">
            <Stat label="K(T)" value={K.toExponential(3)} highlight />
            <Stat label="Quotient Q" value={Number.isFinite(Q) ? Q.toExponential(3) : '∞'} />
            <Stat label="Q vs K" value={Math.abs(Q - K) < 0.01 * K ? '≈' : Q < K ? 'Q < K (→)' : 'Q > K (←)'} />
            <div className="h-px bg-[rgba(30,58,95,0.18)] my-1" />
            {mode === 'simple' ? (
              <>
                <Stat label="[A]" value={`${A.toFixed(4)} mol/L`} />
                <Stat label="[B]" value={`${B.toFixed(4)} mol/L`} />
                <Stat label="[A]eq" value={`${eq.A.toFixed(4)} mol/L`} />
                <Stat label="[B]eq" value={`${eq.B.toFixed(4)} mol/L`} />
              </>
            ) : (
              <>
                <Stat label="[N₂]" value={`${N2.toFixed(4)} mol/L`} />
                <Stat label="[H₂]" value={`${H2.toFixed(4)} mol/L`} />
                <Stat label="[NH₃]" value={`${NH3.toFixed(4)} mol/L`} />
              </>
            )}
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Formules">
          <div className="space-y-3">
            <FormulaBox title="Loi d'action de masse" variant="highlight">
              {mode === 'simple' ? 'Kc = [B] / [A]' : 'Kc = [NH₃]² / ([N₂] · [H₂]³)'}
              <div className="mt-2 text-[10px] text-amber-900 font-normal">
                À l&apos;équilibre, Q = K. Si Q ≠ K, le système évolue jusqu&apos;à l&apos;atteindre.
              </div>
            </FormulaBox>

            <FormulaBox title="Van't Hoff (effet de T)" variant="subtle">
              ln(K₂/K₁) = −ΔH/R · (1/T₂ − 1/T₁)
              <div className="mt-2 text-[10px] text-zinc-600 font-normal">
                ΔH &lt; 0 (exothermique) : K diminue quand T augmente.
                ΔH &gt; 0 (endothermique) : K augmente avec T.
              </div>
            </FormulaBox>
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Théorie" noDivider>
          <div className="space-y-3">
            <CollapsibleSection title="Équilibre dynamique" icon={BookOpen}>
              <p className="mb-2">
                Un équilibre chimique est <strong>dynamique</strong> : les réactions directe et inverse se produisent simultanément à la même vitesse.
              </p>
              <p className="text-[11px] opacity-60 italic">
                Macroscopiquement, les concentrations restent constantes — mais à l&apos;échelle moléculaire, ça réagit dans les deux sens.
              </p>
            </CollapsibleSection>

            <CollapsibleSection title="Principe de Le Chatelier" icon={Lightbulb}>
              <p className="mb-2">
                Si l&apos;on perturbe un système à l&apos;équilibre, il évolue dans le sens qui s&apos;oppose à la perturbation.
              </p>
              <ul className="list-disc list-inside space-y-1 text-[11px]">
                <li>Ajout d&apos;un réactif → consommation (sens direct)</li>
                <li>Retrait d&apos;un produit → production (sens direct)</li>
                <li>Augmentation de T → sens endothermique</li>
                <li>Augmentation de P → sens diminuant le nombre de moles gazeuses</li>
              </ul>
            </CollapsibleSection>

            <CollapsibleSection title="Procédé Haber-Bosch" icon={Sparkles}>
              <p className="mb-2">
                N₂ + 3H₂ ⇌ 2NH₃ (ΔH = −92 kJ/mol). Compromis industriel :
              </p>
              <ul className="list-disc list-inside space-y-1 text-[11px]">
                <li>Haute P (200 bar) : favorise NH₃ (4 → 2 moles)</li>
                <li>Modérée T (450 °C) : compromis entre K élevé (T basse) et cinétique acceptable</li>
                <li>Catalyseur Fe : abaisse Ea sans déplacer l&apos;équilibre</li>
              </ul>
            </CollapsibleSection>
          </div>
        </ExperimentSidebar.Section>
      </ExperimentSidebar>

      <main className="flex-1 flex flex-col overflow-auto bg-zinc-50 p-6 gap-4">
        {/* Visualisation des concentrations */}
        <div className="bg-white rounded-lg border border-zinc-200 p-6">
          <div className="text-[9px] font-bold uppercase tracking-[0.25em] text-zinc-400 mb-3">
            <ArrowLeftRight size={12} className="inline mr-1" />
            État du système
          </div>
          <div className="flex items-end gap-4 justify-center h-40">
            {(mode === 'simple'
              ? [
                  { label: '[A]', value: A, eq: eq.A, color: '#0369a1' },
                  { label: '[B]', value: B, eq: eq.B, color: '#10b981' },
                ]
              : [
                  { label: '[N₂]', value: N2, eq: eq.N2 ?? 0, color: '#0369a1' },
                  { label: '[H₂]', value: H2, eq: eq.H2 ?? 0, color: '#a16207' },
                  { label: '[NH₃]', value: NH3, eq: eq.NH3 ?? 0, color: '#10b981' },
                ]
            ).map((b) => {
              const maxV = Math.max(b.value, b.eq, 1);
              const refMax = Math.max(...(mode === 'simple' ? [A, B, eq.A, eq.B, 1] : [N2, H2, NH3, eq.N2 ?? 0, eq.H2 ?? 0, eq.NH3 ?? 0, 1])); // eslint-disable-line @typescript-eslint/no-unused-vars
              const h = Math.max(2, (b.value / refMax) * 130);
              const heq = Math.max(2, (b.eq / refMax) * 130);
              return (
                <div key={b.label} className="flex flex-col items-center w-24">
                  <div className="relative w-20 h-32 flex items-end">
                    {/* Marqueur d'équilibre */}
                    <div className="absolute right-0 left-0" style={{ bottom: heq, height: 2, backgroundColor: b.color, opacity: 0.4, borderTop: '1px dashed' }} />
                    {/* Barre courante */}
                    <div className="w-full transition-all duration-200 rounded-t-md" style={{ height: h, backgroundColor: b.color, opacity: 0.85 }} />
                  </div>
                  <div className="text-[10px] font-mono font-bold mt-1" style={{ color: b.color }}>{b.label}</div>
                  <div className="text-[9px] font-mono text-zinc-500">{b.value.toFixed(3)}</div>
                  <div className="text-[8px] font-mono text-zinc-400">eq: {b.eq.toFixed(3)}</div>
                </div>
              );
            })}
          </div>
          <div className="text-[9px] text-zinc-400 mt-2 text-center">Lignes pointillées : valeurs à l&apos;équilibre selon Kc</div>
        </div>

        {/* Courbe historique */}
        <div className="bg-white rounded-lg border border-zinc-200 p-4">
          <div className="text-[9px] font-bold uppercase tracking-[0.25em] text-zinc-400 mb-2">
            Évolution temporelle des concentrations
          </div>
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
            {Array.from({ length: 5 }).map((_, i) => {
              const Ci = (cMax * i) / 4;
              return (
                <g key={i}>
                  <line x1={PAD_L} x2={W - PAD_R} y1={yS(Ci)} y2={yS(Ci)} stroke="#e4e4e7" strokeWidth="0.5" />
                  <text x={PAD_L - 6} y={yS(Ci) + 3} textAnchor="end" fontSize="9" fill="#a1a1aa" fontFamily="monospace">{Ci.toFixed(2)}</text>
                </g>
              );
            })}
            {Array.from({ length: 6 }).map((_, i) => {
              const ti = (tWindow * i) / 5;
              return (
                <g key={i}>
                  <line x1={xS(ti)} x2={xS(ti)} y1={PAD_T} y2={H - PAD_B} stroke="#e4e4e7" strokeWidth="0.5" />
                  <text x={xS(ti)} y={H - PAD_B + 14} textAnchor="middle" fontSize="9" fill="#a1a1aa" fontFamily="monospace">{ti.toFixed(1)}s</text>
                </g>
              );
            })}
            <line x1={PAD_L} x2={PAD_L} y1={PAD_T} y2={H - PAD_B} stroke="#71717a" strokeWidth="1" />
            <line x1={PAD_L} x2={W - PAD_R} y1={H - PAD_B} y2={H - PAD_B} stroke="#71717a" strokeWidth="1" />
            <text x={PAD_L - 35} y={PAD_T + 12} fontSize="10" fill="#52525b" fontFamily="monospace">[X]</text>
            <text x={W - PAD_R} y={H - 4} textAnchor="end" fontSize="10" fill="#52525b" fontFamily="monospace">t (s)</text>

            {seriesPaths.map((s) => (
              <g key={s.name}>
                <path d={s.d} fill="none" stroke={s.color} strokeWidth="2" />
              </g>
            ))}
            {/* Légende */}
            <g transform={`translate(${PAD_L + 10}, ${PAD_T + 14})`}>
              {series.map((s, i) => (
                <g key={s.name} transform={`translate(${i * 80}, 0)`}>
                  <line x1="0" x2="14" y1="0" y2="0" stroke={s.color} strokeWidth="2" />
                  <text x="18" y="3" fontSize="10" fill="#52525b" fontFamily="monospace">{s.name}</text>
                </g>
              ))}
            </g>
          </svg>
        </div>
      </main>
    </div>
  );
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

function SliderLog({ label, value, setValue, min, max, fmt }: { label: string; value: number; setValue: (v: number) => void; min: number; max: number; fmt: (v: number) => string }) {
  const logVal = Math.log10(Math.max(value, 1e-10));
  return (
    <div>
      <div className="flex justify-between items-center mb-1.5">
        <label className="text-[10px] font-medium text-zinc-600">{label} <span className="text-[9px] text-zinc-400">(log)</span></label>
        <span className="text-[11px] font-mono font-bold text-zinc-900">{fmt(value)}</span>
      </div>
      <input type="range" min={min} max={max} step={0.05} value={logVal} onChange={(e) => setValue(Math.pow(10, parseFloat(e.target.value)))} className="w-full accent-zinc-900" />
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
