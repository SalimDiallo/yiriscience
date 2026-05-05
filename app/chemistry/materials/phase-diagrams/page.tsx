'use client';

import ExperimentSidebar from '@/components/ExperimentSidebar';
import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import FormulaBox from '@/components/pedagogy/FormulaBox';
import { BookOpen, Lightbulb, Sparkles, Thermometer } from 'lucide-react';
import { useMemo, useState } from 'react';

type System = 'isomorphous' | 'eutectic';

type SystemDef = {
  key: System;
  name: string;
  A: string; // composant A
  B: string; // composant B
  TmA: number; // °C
  TmB: number; // °C
  // Pour eutectique
  Teut?: number;
  Xeut?: number; // fraction massique de B au point eutectique
  alphaSolubility?: number; // solubilité max de B dans α (côté A)
  betaSolubility?: number; // solubilité max de A dans β (côté B)
  description: string;
};

const SYSTEMS: Record<System, SystemDef> = {
  isomorphous: {
    key: 'isomorphous',
    name: 'Cu-Ni (isomorphe)',
    A: 'Cu',
    B: 'Ni',
    TmA: 1085,
    TmB: 1455,
    description: 'Solubilité totale dans toutes les proportions à l\'état solide. Solidus et liquidus simples.',
  },
  eutectic: {
    key: 'eutectic',
    name: 'Pb-Sn (eutectique)',
    A: 'Pb',
    B: 'Sn',
    TmA: 327,
    TmB: 232,
    Teut: 183,
    Xeut: 0.619,
    alphaSolubility: 0.183, // 18,3% Sn dans α-Pb max
    betaSolubility: 0.025, // 2,5% Pb dans β-Sn max (très faible)
    description: 'Eutectique à 183 °C, 61,9 % Sn. Brasure tendre classique.',
  },
};

// Liquidus pour système isomorphe : interpolation lensiculaire
function liquidusIso(x: number, TmA: number, TmB: number): number {
  // Forme en lentille : T_liq plus haute. Approximation : courbe convexe vers le haut
  const Tlin = TmA + (TmB - TmA) * x;
  const bow = 30 * x * (1 - x); // bombement
  return Tlin + bow;
}

function solidusIso(x: number, TmA: number, TmB: number): number {
  const Tlin = TmA + (TmB - TmA) * x;
  const bow = 30 * x * (1 - x);
  return Tlin - bow;
}

// Liquidus pour eutectique : deux branches qui se rejoignent à Xeut, Teut
function liquidusEut(x: number, def: SystemDef): number {
  const { TmA, TmB, Teut, Xeut } = def;
  if (Teut === undefined || Xeut === undefined) return TmA;
  if (x < Xeut) {
    return TmA + (Teut - TmA) * (x / Xeut);
  }
  return TmB + (Teut - TmB) * ((1 - x) / (1 - Xeut));
}

// Solvus α (limite de solubilité côté A)
function solvusAlpha(T: number, def: SystemDef): number {
  if (def.alphaSolubility === undefined || def.Teut === undefined) return 0;
  // Solubilité augmente avec T jusqu'à Teut, redescend en dessous
  if (T >= def.Teut) return def.alphaSolubility;
  const f = T / def.Teut;
  return def.alphaSolubility * Math.max(0.05, f * f);
}

// Solvus β (limite de solubilité côté B)
function solvusBeta(T: number, def: SystemDef): number {
  if (def.betaSolubility === undefined || def.Teut === undefined) return 1;
  if (T >= def.Teut) return 1 - def.betaSolubility;
  const f = T / def.Teut;
  return 1 - def.betaSolubility * Math.max(0.05, f * f);
}

type PhaseInfo = {
  region: string;
  phases: string[];
  fractions: { phase: string; fraction: number; composition: number }[];
  description: string;
};

function determinePhase(x: number, T: number, def: SystemDef): PhaseInfo {
  if (def.key === 'isomorphous') {
    const Tliq = liquidusIso(x, def.TmA, def.TmB);
    const Tsol = solidusIso(x, def.TmA, def.TmB);
    if (T > Tliq) {
      return {
        region: 'Liquide',
        phases: ['L'],
        fractions: [{ phase: 'L', fraction: 1, composition: x }],
        description: 'Phase liquide unique. Tous les atomes sont mobiles.',
      };
    }
    if (T < Tsol) {
      return {
        region: 'Solide α',
        phases: ['α'],
        fractions: [{ phase: 'α', fraction: 1, composition: x }],
        description: 'Solution solide unique. Cristal homogène.',
      };
    }
    // Zone biphasée : règle des leviers
    // Trouver les compositions du liquide et solide à T
    // On résout numériquement : x_L tel que liquidusIso(x_L) = T, idem solidus
    const findX = (target: number, fn: (x: number) => number): number => {
      let lo = 0, hi = 1;
      for (let i = 0; i < 60; i++) {
        const mid = (lo + hi) / 2;
        if (fn(mid) < target) lo = mid;
        else hi = mid;
      }
      return (lo + hi) / 2;
    };
    const xL = findX(T, (x) => liquidusIso(x, def.TmA, def.TmB));
    const xS = findX(T, (x) => solidusIso(x, def.TmA, def.TmB));
    const fL = (xS - x) / (xS - xL);
    const fS = 1 - fL;
    return {
      region: 'L + α',
      phases: ['L', 'α'],
      fractions: [
        { phase: 'L', fraction: fL, composition: xL },
        { phase: 'α', fraction: fS, composition: xS },
      ],
      description: 'Zone biphasée liquide + solide. Règle des leviers donne les fractions.',
    };
  }

  // Eutectique
  const Tliq = liquidusEut(x, def);
  const Teut = def.Teut!;
  const Xeut = def.Xeut!;
  const xAlphaMax = def.alphaSolubility!;
  const xBetaMin = 1 - def.betaSolubility!;

  if (T > Tliq) {
    return {
      region: 'Liquide',
      phases: ['L'],
      fractions: [{ phase: 'L', fraction: 1, composition: x }],
      description: 'Phase liquide unique au-dessus du liquidus.',
    };
  }

  // Solvus
  const xAT = solvusAlpha(T, def);
  const xBT = solvusBeta(T, def);

  if (T < Teut) {
    if (x < xAT) {
      return {
        region: 'α',
        phases: ['α'],
        fractions: [{ phase: 'α', fraction: 1, composition: x }],
        description: 'Solution solide α (riche en ' + def.A + ').',
      };
    }
    if (x > xBT) {
      return {
        region: 'β',
        phases: ['β'],
        fractions: [{ phase: 'β', fraction: 1, composition: x }],
        description: 'Solution solide β (riche en ' + def.B + ').',
      };
    }
    // α + β
    const fAlpha = (xBT - x) / (xBT - xAT);
    const fBeta = 1 - fAlpha;
    return {
      region: 'α + β',
      phases: ['α', 'β'],
      fractions: [
        { phase: 'α', fraction: fAlpha, composition: xAT },
        { phase: 'β', fraction: fBeta, composition: xBT },
      ],
      description: 'Mélange biphasé α + β. Règle des leviers.',
    };
  }

  // T entre Teut et liquidus
  if (x < Xeut) {
    // L + α
    // Composition liquidus à T (côté gauche)
    const findX = (target: number): number => {
      let lo = 0, hi = Xeut;
      for (let i = 0; i < 60; i++) {
        const mid = (lo + hi) / 2;
        if (liquidusEut(mid, def) > target) lo = mid; else hi = mid;
      }
      return (lo + hi) / 2;
    };
    const xL = findX(T);
    const xA = xAlphaMax; // composition de α à Teut, simplifié
    if (x < xA) {
      // α seule
      return {
        region: 'α',
        phases: ['α'],
        fractions: [{ phase: 'α', fraction: 1, composition: x }],
        description: 'Solution solide α.',
      };
    }
    const fL = (xA - x) / (xA - xL);
    return {
      region: 'L + α',
      phases: ['L', 'α'],
      fractions: [
        { phase: 'L', fraction: fL < 0 ? 0 : fL > 1 ? 1 : fL, composition: xL },
        { phase: 'α', fraction: 1 - (fL < 0 ? 0 : fL > 1 ? 1 : fL), composition: xA },
      ],
      description: 'Zone biphasée L + α (côté riche en ' + def.A + ').',
    };
  }
  // x >= Xeut : L + β
  const findXR = (target: number): number => {
    let lo = Xeut, hi = 1;
    for (let i = 0; i < 60; i++) {
      const mid = (lo + hi) / 2;
      if (liquidusEut(mid, def) > target) hi = mid; else lo = mid;
    }
    return (lo + hi) / 2;
  };
  const xL = findXR(T);
  const xB = 1 - def.betaSolubility!;
  const fL = (xB - x) / (xB - xL);
  return {
    region: 'L + β',
    phases: ['L', 'β'],
    fractions: [
      { phase: 'L', fraction: fL < 0 ? 0 : fL > 1 ? 1 : fL, composition: xL },
      { phase: 'β', fraction: 1 - (fL < 0 ? 0 : fL > 1 ? 1 : fL), composition: xB },
    ],
    description: 'Zone biphasée L + β (côté riche en ' + def.B + ').',
  };
}

export default function PhaseDiagramsPage() {
  const [systemKey, setSystemKey] = useState<System>('eutectic');
  const [x, setX] = useState(0.4); // fraction massique de B
  const [T, setT] = useState(300);

  const def = SYSTEMS[systemKey];

  const phaseInfo = useMemo(() => determinePhase(x, T, def), [x, T, def]);

  // Génération des courbes
  const N = 200;
  const liquidusPts = useMemo(() => {
    const pts: { x: number; T: number }[] = [];
    for (let i = 0; i <= N; i++) {
      const xi = i / N;
      const T = def.key === 'isomorphous' ? liquidusIso(xi, def.TmA, def.TmB) : liquidusEut(xi, def);
      pts.push({ x: xi, T });
    }
    return pts;
  }, [def]);

  const solidusPts = useMemo(() => {
    if (def.key === 'isomorphous') {
      const pts: { x: number; T: number }[] = [];
      for (let i = 0; i <= N; i++) {
        const xi = i / N;
        pts.push({ x: xi, T: solidusIso(xi, def.TmA, def.TmB) });
      }
      return pts;
    }
    return [];
  }, [def]);

  const solvusAlphaPts = useMemo(() => {
    if (def.key !== 'eutectic') return [];
    const pts: { x: number; T: number }[] = [];
    for (let i = 0; i <= 50; i++) {
      const Ti = (i / 50) * def.Teut!;
      pts.push({ x: solvusAlpha(Ti, def), T: Ti });
    }
    return pts;
  }, [def]);

  const solvusBetaPts = useMemo(() => {
    if (def.key !== 'eutectic') return [];
    const pts: { x: number; T: number }[] = [];
    for (let i = 0; i <= 50; i++) {
      const Ti = (i / 50) * def.Teut!;
      pts.push({ x: solvusBeta(Ti, def), T: Ti });
    }
    return pts;
  }, [def]);

  // Plage T affichée
  const Tmax = Math.max(def.TmA, def.TmB) + 100;
  const Tmin = 0;

  // Geometry
  const W = 720;
  const H = 420;
  const PAD_L = 60;
  const PAD_R = 30;
  const PAD_T = 30;
  const PAD_B = 50;
  const xS = (xi: number) => PAD_L + xi * (W - PAD_L - PAD_R);
  const yS = (Ti: number) => PAD_T + (1 - (Ti - Tmin) / (Tmax - Tmin)) * (H - PAD_T - PAD_B);

  const liquidusPath = useMemo(() => liquidusPts.map((p, i) => `${i === 0 ? 'M' : 'L'}${xS(p.x).toFixed(1)},${yS(p.T).toFixed(1)}`).join(' '), [liquidusPts]); // eslint-disable-line react-hooks/exhaustive-deps
  const solidusPath = useMemo(() => solidusPts.map((p, i) => `${i === 0 ? 'M' : 'L'}${xS(p.x).toFixed(1)},${yS(p.T).toFixed(1)}`).join(' '), [solidusPts]); // eslint-disable-line react-hooks/exhaustive-deps
  const solvusAlphaPath = useMemo(() => solvusAlphaPts.map((p, i) => `${i === 0 ? 'M' : 'L'}${xS(p.x).toFixed(1)},${yS(p.T).toFixed(1)}`).join(' '), [solvusAlphaPts]); // eslint-disable-line react-hooks/exhaustive-deps
  const solvusBetaPath = useMemo(() => solvusBetaPts.map((p, i) => `${i === 0 ? 'M' : 'L'}${xS(p.x).toFixed(1)},${yS(p.T).toFixed(1)}`).join(' '), [solvusBetaPts]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="flex h-full bg-[#fefefe] font-sans  select-none text-zinc-900">
      <ExperimentSidebar title="Diagrammes de Phase" storageKey="phase-diagrams" defaultWidth={340} minWidth={280} maxWidth={520}>
        <ExperimentSidebar.Section title="Système binaire">
          <div className="space-y-1">
            {(Object.keys(SYSTEMS) as System[]).map((s) => (
              <button
                key={s}
                onClick={() => {
                  setSystemKey(s);
                  setT(SYSTEMS[s].key === 'eutectic' ? 300 : 1300);
                  setX(0.4);
                }}
                className={`w-full px-2 py-1.5 text-xs text-left border transition-colors ${systemKey === s ? 'border-[var(--color-primary)] bg-[rgba(30,58,95,0.06)]' : 'border-[rgba(30,58,95,0.25)] hover:bg-[rgba(30,58,95,0.06)]'}`}
              >
                <div style={{ fontWeight: 700 }}>{SYSTEMS[s].name}</div>
                <div className="text-[10px] opacity-60 mt-0.5">{SYSTEMS[s].description}</div>
              </button>
            ))}
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Coordonnées">
          <div className="space-y-3">
            <Slider label={`Composition (% ${def.B})`} unit="%" value={x * 100} setValue={(v) => setX(v / 100)} min={0} max={100} step={0.5} fmt={(v) => v.toFixed(1)} />
            <Slider label="Température" unit="°C" value={T} setValue={(v) => setT(v)} min={Tmin} max={Tmax} step={1} fmt={(v) => v.toFixed(0)} />
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="État actuel">
          <div className="px-2 py-1.5 border-l-2 border-emerald-600 text-[11px]">
            <div className="flex justify-between"><span className="opacity-70">Région</span><span style={{ fontWeight: 700 }}>{phaseInfo.region}</span></div>
            <div className="flex justify-between mt-1"><span className="opacity-70">Phases</span><span>{phaseInfo.phases.join(' + ')}</span></div>
          </div>
          <div className="mt-1.5 space-y-1">
            {phaseInfo.fractions.map((f) => (
              <div key={f.phase} className="px-2 py-1 border border-[rgba(30,58,95,0.25)] text-[10px]">
                <div className="flex justify-between"><span className="opacity-70">f({f.phase})</span><span style={{ fontWeight: 700 }}>{(f.fraction * 100).toFixed(1)} %</span></div>
                <div className="flex justify-between mt-0.5"><span className="opacity-70">Compo.</span><span>{(f.composition * 100).toFixed(1)} % {def.B}</span></div>
              </div>
            ))}
          </div>
        </ExperimentSidebar.Section>

        {def.key === 'eutectic' && def.Teut && def.Xeut && (
          <ExperimentSidebar.Section title="Point eutectique">
            <div className="px-2 py-1.5 border-l-2 border-amber-600 text-[11px]">
              <div className="flex justify-between"><span className="opacity-70">Teut</span><span className="font-mono text-amber-900" style={{ fontWeight: 700 }}>{def.Teut} °C</span></div>
              <div className="flex justify-between mt-1"><span className="opacity-70">Composition</span><span className="font-mono text-amber-900" style={{ fontWeight: 700 }}>{(def.Xeut * 100).toFixed(1)} % {def.B}</span></div>
              <div className="text-[10px] opacity-60 mt-1 italic">L → α + β (3 phases)</div>
            </div>
          </ExperimentSidebar.Section>
        )}

        <ExperimentSidebar.Section title="Règle des leviers" noDivider>
          <FormulaBox variant="highlight">f(α) = (xL − x) / (xL − xα)</FormulaBox>
          <div className="mt-2 px-2 py-1.5 border-l-2 border-amber-600 text-[10px]">
            Fractions inversement proportionnelles aux bras du levier passant par x.
          </div>
        </ExperimentSidebar.Section>

        <CollapsibleSection title="Liquidus et solidus" icon={BookOpen}>
          <p className="mb-2">
            <strong>Liquidus</strong> : tout liquide au-dessus. <strong>Solidus</strong> : tout solide en dessous. Entre : L + solide.
          </p>
        </CollapsibleSection>

        <CollapsibleSection title="Eutectique" icon={Lightbulb}>
          <p className="mb-2">
            Point invariant : <strong>L → α + β</strong> simultanément. Température de fusion la plus basse.
          </p>
        </CollapsibleSection>

        <CollapsibleSection title="Solvus" icon={Sparkles}>
          <p className="mb-2">
            Limite de solubilité dans une phase solide. Solubilité ↓ quand T ↓. Permet le <strong>durcissement par précipitation</strong>.
          </p>
        </CollapsibleSection>
      </ExperimentSidebar>

      <main className="flex-1 flex flex-col overflow-auto bg-zinc-50 p-6 gap-4">
        <div className="bg-white rounded-lg border border-zinc-200 p-4">
          <div className="text-[9px] font-bold uppercase tracking-[0.25em] text-zinc-400 mb-3 flex items-center gap-2">
            <Thermometer size={12} /> Diagramme de phase {def.A}-{def.B}
          </div>
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
            {/* Grille */}
            {Array.from({ length: 6 }).map((_, i) => {
              const Ti = Tmin + ((Tmax - Tmin) * i) / 5;
              return (
                <g key={i}>
                  <line x1={PAD_L} x2={W - PAD_R} y1={yS(Ti)} y2={yS(Ti)} stroke="#e4e4e7" strokeWidth="0.5" />
                  <text x={PAD_L - 6} y={yS(Ti) + 3} textAnchor="end" fontSize="9" fill="#a1a1aa" fontFamily="monospace">{Ti.toFixed(0)}</text>
                </g>
              );
            })}
            {Array.from({ length: 11 }).map((_, i) => {
              const xi = i / 10;
              return (
                <g key={i}>
                  <line x1={xS(xi)} x2={xS(xi)} y1={PAD_T} y2={H - PAD_B} stroke="#e4e4e7" strokeWidth="0.5" />
                  <text x={xS(xi)} y={H - PAD_B + 14} textAnchor="middle" fontSize="9" fill="#a1a1aa" fontFamily="monospace">{(xi * 100).toFixed(0)}</text>
                </g>
              );
            })}
            <line x1={PAD_L} x2={PAD_L} y1={PAD_T} y2={H - PAD_B} stroke="#71717a" strokeWidth="1" />
            <line x1={PAD_L} x2={W - PAD_R} y1={H - PAD_B} y2={H - PAD_B} stroke="#71717a" strokeWidth="1" />
            <text x={PAD_L - 50} y={PAD_T + 12} fontSize="10" fill="#52525b" fontFamily="monospace">T (°C)</text>
            <text x={W - PAD_R} y={H - PAD_B + 28} textAnchor="end" fontSize="10" fill="#52525b" fontFamily="monospace">% {def.B} →</text>
            <text x={PAD_L} y={H - 8} fontSize="10" fill="#52525b" fontFamily="monospace">{def.A}</text>
            <text x={W - PAD_R} y={H - 8} textAnchor="end" fontSize="10" fill="#52525b" fontFamily="monospace">{def.B}</text>

            {/* Eutectique : ligne horizontale */}
            {def.key === 'eutectic' && def.Teut !== undefined && def.alphaSolubility !== undefined && def.betaSolubility !== undefined && (
              <line
                x1={xS(def.alphaSolubility)}
                x2={xS(1 - def.betaSolubility)}
                y1={yS(def.Teut)}
                y2={yS(def.Teut)}
                stroke="#dc2626"
                strokeWidth="1.5"
                strokeDasharray="0"
              />
            )}

            {/* Liquidus */}
            <path d={liquidusPath} fill="none" stroke="#0369a1" strokeWidth="2" />
            {/* Solidus */}
            {solidusPath && <path d={solidusPath} fill="none" stroke="#10b981" strokeWidth="2" />}
            {/* Solvus */}
            {solvusAlphaPath && <path d={solvusAlphaPath} fill="none" stroke="#a855f7" strokeWidth="1.5" strokeDasharray="3,2" />}
            {solvusBetaPath && <path d={solvusBetaPath} fill="none" stroke="#a855f7" strokeWidth="1.5" strokeDasharray="3,2" />}

            {/* Labels TmA et TmB */}
            <circle cx={xS(0)} cy={yS(def.TmA)} r="3" fill="#0369a1" />
            <text x={xS(0) + 6} y={yS(def.TmA) + 3} fontSize="9" fill="#0369a1" fontFamily="monospace">{def.A} : {def.TmA}°C</text>
            <circle cx={xS(1)} cy={yS(def.TmB)} r="3" fill="#0369a1" />
            <text x={xS(1) - 6} y={yS(def.TmB) + 3} textAnchor="end" fontSize="9" fill="#0369a1" fontFamily="monospace">{def.B} : {def.TmB}°C</text>

            {/* Eutectique label */}
            {def.key === 'eutectic' && def.Teut !== undefined && def.Xeut !== undefined && (
              <>
                <circle cx={xS(def.Xeut)} cy={yS(def.Teut)} r="4" fill="#dc2626" />
                <text x={xS(def.Xeut)} y={yS(def.Teut) + 16} textAnchor="middle" fontSize="10" fill="#dc2626" fontFamily="monospace" fontWeight="bold">E</text>
              </>
            )}

            {/* Point courant + tie-line si biphasé */}
            <circle cx={xS(x)} cy={yS(T)} r="6" fill="#dc2626" stroke="white" strokeWidth="2" />
            {phaseInfo.fractions.length === 2 && (
              <>
                <line
                  x1={xS(phaseInfo.fractions[0].composition)}
                  x2={xS(phaseInfo.fractions[1].composition)}
                  y1={yS(T)}
                  y2={yS(T)}
                  stroke="#dc2626"
                  strokeWidth="1.5"
                />
                {phaseInfo.fractions.map((f, idx) => (
                  <circle key={idx} cx={xS(f.composition)} cy={yS(T)} r="4" fill="white" stroke="#dc2626" strokeWidth="1.5" />
                ))}
              </>
            )}

            {/* Légende */}
            <g transform={`translate(${PAD_L + 10}, ${PAD_T + 14})`}>
              <line x1="0" x2="14" y1="0" y2="0" stroke="#0369a1" strokeWidth="2" />
              <text x="18" y="3" fontSize="9" fill="#52525b" fontFamily="monospace">Liquidus</text>
              {solidusPath && (
                <>
                  <line x1="80" x2="94" y1="0" y2="0" stroke="#10b981" strokeWidth="2" />
                  <text x="98" y="3" fontSize="9" fill="#52525b" fontFamily="monospace">Solidus</text>
                </>
              )}
              {def.key === 'eutectic' && (
                <>
                  <line x1="160" x2="174" y1="0" y2="0" stroke="#a855f7" strokeWidth="1.5" strokeDasharray="3,2" />
                  <text x="178" y="3" fontSize="9" fill="#52525b" fontFamily="monospace">Solvus</text>
                  <line x1="240" x2="254" y1="0" y2="0" stroke="#dc2626" strokeWidth="1.5" />
                  <text x="258" y="3" fontSize="9" fill="#52525b" fontFamily="monospace">Eutectique</text>
                </>
              )}
            </g>
          </svg>
        </div>

        {/* Visualisation microstructure */}
        <div className="bg-white rounded-lg border border-zinc-200 p-6">
          <div className="text-[9px] font-bold uppercase tracking-[0.25em] text-zinc-400 mb-3">
            Microstructure schématique
          </div>
          <Microstructure phaseInfo={phaseInfo} />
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

function Microstructure({ phaseInfo }: { phaseInfo: PhaseInfo }) {
  const W = 720;
  const H = 200;

  const colors: Record<string, string> = {
    L: '#bfdbfe',
    α: '#fed7aa',
    β: '#bbf7d0',
  };

  // On répartit les "grains" selon les fractions
  const totalGrains = 80;
  const grains: { phase: string; cx: number; cy: number; r: number }[] = [];
  let placed = 0;
  phaseInfo.fractions.forEach((f) => {
    const count = Math.round(f.fraction * totalGrains);
    for (let i = 0; i < count && placed < totalGrains; i++) {
      const cx = 30 + Math.sin(placed * 12.9898) * 10000 % 1 * (W - 60);
      const cy = 30 + Math.sin(placed * 78.233) * 10000 % 1 * (H - 60);
      const r = 12 + (Math.sin(placed * 39.346) * 10000 % 1) * 8;
      grains.push({ phase: f.phase, cx: ((cx % (W - 60)) + W - 60) % (W - 60) + 30, cy: ((cy % (H - 60)) + H - 60) % (H - 60) + 30, r });
      placed++;
    }
  });

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
      <rect x="0" y="0" width={W} height={H} fill="#fafafa" stroke="#e4e4e7" />
      {grains.map((g, i) => (
        <circle key={i} cx={g.cx} cy={g.cy} r={g.r} fill={colors[g.phase] ?? '#e5e7eb'} stroke="#27272a" strokeWidth="0.5" opacity="0.85" />
      ))}
      {/* Légende */}
      <g transform={`translate(20, ${H - 30})`}>
        <rect x="-6" y="-12" width="280" height="22" fill="white" stroke="#e4e4e7" rx="3" />
        {phaseInfo.fractions.map((f, i) => (
          <g key={f.phase} transform={`translate(${i * 100}, 0)`}>
            <circle cx="6" cy="0" r="6" fill={colors[f.phase] ?? '#e5e7eb'} stroke="#27272a" strokeWidth="0.5" />
            <text x="18" y="3" fontSize="9" fill="#52525b" fontFamily="monospace">{f.phase} : {(f.fraction * 100).toFixed(0)} %</text>
          </g>
        ))}
      </g>
    </svg>
  );
}
