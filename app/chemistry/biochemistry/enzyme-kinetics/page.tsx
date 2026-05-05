'use client';

import ExperimentSidebar from '@/components/ExperimentSidebar';
import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import FormulaBox from '@/components/pedagogy/FormulaBox';
import { Activity, BookOpen, Lightbulb, RotateCcw, Sparkles } from 'lucide-react';
import Link from 'next/link';
import React, { useCallback, useMemo, useState } from 'react';

type InhibitionMode = 'none' | 'competitive' | 'noncompetitive' | 'uncompetitive';

const INHIBITION_LABELS: Record<InhibitionMode, { label: string; description: string }> = {
  none: { label: 'Aucune', description: 'Cinétique michaelienne classique' },
  competitive: { label: 'Compétitive', description: 'L\'inhibiteur se lie au site actif. Km augmente, Vmax inchangé.' },
  noncompetitive: { label: 'Non-compétitive', description: 'Liaison sur site allostérique. Vmax diminue, Km inchangé.' },
  uncompetitive: { label: 'Incompétitive', description: 'Se lie uniquement au complexe ES. Vmax et Km diminuent (ratio constant).' },
};

type Preset = {
  key: string;
  title: string;
  description: string;
  Vmax: number;
  Km: number;
};

const PRESETS: Preset[] = [
  { key: 'hexokinase', title: 'Hexokinase (glucose)', description: 'Km ≈ 0,1 mM — forte affinité pour le glucose physiologique.', Vmax: 100, Km: 0.1 },
  { key: 'glucokinase', title: 'Glucokinase (foie)', description: 'Km ≈ 10 mM — capteur de glycémie élevée.', Vmax: 100, Km: 10 },
  { key: 'catalase', title: 'Catalase (H₂O₂)', description: 'kcat extrêmement élevé : ~10⁷ s⁻¹.', Vmax: 1000, Km: 25 },
];

// v = Vmax · [S] / (Km + [S]) avec corrections d'inhibition
function rateMM(S: number, Vmax: number, Km: number, I: number, Ki: number, mode: InhibitionMode): number {
  const alpha = 1 + I / Ki; // facteur d'inhibition
  let VmaxApp = Vmax;
  let KmApp = Km;
  if (mode === 'competitive') KmApp = Km * alpha;
  else if (mode === 'noncompetitive') VmaxApp = Vmax / alpha;
  else if (mode === 'uncompetitive') {
    VmaxApp = Vmax / alpha;
    KmApp = Km / alpha;
  }
  return (VmaxApp * S) / (KmApp + S);
}

export default function EnzymeKineticsPage() {
  const [Vmax, setVmax] = useState(100);
  const [Km, setKm] = useState(2.0);
  const [S, setS] = useState(2.0);
  const [I, setI] = useState(0);
  const [Ki, setKi] = useState(2.0);
  const [mode, setMode] = useState<InhibitionMode>('none');
  const [interactionCount, setInteractionCount] = useState(0);

  const v = useMemo(() => rateMM(S, Vmax, Km, I, Ki, mode), [S, Vmax, Km, I, Ki, mode]);

  // Apparent Vmax & Km
  const alpha = 1 + I / Ki;
  const { VmaxApp, KmApp } = useMemo(() => {
    if (mode === 'none' || I === 0) return { VmaxApp: Vmax, KmApp: Km };
    if (mode === 'competitive') return { VmaxApp: Vmax, KmApp: Km * alpha };
    if (mode === 'noncompetitive') return { VmaxApp: Vmax / alpha, KmApp: Km };
    return { VmaxApp: Vmax / alpha, KmApp: Km / alpha };
  }, [mode, I, Vmax, Km, alpha]);

  // Courbe Michaelis-Menten
  const Smax = useMemo(() => Math.max(10 * Km, 5 * KmApp, 20), [Km, KmApp]);
  const mmCurves = useMemo(() => {
    const N = 200;
    const noInh: { S: number; v: number }[] = [];
    const withInh: { S: number; v: number }[] = [];
    for (let i = 0; i <= N; i++) {
      const Si = (i / N) * Smax;
      noInh.push({ S: Si, v: rateMM(Si, Vmax, Km, 0, Ki, 'none') });
      withInh.push({ S: Si, v: rateMM(Si, Vmax, Km, I, Ki, mode) });
    }
    return { noInh, withInh };
  }, [Vmax, Km, I, Ki, mode, Smax]);

  // Lineweaver-Burk : 1/v vs 1/S
  const lbCurves = useMemo(() => {
    const N = 80;
    const Smin = Smax / 30;
    const noInh: { x: number; y: number }[] = [];
    const withInh: { x: number; y: number }[] = [];
    for (let i = 0; i <= N; i++) {
      const Si = Smin + (i / N) * (Smax - Smin);
      noInh.push({ x: 1 / Si, y: 1 / rateMM(Si, Vmax, Km, 0, Ki, 'none') });
      withInh.push({ x: 1 / Si, y: 1 / rateMM(Si, Vmax, Km, I, Ki, mode) });
    }
    return { noInh, withInh };
  }, [Vmax, Km, I, Ki, mode, Smax]);

  const applyPreset = (p: Preset) => {
    setVmax(p.Vmax);
    setKm(p.Km);
    setS(p.Km * 2);
    setI(0);
    setMode('none');
    setInteractionCount((c) => c + 1);
  };

  const reset = useCallback(() => { setI(0); setMode('none'); }, []);

  // Geometry
  const W = 720;
  const H = 280;
  const PAD_L = 60;
  const PAD_R = 30;
  const PAD_T = 25;
  const PAD_B = 36;
  const vMaxPlot = Math.max(Vmax, VmaxApp) * 1.15;
  const xS = (Si: number) => PAD_L + (Si / Smax) * (W - PAD_L - PAD_R);
  const yV = (vi: number) => PAD_T + (1 - vi / vMaxPlot) * (H - PAD_T - PAD_B);
  const noInhPath = useMemo(() => mmCurves.noInh.map((p, i) => `${i === 0 ? 'M' : 'L'}${xS(p.S).toFixed(1)},${yV(p.v).toFixed(1)}`).join(' '), [mmCurves.noInh, Smax, vMaxPlot]); // eslint-disable-line react-hooks/exhaustive-deps
  const withInhPath = useMemo(() => mmCurves.withInh.map((p, i) => `${i === 0 ? 'M' : 'L'}${xS(p.S).toFixed(1)},${yV(p.v).toFixed(1)}`).join(' '), [mmCurves.withInh, Smax, vMaxPlot]); // eslint-disable-line react-hooks/exhaustive-deps

  // Lineweaver-Burk geometry
  const LW = 720;
  const LH = 240;
  const LPAD_L = 60;
  const LPAD_R = 30;
  const LPAD_T = 25;
  const LPAD_B = 36;
  const xMin = 0;
  const xMax = Math.max(...lbCurves.noInh.map((p) => p.x), ...lbCurves.withInh.map((p) => p.x));
  const yMax = Math.max(...lbCurves.noInh.map((p) => p.y), ...lbCurves.withInh.map((p) => p.y));
  const xLB = (x: number) => LPAD_L + ((x - xMin) / (xMax - xMin)) * (LW - LPAD_L - LPAD_R);
  const yLB = (y: number) => LPAD_T + (1 - y / yMax) * (LH - LPAD_T - LPAD_B);
  const lbNoInh = useMemo(() => lbCurves.noInh.map((p, i) => `${i === 0 ? 'M' : 'L'}${xLB(p.x).toFixed(1)},${yLB(p.y).toFixed(1)}`).join(' '), [lbCurves.noInh, xMax, yMax]); // eslint-disable-line react-hooks/exhaustive-deps
  const lbWithInh = useMemo(() => lbCurves.withInh.map((p, i) => `${i === 0 ? 'M' : 'L'}${xLB(p.x).toFixed(1)},${yLB(p.y).toFixed(1)}`).join(' '), [lbCurves.withInh, xMax, yMax]); // eslint-disable-line react-hooks/exhaustive-deps

  const feedback = useMemo(() => {
    if (interactionCount === 0) {
      return { emoji: '👋', text: 'Faites varier [S] pour observer la saturation enzymatique.' };
    }
    if (S < Km / 5) {
      return { emoji: '📉', text: `[S] << Km : régime linéaire, v ≈ (Vmax/Km)·[S]. v actuelle = ${v.toFixed(1)}.` };
    }
    if (S > 5 * Km) {
      return { emoji: '📈', text: `[S] >> Km : saturation, v ≈ Vmax = ${VmaxApp.toFixed(1)}.` };
    }
    return { emoji: '⚗️', text: `Régime intermédiaire : v = ${v.toFixed(1)} = ${((v / VmaxApp) * 100).toFixed(0)} % de Vmax.` };
  }, [interactionCount, S, Km, v, VmaxApp]);

  return (
    <div className="flex h-full bg-[#fefefe] font-sans overflow-hidden select-none text-zinc-900">
      <ExperimentSidebar
        title="Cinétique Enzymatique"
        storageKey="enzyme-kinetics"
        defaultWidth={340}
        minWidth={280}
        maxWidth={520}
      >
        <ExperimentSidebar.Section>
          <div className="flex items-center space-x-2 text-[9px] uppercase tracking-[0.25em] opacity-60 mb-2" style={{ fontWeight: 700 }}>
            <Link href="/chemistry" className="hover:opacity-100 transition-opacity">Chimie</Link>
            <span>/</span>
            <Link href="/chemistry/biochemistry" className="hover:opacity-100 transition-opacity">Biochimie</Link>
          </div>
          <div className="text-[9px] font-mono font-bold uppercase tracking-[0.25em] opacity-60 mb-1">
            Biochimie · BIO·01
          </div>
          <p className="text-[11px] opacity-70 leading-relaxed">
            Michaelis-Menten et inhibitions.
          </p>
          <div className="mt-3 p-3 rounded-lg border border-emerald-100 bg-emerald-50/60">
            <div className="flex items-start gap-2">
              <span className="text-base leading-none mt-0.5">{feedback.emoji}</span>
              <p className="text-[11px] leading-relaxed text-emerald-900">{feedback.text}</p>
            </div>
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Contrôles">
          <button
            onClick={reset}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 border border-[rgba(30,58,95,0.25)] hover:bg-[rgba(30,58,95,0.06)] transition-colors text-[11px] font-bold uppercase tracking-wider"
          >
            <RotateCcw size={14} /> Retirer l&apos;inhibiteur
          </button>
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
            <Slider label="Vmax" unit="µmol/min" value={Vmax} setValue={(v) => { setVmax(v); setInteractionCount((c) => c + 1); }} min={10} max={200} step={5} fmt={(v) => v.toFixed(0)} />
            <Slider label="Km" unit="mM" value={Km} setValue={(v) => { setKm(v); setInteractionCount((c) => c + 1); }} min={0.1} max={20} step={0.1} fmt={(v) => v.toFixed(2)} />
            <Slider label="[S]" unit="mM" value={S} setValue={(v) => { setS(v); setInteractionCount((c) => c + 1); }} min={0} max={Smax} step={Smax / 200} fmt={(v) => v.toFixed(2)} />
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Inhibition">
          <div className="grid grid-cols-2 gap-1.5 mb-3">
            {(Object.keys(INHIBITION_LABELS) as InhibitionMode[]).map((m) => (
              <button
                key={m}
                onClick={() => { setMode(m); setInteractionCount((c) => c + 1); }}
                className={`px-2 py-2 text-[10px] border transition-colors ${mode === m ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)]' : 'border-[rgba(30,58,95,0.25)] hover:bg-[rgba(30,58,95,0.06)]'}`}
              >
                <div className="uppercase tracking-wider" style={{ fontWeight: 700 }}>{INHIBITION_LABELS[m].label}</div>
              </button>
            ))}
          </div>
          {mode !== 'none' && (
            <p className="text-[10px] opacity-70 mb-3 leading-relaxed">{INHIBITION_LABELS[mode].description}</p>
          )}
          {mode !== 'none' && (
            <div className="space-y-3">
              <Slider label="[I]" unit="mM" value={I} setValue={(v) => setI(v)} min={0} max={20} step={0.1} fmt={(v) => v.toFixed(2)} />
              <Slider label="Ki" unit="mM" value={Ki} setValue={(v) => setKi(v)} min={0.1} max={10} step={0.1} fmt={(v) => v.toFixed(2)} />
            </div>
          )}
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Mesures">
          <div className="space-y-2">
            <Stat label="v" value={`${v.toFixed(2)} µmol/min`} highlight />
            <Stat label="v/Vmax" value={`${((v / VmaxApp) * 100).toFixed(1)} %`} />
            <div className="h-px bg-[rgba(30,58,95,0.18)] my-1" />
            <Stat label="Vmax (réel)" value={Vmax.toFixed(0)} />
            <Stat label="Vmax apparent" value={VmaxApp.toFixed(1)} highlight={mode !== 'none' && I > 0} />
            <Stat label="Km (réel)" value={Km.toFixed(2)} />
            <Stat label="Km apparent" value={KmApp.toFixed(2)} highlight={mode !== 'none' && I > 0} />
            <Stat label="Efficacité kcat/Km" value={(Vmax / Km).toFixed(2)} />
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Formules">
          <div className="space-y-3">
            <FormulaBox title="Équation de Michaelis-Menten" variant="highlight">
              v = Vmax · [S] / (Km + [S])
              <div className="mt-2 text-[10px] text-amber-900 font-normal">
                <strong>Km</strong> = [S] pour laquelle v = Vmax/2 → mesure de l&apos;affinité.
              </div>
            </FormulaBox>

            <FormulaBox title="Lineweaver-Burk" variant="subtle">
              1/v = (Km/Vmax)·(1/[S]) + 1/Vmax
              <div className="mt-2 text-[10px] text-zinc-600 font-normal">
                Tracé linéaire : ordonnée à l&apos;origine = 1/Vmax, abscisse à l&apos;origine = −1/Km.
              </div>
            </FormulaBox>
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Théorie" noDivider>
          <div className="space-y-3">
            <CollapsibleSection title="Mécanisme enzymatique" icon={BookOpen}>
              <p className="mb-2">
                Hypothèse de Michaelis-Menten : E + S ⇌ ES → E + P, avec étape de formation rapide et libération limitante.
              </p>
              <div className="font-mono text-[10px] bg-zinc-50 p-2 rounded border border-zinc-200 my-2 text-center">
                E + S ⇌ ES → E + P
              </div>
              <p className="text-[11px] opacity-60">
                Hypothèse de l&apos;<strong>état stationnaire</strong> : d[ES]/dt = 0.
              </p>
            </CollapsibleSection>

            <CollapsibleSection title="Constantes Vmax et Km" icon={Lightbulb}>
              <p className="mb-2">
                <strong>Vmax = kcat · [E]ₜ</strong> : vitesse maximale, atteinte quand toute l&apos;enzyme est saturée en substrat.
              </p>
              <p className="mb-2">
                <strong>Km</strong> : concentration de substrat donnant Vmax/2. Petit Km = grande affinité.
              </p>
              <p className="text-[11px] opacity-60 italic">
                kcat/Km = constante de spécificité. La perfection enzymatique est limitée par la diffusion (~10⁹ M⁻¹s⁻¹).
              </p>
            </CollapsibleSection>

            <CollapsibleSection title="Types d'inhibition" icon={Sparkles}>
              <ul className="list-disc list-inside space-y-2 text-[11px]">
                <li><strong>Compétitive</strong> : I ressemble à S, lutte pour le site actif. Augmenter [S] lève l&apos;inhibition.</li>
                <li><strong>Non-compétitive</strong> : I se lie ailleurs, modifie la conformation. Insensible à [S].</li>
                <li><strong>Incompétitive</strong> : I ne se lie qu&apos;à ES. Vmax et Km diminuent proportionnellement.</li>
              </ul>
            </CollapsibleSection>
          </div>
        </ExperimentSidebar.Section>
      </ExperimentSidebar>

      <main className="flex-1 flex flex-col overflow-auto bg-zinc-50 p-6 gap-4">
        {/* Visualisation cinétique */}
        <div className="bg-white rounded-lg border border-zinc-200 p-6">
          <div className="text-[9px] font-bold uppercase tracking-[0.25em] text-zinc-400 mb-3 flex items-center gap-2">
            <Activity size={12} /> Saturation enzymatique
          </div>
          <EnzymeVisual S={S} Km={Km} v={v} Vmax={Vmax} mode={mode} I={I} />
        </div>

        {/* Courbe Michaelis-Menten */}
        <div className="bg-white rounded-lg border border-zinc-200 p-4">
          <div className="text-[9px] font-bold uppercase tracking-[0.25em] text-zinc-400 mb-2">
            v = f([S]) — Michaelis-Menten
          </div>
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
            {Array.from({ length: 5 }).map((_, i) => {
              const vi = (vMaxPlot * i) / 4;
              return (
                <g key={i}>
                  <line x1={PAD_L} x2={W - PAD_R} y1={yV(vi)} y2={yV(vi)} stroke="#e4e4e7" strokeWidth="0.5" />
                  <text x={PAD_L - 6} y={yV(vi) + 3} textAnchor="end" fontSize="9" fill="#a1a1aa" fontFamily="monospace">{vi.toFixed(0)}</text>
                </g>
              );
            })}
            {Array.from({ length: 6 }).map((_, i) => {
              const Si = (Smax * i) / 5;
              return (
                <g key={i}>
                  <line x1={xS(Si)} x2={xS(Si)} y1={PAD_T} y2={H - PAD_B} stroke="#e4e4e7" strokeWidth="0.5" />
                  <text x={xS(Si)} y={H - PAD_B + 14} textAnchor="middle" fontSize="9" fill="#a1a1aa" fontFamily="monospace">{Si.toFixed(1)}</text>
                </g>
              );
            })}
            <line x1={PAD_L} x2={PAD_L} y1={PAD_T} y2={H - PAD_B} stroke="#71717a" strokeWidth="1" />
            <line x1={PAD_L} x2={W - PAD_R} y1={H - PAD_B} y2={H - PAD_B} stroke="#71717a" strokeWidth="1" />
            <text x={PAD_L - 45} y={PAD_T + 12} fontSize="10" fill="#52525b" fontFamily="monospace">v</text>
            <text x={W - PAD_R} y={H - 4} textAnchor="end" fontSize="10" fill="#52525b" fontFamily="monospace">[S] (mM)</text>

            {/* Asymptotes Vmax */}
            <line x1={PAD_L} x2={W - PAD_R} y1={yV(Vmax)} y2={yV(Vmax)} stroke="#10b981" strokeWidth="0.5" strokeDasharray="3,3" opacity="0.5" />
            <text x={W - PAD_R - 4} y={yV(Vmax) - 4} textAnchor="end" fontSize="9" fill="#10b981" fontFamily="monospace">Vmax</text>
            {mode !== 'none' && I > 0 && Math.abs(VmaxApp - Vmax) > 0.5 && (
              <>
                <line x1={PAD_L} x2={W - PAD_R} y1={yV(VmaxApp)} y2={yV(VmaxApp)} stroke="#dc2626" strokeWidth="0.5" strokeDasharray="3,3" opacity="0.5" />
                <text x={W - PAD_R - 4} y={yV(VmaxApp) - 4} textAnchor="end" fontSize="9" fill="#dc2626" fontFamily="monospace">Vmax app.</text>
              </>
            )}

            {/* Km marker */}
            <line x1={xS(Km)} x2={xS(Km)} y1={yV(Vmax / 2)} y2={H - PAD_B} stroke="#0369a1" strokeWidth="0.5" strokeDasharray="3,3" opacity="0.4" />
            <text x={xS(Km) + 3} y={H - PAD_B - 4} fontSize="9" fill="#0369a1" fontFamily="monospace">Km</text>

            {/* Courbes */}
            <path d={noInhPath} fill="none" stroke="#10b981" strokeWidth="2" opacity="0.4" />
            <path d={withInhPath} fill="none" stroke="#0369a1" strokeWidth="2.5" />

            {/* Point courant */}
            <circle cx={xS(S)} cy={yV(v)} r="6" fill="#0369a1" stroke="white" strokeWidth="2" />

            {/* Légende */}
            <g transform={`translate(${W - 200}, ${PAD_T + 14})`}>
              <line x1="0" x2="14" y1="0" y2="0" stroke="#10b981" strokeWidth="2" opacity="0.4" />
              <text x="18" y="3" fontSize="9" fill="#52525b" fontFamily="monospace">Sans inhibiteur</text>
              <line x1="0" x2="14" y1="14" y2="14" stroke="#0369a1" strokeWidth="2.5" />
              <text x="18" y="17" fontSize="9" fill="#52525b" fontFamily="monospace">Avec inhibiteur</text>
            </g>
          </svg>
        </div>

        {/* Lineweaver-Burk */}
        <div className="bg-white rounded-lg border border-zinc-200 p-4">
          <div className="text-[9px] font-bold uppercase tracking-[0.25em] text-zinc-400 mb-2">
            Représentation de Lineweaver-Burk : 1/v = f(1/[S])
          </div>
          <svg viewBox={`0 0 ${LW} ${LH}`} className="w-full">
            {Array.from({ length: 5 }).map((_, i) => {
              const yi = (yMax * i) / 4;
              return (
                <g key={i}>
                  <line x1={LPAD_L} x2={LW - LPAD_R} y1={yLB(yi)} y2={yLB(yi)} stroke="#e4e4e7" strokeWidth="0.5" />
                  <text x={LPAD_L - 6} y={yLB(yi) + 3} textAnchor="end" fontSize="9" fill="#a1a1aa" fontFamily="monospace">{yi.toFixed(3)}</text>
                </g>
              );
            })}
            <line x1={LPAD_L} x2={LPAD_L} y1={LPAD_T} y2={LH - LPAD_B} stroke="#71717a" strokeWidth="1" />
            <line x1={LPAD_L} x2={LW - LPAD_R} y1={LH - LPAD_B} y2={LH - LPAD_B} stroke="#71717a" strokeWidth="1" />
            <text x={LPAD_L - 45} y={LPAD_T + 12} fontSize="10" fill="#52525b" fontFamily="monospace">1/v</text>
            <text x={LW - LPAD_R} y={LH - 4} textAnchor="end" fontSize="10" fill="#52525b" fontFamily="monospace">1/[S]</text>

            <path d={lbNoInh} fill="none" stroke="#10b981" strokeWidth="2" opacity="0.4" />
            <path d={lbWithInh} fill="none" stroke="#0369a1" strokeWidth="2.5" />

            <text x={LW - LPAD_R - 8} y={LPAD_T + 14} textAnchor="end" fontSize="9" fill="#52525b" fontFamily="monospace">
              Pente = Km/Vmax = {(Km / Vmax).toFixed(3)} (sans I)
            </text>
            <text x={LW - LPAD_R - 8} y={LPAD_T + 28} textAnchor="end" fontSize="9" fill="#0369a1" fontFamily="monospace">
              Pente apparente = {(KmApp / VmaxApp).toFixed(3)}
            </text>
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

function Stat({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex justify-between items-center text-[11px]">
      <span className="text-zinc-500">{label}</span>
      <span className={`font-mono font-bold ${highlight ? 'text-emerald-700' : 'text-zinc-900'}`}>{value}</span>
    </div>
  );
}

function EnzymeVisual({ S, Km, v, Vmax, mode, I }: { S: number; Km: number; v: number; Vmax: number; mode: InhibitionMode; I: number }) {
  // Fraction occupée
  const occupied = S / (Km + S);
  const Nenz = 12;
  const occupiedCount = Math.round(occupied * Nenz);

  return (
    <div className="grid grid-cols-2 gap-6">
      <div>
        <div className="text-[10px] text-zinc-500 mb-3">Population de {Nenz} enzymes</div>
        <div className="grid grid-cols-4 gap-2">
          {Array.from({ length: Nenz }).map((_, i) => {
            const isOcc = i < occupiedCount;
            const hasInhibitor = mode !== 'none' && I > 0 && i >= occupiedCount && i < occupiedCount + Math.round((I / (I + 1)) * (Nenz - occupiedCount));
            return (
              <div key={i} className="aspect-square rounded-md border border-zinc-200 flex items-center justify-center relative bg-zinc-50">
                {/* Enzyme */}
                <svg viewBox="0 0 40 40" className="w-full h-full">
                  <path d="M5,15 Q5,5 15,5 L25,5 Q35,5 35,15 L35,20 Q35,25 30,25 L25,25 Q20,25 20,30 L20,35 Q20,40 15,40 L10,40 Q5,40 5,35 Z" fill="#bfdbfe" stroke="#0369a1" strokeWidth="1" />
                  {/* Site actif */}
                  <path d="M20,18 L20,28 L25,23 Z" fill={isOcc ? '#fef3c7' : '#fff'} stroke="#0369a1" strokeWidth="0.5" />
                  {/* Substrat */}
                  {isOcc && <circle cx="22" cy="23" r="3" fill="#10b981" />}
                  {/* Inhibiteur */}
                  {hasInhibitor && (
                    <circle cx={mode === 'noncompetitive' ? 12 : 22} cy={mode === 'noncompetitive' ? 12 : 23} r="3" fill="#dc2626" />
                  )}
                </svg>
              </div>
            );
          })}
        </div>
        <div className="mt-3 flex flex-wrap gap-3 text-[9px]">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#10b981]" />Substrat (S)</span>
          {mode !== 'none' && I > 0 && <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#dc2626]" />Inhibiteur (I)</span>}
        </div>
      </div>
      <div className="flex flex-col justify-center">
        <div className="text-[10px] text-zinc-500 mb-2">Taux d&apos;occupation</div>
        <div className="h-6 bg-zinc-100 rounded-full overflow-hidden mb-1">
          <div className="h-full bg-emerald-500 transition-all" style={{ width: `${occupied * 100}%` }} />
        </div>
        <div className="text-[11px] font-mono text-zinc-700 mb-4">{(occupied * 100).toFixed(1)} % saturation</div>

        <div className="text-[10px] text-zinc-500 mb-2">Vitesse normalisée</div>
        <div className="h-6 bg-zinc-100 rounded-full overflow-hidden mb-1">
          <div className="h-full bg-blue-500 transition-all" style={{ width: `${(v / Vmax) * 100}%` }} />
        </div>
        <div className="text-[11px] font-mono text-zinc-700">v / Vmax = {((v / Vmax) * 100).toFixed(1)} %</div>
      </div>
    </div>
  );
}
