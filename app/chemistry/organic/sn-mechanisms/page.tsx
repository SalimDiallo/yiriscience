'use client';

import ExperimentSidebar from '@/components/ExperimentSidebar';
import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import FormulaBox from '@/components/pedagogy/FormulaBox';
import { BookOpen, Lightbulb, Pause, Play, RotateCcw, Sparkles } from 'lucide-react';
import Link from 'next/link';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

type Substrate = 'methyl' | 'primary' | 'secondary' | 'tertiary';
type Nucleophile = 'strong' | 'weak';
type Solvent = 'aprotic' | 'protic';

type Mechanism = 'SN1' | 'SN2';

type Conditions = {
  substrate: Substrate;
  nucleophile: Nucleophile;
  solvent: Solvent;
};

const SUBSTRATE_LABELS: Record<Substrate, { label: string; carbons: number; description: string }> = {
  methyl: { label: 'CH₃-X (méthyle)', carbons: 0, description: 'Pas de gêne stérique. SN2 quasi-exclusif.' },
  primary: { label: 'R-CH₂-X (primaire)', carbons: 1, description: 'SN2 favorisé. Le carbocation primaire est très instable.' },
  secondary: { label: 'R₂CH-X (secondaire)', carbons: 2, description: 'Cas mixte : dépend fortement du solvant et du nucléophile.' },
  tertiary: { label: 'R₃C-X (tertiaire)', carbons: 3, description: 'Trop encombré pour SN2. Le carbocation tertiaire est stabilisé → SN1.' },
};

// Détermination du mécanisme dominant
function dominantMechanism(c: Conditions): { mech: Mechanism; confidence: number; reason: string } {
  let sn1 = 0;
  let sn2 = 0;
  // Substrat
  if (c.substrate === 'methyl') sn2 += 4;
  else if (c.substrate === 'primary') sn2 += 3;
  else if (c.substrate === 'secondary') { sn1 += 1; sn2 += 1; }
  else sn1 += 4;
  // Nucléophile
  if (c.nucleophile === 'strong') sn2 += 2;
  else sn1 += 2;
  // Solvant
  if (c.solvent === 'protic') sn1 += 2;
  else sn2 += 2;

  const total = sn1 + sn2;
  if (sn2 > sn1) {
    return {
      mech: 'SN2',
      confidence: sn2 / total,
      reason: c.substrate === 'tertiary'
        ? 'Forcé : encombrement stérique défavorable'
        : c.solvent === 'protic' && c.nucleophile === 'weak'
        ? 'Limite : conditions ambiguës'
        : 'Nucléophile fort + solvant aprotique + substrat peu encombré',
    };
  }
  return {
    mech: 'SN1',
    confidence: sn1 / total,
    reason: c.substrate === 'methyl' || c.substrate === 'primary'
      ? 'Forcé : carbocation très instable'
      : 'Carbocation stable + solvant protique solvate les ions',
  };
}

export default function SNMechanismsPage() {
  const [substrate, setSubstrate] = useState<Substrate>('secondary');
  const [nucleophile, setNucleophile] = useState<Nucleophile>('strong');
  const [solvent, setSolvent] = useState<Solvent>('aprotic');
  const [progress, setProgress] = useState(0); // 0 → 1
  const [isPlaying, setIsPlaying] = useState(false);
  const [interactionCount, setInteractionCount] = useState(0);

  const conditions: Conditions = { substrate, nucleophile, solvent };
  const result = useMemo(() => dominantMechanism(conditions), [substrate, nucleophile, solvent]); // eslint-disable-line react-hooks/exhaustive-deps
  const mech = result.mech;

  // Animation
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const progressRef = useRef(progress);
  progressRef.current = progress;

  useEffect(() => {
    if (!isPlaying) {
      lastTimeRef.current = null;
      return;
    }
    const loop = (t: number) => {
      if (lastTimeRef.current === null) lastTimeRef.current = t;
      const dt = (t - lastTimeRef.current) / 1000;
      lastTimeRef.current = t;
      const next = progressRef.current + dt * 0.18; // 1 cycle ≈ 5,5 s
      if (next >= 1) {
        setProgress(0);
      } else {
        setProgress(next);
      }
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => { if (rafRef.current !== null) cancelAnimationFrame(rafRef.current); };
  }, [isPlaying]);

  // Énergie au cours de la coordonnée de réaction
  // SN2 : un seul état de transition (cloche)
  // SN1 : deux états de transition avec un puits (carbocation) entre
  const energyProfile = useMemo(() => {
    const N = 200;
    const pts: { x: number; E: number }[] = [];
    for (let i = 0; i <= N; i++) {
      const x = i / N;
      let E = 0;
      if (mech === 'SN2') {
        // Cloche unique centrée sur 0.5
        E = Math.exp(-Math.pow((x - 0.5) / 0.18, 2)) * 0.7;
        // Réactifs à 0, produits légèrement plus bas
        E += -0.15 * x;
      } else {
        // SN1 : deux bosses, un puits intermédiaire vers x=0.5
        const peak1 = Math.exp(-Math.pow((x - 0.32) / 0.1, 2)) * 0.85;
        const peak2 = Math.exp(-Math.pow((x - 0.78) / 0.1, 2)) * 0.45;
        const well = -0.25 * Math.exp(-Math.pow((x - 0.55) / 0.08, 2));
        E = peak1 + peak2 + well - 0.18 * x;
      }
      pts.push({ x, E });
    }
    return pts;
  }, [mech]);

  // Géométrie de l'animation selon le mécanisme
  const sceneState = useMemo(() => {
    const p = progress;
    if (mech === 'SN2') {
      // Nucleophile approche par derrière, leaving group part en avant
      // Carbone passe de tetraédrique pyramidal (bas) à plan (TS, p=0.5) à pyramidal (haut)
      // Position du Nu : démarre à gauche-bas, finit attaché au C par derrière
      const nuX = -2.5 + 3 * p;
      const nuY = 0;
      const lgX = 0.7 + 2 * p;
      const lgY = 0;
      const cBondToLG = 1 - p;
      const cBondToNu = p;
      const inversion = (p - 0.5) * 2; // -1 à +1
      return {
        nuX, nuY,
        lgX, lgY,
        cBondToLG, cBondToNu,
        inversion,
        showCarbocation: false,
      };
    }
    // SN1
    if (p < 0.5) {
      // Étape 1 : leaving group s'éloigne
      const f = p / 0.5;
      return {
        nuX: -3,
        nuY: 0,
        lgX: 0.7 + 3 * f,
        lgY: 0,
        cBondToLG: 1 - f,
        cBondToNu: 0,
        inversion: 0,
        showCarbocation: f > 0.6,
      };
    }
    // Étape 2 : nucléophile attaque (50/50 chaque face — racémisation)
    const f = (p - 0.5) / 0.5;
    return {
      nuX: -3 + 3 * f,
      nuY: 0,
      lgX: 3.7,
      lgY: 0,
      cBondToLG: 0,
      cBondToNu: f,
      inversion: 0,
      showCarbocation: f < 0.5,
    };
  }, [progress, mech]);

  const reset = useCallback(() => { setProgress(0); setIsPlaying(false); }, []);

  const feedback = useMemo(() => {
    if (interactionCount === 0) {
      return { emoji: '👋', text: 'Modifiez le substrat, le nucléophile ou le solvant pour observer le changement de mécanisme.' };
    }
    return {
      emoji: mech === 'SN2' ? '⚡' : '🧪',
      text: `${mech} dominant (${(result.confidence * 100).toFixed(0)} %) — ${result.reason}.`,
    };
  }, [interactionCount, mech, result]);

  // Chart geometry
  const W = 720;
  const H = 280;
  const PAD_L = 50;
  const PAD_R = 30;
  const PAD_T = 25;
  const PAD_B = 36;
  const Emax = 1.0;
  const Emin = -0.5;
  const xS = (x: number) => PAD_L + x * (W - PAD_L - PAD_R);
  const yS = (E: number) => PAD_T + (1 - (E - Emin) / (Emax - Emin)) * (H - PAD_T - PAD_B);
  const energyPath = useMemo(() => energyProfile.map((p, i) => `${i === 0 ? 'M' : 'L'}${xS(p.x).toFixed(1)},${yS(p.E).toFixed(1)}`).join(' '), [energyProfile]); // eslint-disable-line react-hooks/exhaustive-deps

  const currentE = useMemo(() => {
    const idx = Math.round(progress * (energyProfile.length - 1));
    return energyProfile[idx]?.E ?? 0;
  }, [progress, energyProfile]);

  return (
    <div className="flex h-full bg-[#fefefe] font-sans overflow-hidden select-none text-zinc-900">
      <ExperimentSidebar
        title="Mécanismes SN1 / SN2"
        storageKey="sn-mechanisms"
        defaultWidth={340}
        minWidth={280}
        maxWidth={520}
      >
        <ExperimentSidebar.Section>
          <div className="flex items-center space-x-2 text-[9px] uppercase tracking-[0.25em] opacity-60 mb-2" style={{ fontWeight: 700 }}>
            <Link href="/chemistry" className="hover:opacity-100 transition-opacity">Chimie</Link>
            <span>/</span>
            <Link href="/chemistry/organic" className="hover:opacity-100 transition-opacity">Organique</Link>
          </div>
          <div className="text-[9px] font-mono font-bold uppercase tracking-[0.25em] opacity-60 mb-1">
            Organique · ORG·02
          </div>
          <p className="text-[11px] opacity-70 leading-relaxed">
            Substitution nucléophile : cinétique, stéréochimie, profil énergétique.
          </p>
          <div className="mt-3 p-3 rounded-lg border border-emerald-100 bg-emerald-50/60">
            <div className="flex items-start gap-2">
              <span className="text-base leading-none mt-0.5">{feedback.emoji}</span>
              <p className="text-[11px] leading-relaxed text-emerald-900">{feedback.text}</p>
            </div>
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Contrôles">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <button
                onClick={() => { setIsPlaying((p) => !p); setInteractionCount((c) => c + 1); }}
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-[var(--color-primary)] text-white hover:opacity-90 transition-opacity text-[11px] font-bold uppercase tracking-wider"
              >
                {isPlaying ? <Pause size={14} /> : <Play size={14} />}
                {isPlaying ? 'Pause' : 'Animer'}
              </button>
              <button onClick={reset} className="px-3 py-2 border border-[rgba(30,58,95,0.25)] hover:bg-[rgba(30,58,95,0.06)] transition-colors" title="Réinitialiser">
                <RotateCcw size={14} />
              </button>
            </div>
            <Slider label="Avancement" value={progress} setValue={(v) => { setProgress(v); setIsPlaying(false); setInteractionCount((c) => c + 1); }} min={0} max={1} step={0.005} fmt={(v) => `${(v * 100).toFixed(0)} %`} />
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Substrat (R-X)">
          <div className="space-y-1.5">
            {(Object.keys(SUBSTRATE_LABELS) as Substrate[]).map((s) => (
              <button
                key={s}
                onClick={() => { setSubstrate(s); setInteractionCount((c) => c + 1); }}
                className={`w-full text-left px-3 py-2 border transition-colors ${substrate === s ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)]' : 'border-[rgba(30,58,95,0.25)] hover:bg-[rgba(30,58,95,0.06)]'}`}
              >
                <div className="text-[11px] font-mono" style={{ fontWeight: 700 }}>{SUBSTRATE_LABELS[s].label}</div>
                <div className="text-[9px] opacity-70 mt-0.5">{SUBSTRATE_LABELS[s].description}</div>
              </button>
            ))}
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Nucléophile">
          <div className="grid grid-cols-2 gap-1.5">
            <button
              onClick={() => { setNucleophile('strong'); setInteractionCount((c) => c + 1); }}
              className={`px-2 py-2 text-[10px] border transition-colors ${nucleophile === 'strong' ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)]' : 'border-[rgba(30,58,95,0.25)] hover:bg-[rgba(30,58,95,0.06)]'}`}
            >
              <div className="uppercase tracking-wider" style={{ fontWeight: 700 }}>Fort</div>
              <div className="text-[9px] opacity-70 font-mono mt-0.5">OH⁻, CN⁻, RS⁻</div>
            </button>
            <button
              onClick={() => { setNucleophile('weak'); setInteractionCount((c) => c + 1); }}
              className={`px-2 py-2 text-[10px] border transition-colors ${nucleophile === 'weak' ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)]' : 'border-[rgba(30,58,95,0.25)] hover:bg-[rgba(30,58,95,0.06)]'}`}
            >
              <div className="uppercase tracking-wider" style={{ fontWeight: 700 }}>Faible</div>
              <div className="text-[9px] opacity-70 font-mono mt-0.5">H₂O, ROH</div>
            </button>
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Solvant">
          <div className="grid grid-cols-2 gap-1.5">
            <button
              onClick={() => { setSolvent('aprotic'); setInteractionCount((c) => c + 1); }}
              className={`px-2 py-2 text-[10px] border transition-colors ${solvent === 'aprotic' ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)]' : 'border-[rgba(30,58,95,0.25)] hover:bg-[rgba(30,58,95,0.06)]'}`}
            >
              <div className="uppercase tracking-wider" style={{ fontWeight: 700 }}>Aprotique</div>
              <div className="text-[9px] opacity-70 font-mono mt-0.5">DMSO, DMF</div>
            </button>
            <button
              onClick={() => { setSolvent('protic'); setInteractionCount((c) => c + 1); }}
              className={`px-2 py-2 text-[10px] border transition-colors ${solvent === 'protic' ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)]' : 'border-[rgba(30,58,95,0.25)] hover:bg-[rgba(30,58,95,0.06)]'}`}
            >
              <div className="uppercase tracking-wider" style={{ fontWeight: 700 }}>Protique</div>
              <div className="text-[9px] opacity-70 font-mono mt-0.5">H₂O, ROH</div>
            </button>
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Diagnostic">
          <div className="space-y-2">
            <Stat label="Mécanisme" value={mech} highlight />
            <Stat label="Probabilité" value={`${(result.confidence * 100).toFixed(0)} %`} />
            <div className="h-px bg-[rgba(30,58,95,0.18)] my-1" />
            <Stat label="Cinétique" value={mech === 'SN2' ? 'v = k[R-X][Nu]' : 'v = k[R-X]'} />
            <Stat label="Stéréochimie" value={mech === 'SN2' ? 'Inversion (Walden)' : 'Racémisation'} />
            <Stat label="États de transition" value={mech === 'SN2' ? '1' : '2'} />
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Formules">
          <FormulaBox title={mech === 'SN2' ? 'Cinétique d\'ordre 2' : 'Cinétique d\'ordre 1'} variant="highlight">
            {mech === 'SN2' ? 'v = k · [R-X] · [Nu]' : 'v = k · [R-X]'}
            <div className="mt-2 text-[10px] text-amber-900 font-normal">
              {mech === 'SN2'
                ? 'Concertée : un seul état de transition. La vitesse dépend des deux espèces.'
                : 'Étape lente = ionisation R-X → R⁺. Le nucléophile n\'intervient pas dans la limitante.'}
            </div>
          </FormulaBox>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Théorie" noDivider>
          <div className="space-y-3">
            <CollapsibleSection title="SN2 — Substitution bimoléculaire" icon={BookOpen}>
              <p className="mb-2">
                Le nucléophile attaque le carbone par <strong>l&apos;arrière</strong>, opposé au groupe partant. La liaison se forme en même temps que l&apos;autre se rompt.
              </p>
              <ul className="list-disc list-inside space-y-1 text-[11px]">
                <li>Concertée → 1 seul TS</li>
                <li><strong>Inversion de Walden</strong> (parapluie qui se retourne)</li>
                <li>Favorisée par : substrat peu encombré, Nu fort, solvant aprotique polaire</li>
              </ul>
            </CollapsibleSection>

            <CollapsibleSection title="SN1 — Substitution unimoléculaire" icon={Lightbulb}>
              <p className="mb-2">
                Mécanisme en 2 étapes : (1) ionisation lente formant un <strong>carbocation</strong> plan, (2) attaque rapide du Nu sur les deux faces.
              </p>
              <ul className="list-disc list-inside space-y-1 text-[11px]">
                <li>2 états de transition avec puits intermédiaire</li>
                <li><strong>Racémisation</strong> (mélange 50/50 R + S)</li>
                <li>Favorisée par : substrat encombré (3°), solvant protique polaire qui solvate les ions</li>
              </ul>
            </CollapsibleSection>

            <CollapsibleSection title="Stabilité des carbocations" icon={Sparkles}>
              <p className="mb-2">
                Un carbocation est d&apos;autant plus stable qu&apos;il est <strong>substitué</strong> (effet inductif donneur des groupes alkyles + hyperconjugaison).
              </p>
              <div className="font-mono text-[11px] bg-zinc-50 p-2 rounded border border-zinc-200 my-1 text-center">
                3° &gt; 2° &gt; 1° &gt; méthyle
              </div>
              <p className="text-[11px] opacity-60">
                Cette hiérarchie explique pourquoi SN1 est l&apos;apanage des substrats tertiaires.
              </p>
            </CollapsibleSection>
          </div>
        </ExperimentSidebar.Section>
      </ExperimentSidebar>

      <main className="flex-1 flex flex-col overflow-auto bg-zinc-50 p-6 gap-4">
        {/* Animation moléculaire */}
        <div className="bg-white rounded-lg border border-zinc-200 p-6">
          <div className="text-[9px] font-bold uppercase tracking-[0.25em] text-zinc-400 mb-3">
            Animation — {mech} {sceneState.showCarbocation && <span className="ml-2 px-2 py-0.5 bg-red-50 text-red-700 rounded text-[8px] font-mono">Intermédiaire R⁺</span>}
          </div>
          <MoleculeScene scene={sceneState} substrate={substrate} mech={mech} />
        </div>

        {/* Profil énergétique */}
        <div className="bg-white rounded-lg border border-zinc-200 p-4">
          <div className="text-[9px] font-bold uppercase tracking-[0.25em] text-zinc-400 mb-2">
            Profil énergétique — {mech === 'SN2' ? 'cloche unique' : 'deux barrières + puits'}
          </div>
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
            {/* Grille */}
            {Array.from({ length: 4 }).map((_, i) => {
              const E = Emin + ((Emax - Emin) * i) / 3;
              return <line key={i} x1={PAD_L} x2={W - PAD_R} y1={yS(E)} y2={yS(E)} stroke="#e4e4e7" strokeWidth="0.5" />;
            })}
            {/* Axes */}
            <line x1={PAD_L} x2={PAD_L} y1={PAD_T} y2={H - PAD_B} stroke="#71717a" strokeWidth="1" />
            <line x1={PAD_L} x2={W - PAD_R} y1={H - PAD_B} y2={H - PAD_B} stroke="#71717a" strokeWidth="1" />
            <text x={PAD_L - 30} y={PAD_T + 4} fontSize="10" fill="#52525b" fontFamily="monospace">E</text>
            <text x={W - PAD_R} y={H - 4} textAnchor="end" fontSize="10" fill="#52525b" fontFamily="monospace">Coord. réaction</text>

            {/* Réactifs / Produits */}
            <text x={PAD_L + 8} y={yS(0) - 8} fontSize="10" fill="#52525b" fontFamily="monospace">R-X + Nu</text>
            <text x={W - PAD_R - 8} y={yS(-0.3) - 8} textAnchor="end" fontSize="10" fill="#52525b" fontFamily="monospace">R-Nu + X</text>

            {/* Annotations TS */}
            {mech === 'SN2' ? (
              <text x={xS(0.5)} y={yS(0.7) - 8} textAnchor="middle" fontSize="10" fill="#dc2626" fontFamily="monospace">TS</text>
            ) : (
              <>
                <text x={xS(0.32)} y={yS(0.85) - 8} textAnchor="middle" fontSize="10" fill="#dc2626" fontFamily="monospace">TS₁</text>
                <text x={xS(0.55)} y={yS(-0.35) + 16} textAnchor="middle" fontSize="10" fill="#0369a1" fontFamily="monospace">R⁺</text>
                <text x={xS(0.78)} y={yS(0.45) - 8} textAnchor="middle" fontSize="10" fill="#dc2626" fontFamily="monospace">TS₂</text>
              </>
            )}

            <path d={energyPath} fill="none" stroke="#0369a1" strokeWidth="2.5" />

            {/* Point courant */}
            <circle cx={xS(progress)} cy={yS(currentE)} r="6" fill="#0369a1" stroke="white" strokeWidth="2" />
            <line x1={xS(progress)} x2={xS(progress)} y1={PAD_T} y2={H - PAD_B} stroke="#0369a1" strokeWidth="0.5" strokeDasharray="3,3" opacity="0.4" />
          </svg>
        </div>

        {/* Comparatif */}
        <div className="bg-white rounded-lg border border-zinc-200 p-4">
          <div className="text-[9px] font-bold uppercase tracking-[0.25em] text-zinc-400 mb-3">
            Tableau comparatif
          </div>
          <table className="w-full text-[11px]">
            <thead>
              <tr className="border-b border-zinc-200">
                <th className="text-left py-2 font-medium text-zinc-500">Critère</th>
                <th className="text-left py-2 font-medium text-zinc-500">SN2</th>
                <th className="text-left py-2 font-medium text-zinc-500">SN1</th>
              </tr>
            </thead>
            <tbody>
              {[
                ['Cinétique', 'v = k[R-X][Nu]', 'v = k[R-X]'],
                ['Mécanisme', 'Concerté (1 étape)', '2 étapes (carbocation)'],
                ['Stéréochimie', 'Inversion (Walden)', 'Racémisation 50/50'],
                ['Substrat', 'Méthyle, 1°', '3° (carbocation stable)'],
                ['Nucléophile', 'Fort (OH⁻, CN⁻)', 'Faible (H₂O, ROH)'],
                ['Solvant', 'Aprotique polaire (DMSO)', 'Protique polaire (H₂O)'],
              ].map(([k, a, b], i) => (
                <tr key={i} className="border-b border-zinc-100">
                  <td className="py-2 font-medium text-zinc-700">{k}</td>
                  <td className={`py-2 font-mono ${mech === 'SN2' ? 'text-emerald-700 font-bold' : 'text-zinc-600'}`}>{a}</td>
                  <td className={`py-2 font-mono ${mech === 'SN1' ? 'text-emerald-700 font-bold' : 'text-zinc-600'}`}>{b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}

function Slider({ label, value, setValue, min, max, step, fmt }: { label: string; value: number; setValue: (v: number) => void; min: number; max: number; step: number; fmt: (v: number) => string }) {
  return (
    <div>
      <div className="flex justify-between items-center mb-1.5">
        <label className="text-[10px] font-medium text-zinc-600">{label}</label>
        <span className="text-[11px] font-mono font-bold text-zinc-900">{fmt(value)}</span>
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

type Scene = {
  nuX: number;
  nuY: number;
  lgX: number;
  lgY: number;
  cBondToLG: number;
  cBondToNu: number;
  inversion: number; // -1 → tetraèdre "bas", 0 → plan (TS), +1 → tetraèdre "haut"
  showCarbocation: boolean;
};

function MoleculeScene({ scene, substrate, mech }: { scene: Scene; substrate: Substrate; mech: Mechanism }) {
  const W = 720;
  const H = 220;
  const cx = W / 2;
  const cy = H / 2;
  const SCALE = 55;

  const nbR = SUBSTRATE_LABELS[substrate].carbons;
  // Trois substituants méthyle (R) répartis autour, avec inversion qui les fait basculer
  const inv = scene.inversion;
  const rGroups = Array.from({ length: 3 }).map((_, i) => {
    const baseAngle = (Math.PI / 2) + (i * 2 * Math.PI) / 3;
    const tilt = inv * 0.5; // bascule
    const x = Math.cos(baseAngle) * 0.9;
    const yOffset = -Math.abs(Math.sin(baseAngle)) * 0.3 + tilt;
    return { x: cx + x * SCALE, y: cy + yOffset * SCALE, label: i < nbR ? 'R' : 'H' };
  });

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
      {/* Fond avec axe */}
      <line x1="0" x2={W} y1={cy} y2={cy} stroke="#e4e4e7" strokeWidth="0.5" strokeDasharray="3,3" />

      {/* Substituants R/H */}
      {rGroups.map((g, i) => (
        <g key={i}>
          <line x1={cx} x2={g.x} y1={cy} y2={g.y} stroke="#27272a" strokeWidth="1.5" />
          <circle cx={g.x} cy={g.y} r="14" fill={g.label === 'R' ? '#a3a3a3' : '#e5e7eb'} stroke="#27272a" strokeWidth="1" />
          <text x={g.x} y={g.y + 4} textAnchor="middle" fontSize="10" fill="#0a0a0a" fontFamily="monospace" fontWeight="bold">{g.label}</text>
        </g>
      ))}

      {/* Liaison C-LG */}
      {scene.cBondToLG > 0.05 && (
        <line
          x1={cx}
          x2={cx + scene.lgX * SCALE}
          y1={cy}
          y2={cy + scene.lgY * SCALE}
          stroke="#dc2626"
          strokeWidth={1.5 * scene.cBondToLG}
          opacity={scene.cBondToLG}
          strokeDasharray={scene.cBondToLG < 1 ? '4,3' : 'none'}
        />
      )}
      {/* Leaving group X */}
      {scene.cBondToLG > 0.05 && (
        <g>
          <circle cx={cx + scene.lgX * SCALE} cy={cy + scene.lgY * SCALE} r="14" fill="#fecaca" stroke="#dc2626" strokeWidth="1.5" />
          <text x={cx + scene.lgX * SCALE} y={cy + scene.lgY * SCALE + 4} textAnchor="middle" fontSize="10" fill="#7f1d1d" fontFamily="monospace" fontWeight="bold">X⁻</text>
        </g>
      )}

      {/* Liaison C-Nu */}
      {scene.cBondToNu > 0.05 && (
        <line
          x1={cx}
          x2={cx + scene.nuX * SCALE}
          y1={cy}
          y2={cy + scene.nuY * SCALE}
          stroke="#0369a1"
          strokeWidth={1.5 * scene.cBondToNu}
          opacity={scene.cBondToNu}
          strokeDasharray={scene.cBondToNu < 1 ? '4,3' : 'none'}
        />
      )}
      {/* Nucléophile */}
      <g>
        <circle cx={cx + scene.nuX * SCALE} cy={cy + scene.nuY * SCALE} r="14" fill="#bfdbfe" stroke="#0369a1" strokeWidth="1.5" />
        <text x={cx + scene.nuX * SCALE} y={cy + scene.nuY * SCALE + 4} textAnchor="middle" fontSize="10" fill="#0c4a6e" fontFamily="monospace" fontWeight="bold">Nu⁻</text>
      </g>

      {/* Carbone central */}
      <circle cx={cx} cy={cy} r={scene.showCarbocation ? 18 : 14} fill={scene.showCarbocation ? '#fef3c7' : '#0a0a0a'} stroke={scene.showCarbocation ? '#d97706' : '#0a0a0a'} strokeWidth="1.5" />
      <text x={cx} y={cy + 4} textAnchor="middle" fontSize="11" fill={scene.showCarbocation ? '#7c2d12' : 'white'} fontFamily="monospace" fontWeight="bold">
        {scene.showCarbocation ? 'C⁺' : 'C'}
      </text>

      {/* Flèche d'inversion (SN2) */}
      {mech === 'SN2' && Math.abs(scene.inversion) > 0.1 && Math.abs(scene.inversion) < 0.95 && (
        <text x={cx} y={cy + 50} textAnchor="middle" fontSize="9" fill="#dc2626" fontFamily="monospace" fontStyle="italic">
          ↻ inversion de Walden
        </text>
      )}

      {/* Légende */}
      <g transform={`translate(${W - 200}, 20)`}>
        <rect x="-6" y="-12" width="200" height="60" fill="white" stroke="#e4e4e7" rx="3" />
        <circle cx="6" cy="0" r="5" fill="#bfdbfe" stroke="#0369a1" />
        <text x="18" y="3" fontSize="9" fill="#52525b" fontFamily="monospace">Nucléophile (Nu⁻)</text>
        <circle cx="6" cy="16" r="5" fill="#fecaca" stroke="#dc2626" />
        <text x="18" y="19" fontSize="9" fill="#52525b" fontFamily="monospace">Groupe partant (X⁻)</text>
        <circle cx="6" cy="32" r="5" fill="#fef3c7" stroke="#d97706" />
        <text x="18" y="35" fontSize="9" fill="#52525b" fontFamily="monospace">Carbocation (R⁺)</text>
      </g>
    </svg>
  );
}
