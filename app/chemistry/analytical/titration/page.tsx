'use client';

import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import FormulaBox from '@/components/pedagogy/FormulaBox';
import { BookOpen, Droplet, FlaskConical, Lightbulb, Pause, Play, RotateCcw, Sparkles } from 'lucide-react';
import Link from 'next/link';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

type Mode = 'strong' | 'weak';

type Indicator = {
  key: string;
  name: string;
  range: [number, number];
  acidColor: string;
  baseColor: string;
};

const INDICATORS: Indicator[] = [
  { key: 'methyl-orange', name: 'Hélianthine', range: [3.1, 4.4], acidColor: '#dc2626', baseColor: '#f59e0b' },
  { key: 'bromothymol', name: 'Bleu de bromothymol', range: [6.0, 7.6], acidColor: '#facc15', baseColor: '#2563eb' },
  { key: 'phenolphthalein', name: 'Phénolphtaléine', range: [8.2, 10.0], acidColor: '#fafafa', baseColor: '#ec4899' },
];

type Preset = {
  key: string;
  title: string;
  description: string;
  mode: Mode;
  Ca: number;
  Cb: number;
  Va: number;
  pKa: number;
};

const PRESETS: Preset[] = [
  {
    key: 'hcl-naoh',
    title: 'HCl + NaOH',
    description: 'Acide fort + base forte. Saut brutal au point d\'équivalence (pH = 7).',
    mode: 'strong',
    Ca: 0.1,
    Cb: 0.1,
    Va: 20,
    pKa: 4.76,
  },
  {
    key: 'acetic-naoh',
    title: 'CH₃COOH + NaOH',
    description: 'Acide faible + base forte. Plateau-tampon, équivalence basique.',
    mode: 'weak',
    Ca: 0.1,
    Cb: 0.1,
    Va: 20,
    pKa: 4.76,
  },
  {
    key: 'dilute-weak',
    title: 'Acide faible dilué',
    description: 'Ca = 0,01 mol/L — saut moins marqué, choix d\'indicateur critique.',
    mode: 'weak',
    Ca: 0.01,
    Cb: 0.05,
    Va: 25,
    pKa: 4.76,
  },
];

// pH calculation pour Vb donné (mL)
function computePH(mode: Mode, Ca: number, Cb: number, Va: number, Vb: number, pKa: number): number {
  const Vtot = (Va + Vb) / 1000; // L
  const nA = (Ca * Va) / 1000; // moles acide initial
  const nB = (Cb * Vb) / 1000; // moles base ajoutée
  const Kw = 1e-14;

  if (mode === 'strong') {
    // HCl + NaOH
    const excess = nA - nB;
    if (Math.abs(excess) < 1e-12) return 7;
    if (excess > 0) {
      const H = excess / Vtot;
      return -Math.log10(Math.max(H, 1e-14));
    } else {
      const OH = -excess / Vtot;
      return 14 - -Math.log10(Math.max(OH, 1e-14));
    }
  }

  // Acide faible + base forte
  const Ka = Math.pow(10, -pKa);
  if (nB < 1e-12) {
    // pH initial ≈ ½(pKa - log Ca) (résolution exacte sinon)
    // Résolution: x² + Ka·x - Ka·C = 0
    const C = Ca; // concentration initiale (Vb = 0)
    const H = (-Ka + Math.sqrt(Ka * Ka + 4 * Ka * C)) / 2;
    return -Math.log10(Math.max(H, 1e-14));
  }
  if (nB < nA - 1e-12) {
    // Zone tampon : Henderson-Hasselbalch
    const HA = (nA - nB) / Vtot;
    const Aminus = nB / Vtot;
    return pKa + Math.log10(Aminus / HA);
  }
  if (Math.abs(nB - nA) < 1e-12) {
    // Équivalence : base faible A⁻
    const Cs = nA / Vtot;
    const Kb = Kw / Ka;
    const OH = (-Kb + Math.sqrt(Kb * Kb + 4 * Kb * Cs)) / 2;
    return 14 - -Math.log10(Math.max(OH, 1e-14));
  }
  // Au-delà de l'équivalence : excès de base forte
  const excess = nB - nA;
  const OH = excess / Vtot;
  return 14 - -Math.log10(Math.max(OH, 1e-14));
}

// Couleur de l'indicateur en fonction du pH
function indicatorColor(ind: Indicator, pH: number): string {
  if (pH <= ind.range[0]) return ind.acidColor;
  if (pH >= ind.range[1]) return ind.baseColor;
  // Interpolation linéaire dans la zone de virage
  const t = (pH - ind.range[0]) / (ind.range[1] - ind.range[0]);
  return blendColor(ind.acidColor, ind.baseColor, t);
}

function blendColor(a: string, b: string, t: number): string {
  const ah = a.replace('#', '');
  const bh = b.replace('#', '');
  const ar = parseInt(ah.slice(0, 2), 16);
  const ag = parseInt(ah.slice(2, 4), 16);
  const ab = parseInt(ah.slice(4, 6), 16);
  const br = parseInt(bh.slice(0, 2), 16);
  const bg = parseInt(bh.slice(2, 4), 16);
  const bb = parseInt(bh.slice(4, 6), 16);
  const r = Math.round(ar + (br - ar) * t);
  const g = Math.round(ag + (bg - ag) * t);
  const bl = Math.round(ab + (bb - ab) * t);
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${bl.toString(16).padStart(2, '0')}`;
}

export default function TitrationPage() {
  const [mode, setMode] = useState<Mode>('weak');
  const [Ca, setCa] = useState(0.1);
  const [Cb, setCb] = useState(0.1);
  const [Va, setVa] = useState(20);
  const [pKa, setPKa] = useState(4.76);
  const [Vb, setVb] = useState(0);
  const [indicatorKey, setIndicatorKey] = useState<string>('phenolphthalein');
  const [isPouring, setIsPouring] = useState(false);
  const [interactionCount, setInteractionCount] = useState(0);

  const indicator = INDICATORS.find((i) => i.key === indicatorKey)!;

  // Volume équivalent
  const Veq = useMemo(() => (Ca * Va) / Cb, [Ca, Va, Cb]);
  const Vmax = useMemo(() => Math.max(Veq * 2, Veq + 10), [Veq]);

  const pH = useMemo(() => computePH(mode, Ca, Cb, Va, Vb, pKa), [mode, Ca, Cb, Va, Vb, pKa]);

  // Animation de versement automatique
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const VbRef = useRef(Vb);
  VbRef.current = Vb;

  useEffect(() => {
    if (!isPouring) {
      lastTimeRef.current = null;
      return;
    }
    const loop = (t: number) => {
      if (lastTimeRef.current === null) lastTimeRef.current = t;
      const dt = (t - lastTimeRef.current) / 1000;
      lastTimeRef.current = t;
      const rate = Vmax / 12; // versement complet en ~12s
      const next = Math.min(Vmax, VbRef.current + rate * dt);
      setVb(next);
      if (next >= Vmax) {
        setIsPouring(false);
        return;
      }
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [isPouring, Vmax]);

  // Génération de la courbe
  const curve = useMemo(() => {
    const N = 240;
    const pts: { Vb: number; pH: number }[] = [];
    for (let i = 0; i <= N; i++) {
      const v = (i / N) * Vmax;
      pts.push({ Vb: v, pH: computePH(mode, Ca, Cb, Va, v, pKa) });
    }
    return pts;
  }, [mode, Ca, Cb, Va, pKa, Vmax]);

  // Geometry du graphe
  const W = 720;
  const H = 420;
  const PAD_L = 50;
  const PAD_B = 40;
  const PAD_T = 20;
  const PAD_R = 20;
  const xScale = (v: number) => PAD_L + (v / Vmax) * (W - PAD_L - PAD_R);
  const yScale = (p: number) => PAD_T + (1 - p / 14) * (H - PAD_T - PAD_B);

  const pathD = useMemo(() => {
    return curve.map((pt, i) => `${i === 0 ? 'M' : 'L'}${xScale(pt.Vb).toFixed(1)},${yScale(pt.pH).toFixed(1)}`).join(' ');
  }, [curve, Vmax]); // eslint-disable-line react-hooks/exhaustive-deps

  const applyPreset = (p: Preset) => {
    setMode(p.mode);
    setCa(p.Ca);
    setCb(p.Cb);
    setVa(p.Va);
    setPKa(p.pKa);
    setVb(0);
    setIsPouring(false);
    setInteractionCount((c) => c + 1);
  };

  const resetSim = useCallback(() => {
    setVb(0);
    setIsPouring(false);
  }, []);

  // Couleur de la solution dans le bécher
  const flaskColor = useMemo(() => indicatorColor(indicator, pH), [indicator, pH]);

  // Feedback contextuel
  const feedback = useMemo(() => {
    if (interactionCount === 0 && Vb === 0) {
      return { emoji: '👋', text: 'Choisissez un préréglage ou lancez le versement pour observer la courbe de titrage.' };
    }
    const dist = Math.abs(Vb - Veq);
    if (dist < 0.3) {
      return { emoji: '🎯', text: `Point d'équivalence atteint ! Veq = ${Veq.toFixed(2)} mL, pH = ${pH.toFixed(2)}.` };
    }
    if (Vb < Veq * 0.95 && Vb > Veq * 0.4 && mode === 'weak') {
      return { emoji: '🧪', text: `Zone tampon : pH ≈ pKa (${pKa.toFixed(2)}). Mélange HA / A⁻.` };
    }
    if (Vb > Veq * 1.1) {
      return { emoji: '💧', text: 'Excès de base : le pH plafonne autour de la concentration en NaOH résiduelle.' };
    }
    if (pH >= indicator.range[0] && pH <= indicator.range[1]) {
      return { emoji: '🌈', text: `${indicator.name} change de couleur : zone ${indicator.range[0]}–${indicator.range[1]}.` };
    }
    return { emoji: '⚗️', text: `pH = ${pH.toFixed(2)}, Vb = ${Vb.toFixed(2)} mL. Continuez le versement.` };
  }, [interactionCount, Vb, Veq, pH, mode, pKa, indicator]);

  // Vérifier si l'indicateur choisi est adapté
  const indicatorOK = useMemo(() => {
    const pHeq = computePH(mode, Ca, Cb, Va, Veq, pKa);
    return pHeq >= indicator.range[0] && pHeq <= indicator.range[1];
  }, [mode, Ca, Cb, Va, Veq, pKa, indicator]);

  return (
    <div className="flex h-full bg-[#fefefe] font-sans overflow-hidden select-none text-zinc-900">
      {/* ============ SIDEBAR ============ */}
      <aside className="w-[340px] border-r border-zinc-200 bg-white flex flex-col z-20 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-zinc-100 bg-zinc-50/50">
          <div className="flex items-center space-x-2 text-[9px] uppercase tracking-[0.25em] text-zinc-400 mb-2 font-bold">
            <Link href="/chemistry" className="hover:text-emerald-700 transition-colors">Chimie</Link>
            <span>/</span>
            <Link href="/chemistry/analytical" className="hover:text-emerald-700 transition-colors">Analytique</Link>
          </div>
          <div className="text-[9px] font-mono font-bold uppercase tracking-[0.25em] text-zinc-400 mb-1">
            Analytique · ANA·01
          </div>
          <h1 className="text-base font-bold tracking-tight italic text-zinc-900">Titrage Acide-Base</h1>
          <p className="text-[10px] text-zinc-500 mt-1 leading-relaxed">
            Suivi pH-métrique et choix de l&apos;indicateur coloré.
          </p>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          <div className="p-3 rounded-lg border border-emerald-100 bg-emerald-50/60">
            <div className="flex items-start gap-2">
              <span className="text-base leading-none mt-0.5">{feedback.emoji}</span>
              <p className="text-[11px] leading-relaxed text-emerald-900">{feedback.text}</p>
            </div>
          </div>

          {/* Contrôles */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setIsPouring((p) => !p);
                  setInteractionCount((c) => c + 1);
                }}
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-zinc-900 text-white rounded-lg hover:bg-zinc-800 transition-colors text-[11px] font-bold uppercase tracking-wider"
              >
                {isPouring ? <Pause size={14} /> : <Play size={14} />}
                {isPouring ? 'Pause' : 'Verser'}
              </button>
              <button
                onClick={resetSim}
                className="px-3 py-2 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors text-zinc-600"
                title="Réinitialiser"
              >
                <RotateCcw size={14} />
              </button>
            </div>
          </div>

          {/* Mode */}
          <div>
            <div className="text-[10px] font-medium text-zinc-600 mb-1.5">Type de titrage</div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                onClick={() => { setMode('strong'); setVb(0); }}
                className={`px-2 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-md border transition-all ${mode === 'strong' ? 'bg-zinc-900 text-white border-zinc-900' : 'bg-white text-zinc-600 border-zinc-200 hover:bg-zinc-50'}`}
              >
                Fort + Fort
              </button>
              <button
                onClick={() => { setMode('weak'); setVb(0); }}
                className={`px-2 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-md border transition-all ${mode === 'weak' ? 'bg-zinc-900 text-white border-zinc-900' : 'bg-white text-zinc-600 border-zinc-200 hover:bg-zinc-50'}`}
              >
                Faible + Fort
              </button>
            </div>
          </div>

          {/* Préréglages */}
          <div>
            <div className="text-[9px] font-bold uppercase tracking-[0.2em] text-zinc-500 mb-2">Préréglages</div>
            <div className="space-y-1.5">
              {PRESETS.map((p) => (
                <button
                  key={p.key}
                  onClick={() => applyPreset(p)}
                  className="w-full text-left px-3 py-2 rounded-md border border-zinc-200 hover:bg-zinc-50 transition-colors"
                >
                  <div className="text-[11px] font-bold text-zinc-900">{p.title}</div>
                  <div className="text-[9px] text-zinc-500 mt-0.5">{p.description}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Paramètres */}
          <div className="space-y-4">
            <div className="text-[9px] font-bold uppercase tracking-[0.2em] text-zinc-500">Paramètres</div>

            <Slider label="Ca (acide)" unit="mol/L" value={Ca} setValue={(v) => { setCa(v); setVb(0); }} min={0.005} max={0.5} step={0.005} fmt={(v) => v.toFixed(3)} />
            <Slider label="Cb (base)" unit="mol/L" value={Cb} setValue={(v) => { setCb(v); setVb(0); }} min={0.005} max={0.5} step={0.005} fmt={(v) => v.toFixed(3)} />
            <Slider label="Va (acide)" unit="mL" value={Va} setValue={(v) => { setVa(v); setVb(0); }} min={5} max={50} step={1} fmt={(v) => v.toFixed(0)} />
            {mode === 'weak' && (
              <Slider label="pKa" unit="" value={pKa} setValue={(v) => { setPKa(v); setVb(0); }} min={2} max={10} step={0.05} fmt={(v) => v.toFixed(2)} />
            )}
            <Slider label="Vb versé" unit="mL" value={Vb} setValue={(v) => { setVb(v); setIsPouring(false); setInteractionCount((c) => c + 1); }} min={0} max={Vmax} step={0.1} fmt={(v) => v.toFixed(1)} />
          </div>

          {/* Indicateur */}
          <div>
            <div className="text-[10px] font-medium text-zinc-600 mb-1.5 flex items-center justify-between">
              <span>Indicateur coloré</span>
              {!indicatorOK && <span className="text-[8px] font-bold text-red-600 uppercase">⚠ inadapté</span>}
            </div>
            <div className="space-y-1">
              {INDICATORS.map((ind) => (
                <button
                  key={ind.key}
                  onClick={() => setIndicatorKey(ind.key)}
                  className={`w-full flex items-center gap-2 px-2 py-1.5 text-[10px] rounded-md border transition-all ${indicatorKey === ind.key ? 'border-zinc-900 bg-zinc-50' : 'border-zinc-200 hover:bg-zinc-50'}`}
                >
                  <div className="flex">
                    <div className="w-3 h-3 rounded-full border border-zinc-300" style={{ backgroundColor: ind.acidColor }} />
                    <div className="w-3 h-3 rounded-full border border-zinc-300 -ml-1" style={{ backgroundColor: ind.baseColor }} />
                  </div>
                  <span className="flex-1 text-left text-zinc-800">{ind.name}</span>
                  <span className="font-mono text-zinc-400 text-[9px]">{ind.range[0]}–{ind.range[1]}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Stats */}
          <div className="space-y-2 p-3 bg-zinc-50 rounded-lg border border-zinc-200">
            <div className="text-[9px] font-bold uppercase tracking-[0.2em] text-zinc-500 mb-1">Mesures</div>
            <Stat label="Vb versé" value={`${Vb.toFixed(2)} mL`} />
            <Stat label="Veq (théorique)" value={`${Veq.toFixed(2)} mL`} highlight />
            <Stat label="pH" value={pH.toFixed(2)} />
            <Stat label="Avancement" value={`${Math.min(100, (Vb / Veq) * 100).toFixed(0)} %`} />
          </div>

          {/* Formules */}
          <FormulaBox title="Équivalence" variant="subtle">
            Ca · Va = Cb · Veq
            <div className="mt-2 text-[10px] text-zinc-600 font-normal">
              Veq = Ca·Va / Cb = {Veq.toFixed(2)} mL
            </div>
          </FormulaBox>

          {mode === 'weak' && (
            <FormulaBox title="Zone tampon (Henderson-Hasselbalch)" variant="highlight">
              pH = pKa + log([A⁻]/[HA])
              <div className="mt-2 text-[10px] text-amber-900 font-normal">
                À la demi-équivalence (Vb = Veq/2), [A⁻] = [HA] donc <strong>pH = pKa</strong>.
              </div>
            </FormulaBox>
          )}

          {/* Théorie */}
          <CollapsibleSection title="Qu'est-ce qu'un titrage ?" icon={BookOpen}>
            <p className="mb-2">
              Un <strong>titrage</strong> consiste à doser une espèce inconnue (ici un acide) en lui ajoutant progressivement un réactif de concentration connue (la base).
            </p>
            <p className="mb-2">
              Au <strong>point d&apos;équivalence</strong>, les quantités de matière d&apos;acide et de base réagissent en proportions stœchiométriques.
            </p>
            <p className="text-[11px] text-zinc-500 italic">
              La courbe pH = f(Vb) présente un saut brutal autour de Veq, qui permet la détection.
            </p>
          </CollapsibleSection>

          <CollapsibleSection title="Choix de l'indicateur" icon={Lightbulb}>
            <p className="mb-2">
              L&apos;indicateur coloré change de teinte dans une plage de pH. Pour une bonne précision, sa <strong>zone de virage doit contenir le pH d&apos;équivalence</strong>.
            </p>
            <ul className="list-disc list-inside space-y-1 mb-2">
              <li>Acide fort + base forte → pHeq = 7 → bleu de bromothymol</li>
              <li>Acide faible + base forte → pHeq &gt; 7 → phénolphtaléine</li>
              <li>Base faible + acide fort → pHeq &lt; 7 → hélianthine</li>
            </ul>
          </CollapsibleSection>

          <CollapsibleSection title="Calcul du pH par zones" icon={Sparkles}>
            <p className="mb-2"><strong>Avant l&apos;équivalence (acide faible) :</strong></p>
            <div className="font-mono text-[10px] bg-zinc-50 p-2 rounded border border-zinc-200 mb-2">
              pH = pKa + log(nB / (nA − nB))
            </div>
            <p className="mb-2"><strong>À l&apos;équivalence :</strong></p>
            <div className="font-mono text-[10px] bg-zinc-50 p-2 rounded border border-zinc-200 mb-2">
              pH = ½(14 + pKa + log Cs)
            </div>
            <p className="mb-2"><strong>Après l&apos;équivalence :</strong></p>
            <div className="font-mono text-[10px] bg-zinc-50 p-2 rounded border border-zinc-200">
              pH = 14 − pOH (excès de NaOH)
            </div>
          </CollapsibleSection>
        </div>
      </aside>

      {/* ============ CANVAS ============ */}
      <main className="flex-1 flex flex-col overflow-hidden bg-zinc-50">
        <div className="flex-1 grid grid-cols-[280px_1fr] gap-4 p-6 overflow-hidden">
          {/* Bécher + burette */}
          <div className="flex flex-col items-center justify-center bg-white rounded-lg border border-zinc-200 p-6">
            <div className="text-[9px] font-bold uppercase tracking-[0.25em] text-zinc-400 mb-4">
              <FlaskConical size={12} className="inline mr-1" />
              Montage
            </div>
            <Burette Vb={Vb} Vmax={Vmax} />
            <div className="my-2">
              <Droplet size={14} className="text-blue-500" />
            </div>
            <Beaker color={flaskColor} fillRatio={Math.min(0.95, 0.4 + (Vb / Vmax) * 0.5)} />
            <div className="mt-3 text-center">
              <div className="text-[10px] font-mono text-zinc-500">pH = <span className="font-bold text-zinc-900 text-sm">{pH.toFixed(2)}</span></div>
              <div className="text-[9px] text-zinc-400 mt-0.5">Vb = {Vb.toFixed(1)} mL</div>
            </div>
          </div>

          {/* Courbe */}
          <div className="bg-white rounded-lg border border-zinc-200 p-4 flex flex-col">
            <div className="text-[9px] font-bold uppercase tracking-[0.25em] text-zinc-400 mb-2">
              Courbe pH = f(Vb)
            </div>
            <div className="flex-1 min-h-0">
              <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-full">
                {/* Zone de virage de l'indicateur */}
                <rect
                  x={PAD_L}
                  y={yScale(indicator.range[1])}
                  width={W - PAD_L - PAD_R}
                  height={yScale(indicator.range[0]) - yScale(indicator.range[1])}
                  fill={indicator.baseColor}
                  opacity="0.08"
                />
                <line x1={PAD_L} x2={W - PAD_R} y1={yScale(indicator.range[0])} y2={yScale(indicator.range[0])} stroke={indicator.acidColor} strokeWidth="1" strokeDasharray="2,3" opacity="0.4" />
                <line x1={PAD_L} x2={W - PAD_R} y1={yScale(indicator.range[1])} y2={yScale(indicator.range[1])} stroke={indicator.baseColor} strokeWidth="1" strokeDasharray="2,3" opacity="0.4" />

                {/* Grille */}
                {[0, 2, 4, 6, 8, 10, 12, 14].map((p) => (
                  <g key={p}>
                    <line x1={PAD_L} x2={W - PAD_R} y1={yScale(p)} y2={yScale(p)} stroke="#e4e4e7" strokeWidth="0.5" />
                    <text x={PAD_L - 6} y={yScale(p) + 3} textAnchor="end" fontSize="9" fill="#a1a1aa" fontFamily="monospace">{p}</text>
                  </g>
                ))}
                {Array.from({ length: 6 }).map((_, i) => {
                  const v = (Vmax * i) / 5;
                  return (
                    <g key={i}>
                      <line x1={xScale(v)} x2={xScale(v)} y1={PAD_T} y2={H - PAD_B} stroke="#e4e4e7" strokeWidth="0.5" />
                      <text x={xScale(v)} y={H - PAD_B + 14} textAnchor="middle" fontSize="9" fill="#a1a1aa" fontFamily="monospace">{v.toFixed(0)}</text>
                    </g>
                  );
                })}
                {/* Axes */}
                <line x1={PAD_L} x2={PAD_L} y1={PAD_T} y2={H - PAD_B} stroke="#71717a" strokeWidth="1" />
                <line x1={PAD_L} x2={W - PAD_R} y1={H - PAD_B} y2={H - PAD_B} stroke="#71717a" strokeWidth="1" />
                <text x={PAD_L - 35} y={PAD_T + 12} fontSize="10" fill="#52525b" fontFamily="monospace">pH</text>
                <text x={W - PAD_R} y={H - PAD_B + 28} textAnchor="end" fontSize="10" fill="#52525b" fontFamily="monospace">Vb (mL)</text>

                {/* Ligne d'équivalence */}
                <line x1={xScale(Veq)} x2={xScale(Veq)} y1={PAD_T} y2={H - PAD_B} stroke="#10b981" strokeWidth="1" strokeDasharray="4,3" />
                <text x={xScale(Veq) + 4} y={PAD_T + 12} fontSize="9" fill="#10b981" fontFamily="monospace">Veq</text>

                {/* Courbe */}
                <path d={pathD} fill="none" stroke="#0369a1" strokeWidth="2" />

                {/* Point courant */}
                <circle cx={xScale(Vb)} cy={yScale(pH)} r="6" fill="#0369a1" stroke="white" strokeWidth="2" />
                <line x1={xScale(Vb)} x2={xScale(Vb)} y1={yScale(pH)} y2={H - PAD_B} stroke="#0369a1" strokeWidth="0.5" strokeDasharray="2,2" opacity="0.5" />
                <line x1={PAD_L} x2={xScale(Vb)} y1={yScale(pH)} y2={yScale(pH)} stroke="#0369a1" strokeWidth="0.5" strokeDasharray="2,2" opacity="0.5" />
              </svg>
            </div>
            <div className="text-[9px] text-zinc-400 mt-2 flex items-center gap-4">
              <span><span className="inline-block w-3 h-0.5 bg-[#0369a1] align-middle mr-1" />pH(Vb)</span>
              <span><span className="inline-block w-3 h-0.5 bg-emerald-500 align-middle mr-1" style={{ borderTop: '1px dashed' }} />Équivalence</span>
              <span className="flex items-center gap-1">
                <span className="inline-block w-3 h-2.5 rounded-sm" style={{ backgroundColor: indicator.baseColor, opacity: 0.2 }} />
                Zone {indicator.name}
              </span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function Slider({ label, unit, value, setValue, min, max, step, fmt }: { label: string; unit: string; value: number; setValue: (v: number) => void; min: number; max: number; step: number; fmt: (v: number) => string }) {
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

function Burette({ Vb, Vmax }: { Vb: number; Vmax: number }) {
  const fillRatio = 1 - Vb / Vmax;
  return (
    <svg width="60" height="180" viewBox="0 0 60 180">
      <rect x="22" y="2" width="16" height="6" fill="none" stroke="#52525b" strokeWidth="1" />
      <rect x="24" y="8" width="12" height="150" fill="none" stroke="#52525b" strokeWidth="1" />
      <rect x="24" y={8 + 150 * (1 - fillRatio)} width="12" height={150 * fillRatio} fill="#bfdbfe" opacity="0.7" />
      {[0, 0.25, 0.5, 0.75, 1].map((t) => (
        <line key={t} x1="22" x2="26" y1={8 + 150 * t} y2={8 + 150 * t} stroke="#52525b" strokeWidth="0.5" />
      ))}
      <line x1="30" x2="30" y1="158" y2="166" stroke="#52525b" strokeWidth="1" />
      <polygon points="26,166 34,166 30,174" fill="#52525b" />
    </svg>
  );
}

function Beaker({ color, fillRatio }: { color: string; fillRatio: number }) {
  const h = 90;
  const fillH = h * fillRatio;
  return (
    <svg width="120" height="120" viewBox="0 0 120 120">
      <path d={`M20,15 L20,100 Q20,110 30,110 L90,110 Q100,110 100,100 L100,15`} fill="none" stroke="#52525b" strokeWidth="1.5" />
      <rect x="20" y={15 + (h - fillH)} width="80" height={fillH} fill={color} opacity="0.85" />
      <ellipse cx="60" cy={15 + (h - fillH)} rx="40" ry="3" fill={color} opacity="0.9" />
      <line x1="20" x2="100" y1="15" y2="15" stroke="#52525b" strokeWidth="1.5" />
    </svg>
  );
}
