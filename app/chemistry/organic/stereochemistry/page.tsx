'use client';

import ExperimentSidebar from '@/components/ExperimentSidebar';
import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import FormulaBox from '@/components/pedagogy/FormulaBox';
import { BookOpen, Lightbulb, RotateCcw, Sparkles } from 'lucide-react';
import Link from 'next/link';
import React, { useCallback, useMemo, useState } from 'react';

type Substituent = {
  key: string;
  label: string;
  color: string;
  // Priorité CIP simplifiée : numéro atomique du premier atome puis valeur d'ajustement
  priority: number;
  description: string;
};

const SUBSTITUENTS: Substituent[] = [
  { key: 'H', label: 'H', color: '#e5e7eb', priority: 1, description: 'Hydrogène — priorité minimale (Z = 1)' },
  { key: 'CH3', label: 'CH₃', color: '#a3a3a3', priority: 6.1, description: 'Méthyle — C lié à 3 H' },
  { key: 'C2H5', label: 'C₂H₅', color: '#737373', priority: 6.2, description: 'Éthyle — C lié à C,H,H' },
  { key: 'CHO', label: 'CHO', color: '#525252', priority: 6.5, description: 'Aldéhyde — C lié à O,O,H (double liaison comptée 2×)' },
  { key: 'COOH', label: 'COOH', color: '#404040', priority: 6.8, description: 'Acide carboxylique — C lié à O,O,O' },
  { key: 'NH2', label: 'NH₂', color: '#3b82f6', priority: 7, description: 'Amine — N (Z = 7)' },
  { key: 'OH', label: 'OH', color: '#dc2626', priority: 8, description: 'Hydroxyle — O (Z = 8)' },
  { key: 'F', label: 'F', color: '#84cc16', priority: 9, description: 'Fluor (Z = 9)' },
  { key: 'Cl', label: 'Cl', color: '#22c55e', priority: 17, description: 'Chlore (Z = 17)' },
  { key: 'Br', label: 'Br', color: '#a16207', priority: 35, description: 'Brome (Z = 35)' },
  { key: 'I', label: 'I', color: '#7c3aed', priority: 53, description: 'Iode (Z = 53)' },
];

type Preset = {
  key: string;
  title: string;
  description: string;
  subs: [string, string, string, string]; // 4 substituents
};

const PRESETS: Preset[] = [
  {
    key: 'cahn',
    title: 'Bromochlorofluorométhane',
    description: 'Modèle simple : H, F, Cl, Br. Priorités évidentes par numéro atomique.',
    subs: ['H', 'F', 'Cl', 'Br'],
  },
  {
    key: 'lactic',
    title: 'Acide lactique',
    description: 'Carbone α : H, OH, CH₃, COOH. Énantiomères naturels (L) et synthétiques (D).',
    subs: ['H', 'OH', 'CH3', 'COOH'],
  },
  {
    key: 'alanine',
    title: 'Alanine (acide aminé)',
    description: 'H, NH₂, CH₃, COOH. Configuration S pour la L-alanine biologique.',
    subs: ['H', 'NH2', 'CH3', 'COOH'],
  },
];

// Sommets d'un tétraèdre régulier (centre = origine)
const TETRA_VERTICES: [number, number, number][] = [
  [1, 1, 1],
  [1, -1, -1],
  [-1, 1, -1],
  [-1, -1, 1],
];

// Matrice de rotation Y puis X
function rotate(p: [number, number, number], rx: number, ry: number): [number, number, number] {
  const [x, y, z] = p;
  // Rotation Y
  const cy = Math.cos(ry), sy = Math.sin(ry);
  const x1 = x * cy + z * sy;
  const z1 = -x * sy + z * cy;
  // Rotation X
  const cx = Math.cos(rx), sx = Math.sin(rx);
  const y2 = y * cx - z1 * sx;
  const z2 = y * sx + z1 * cx;
  return [x1, y2, z2];
}

// Détermine R/S à partir des priorités placées aux 4 sommets
function determineRS(priorities: number[]): 'R' | 'S' | null {
  // Sort indices par priorité décroissante
  const indexed = priorities.map((p, i) => ({ p, i }));
  const sorted = [...indexed].sort((a, b) => b.p - a.p);
  if (sorted.length !== 4) return null;
  const [a, b, c, d] = sorted.map((s) => s.i);
  const va = TETRA_VERTICES[a];
  const vb = TETRA_VERTICES[b];
  const vc = TETRA_VERTICES[c];
  const vd = TETRA_VERTICES[d];
  // Vecteurs depuis le sommet d (priorité la plus basse)
  const u: [number, number, number] = [va[0] - vd[0], va[1] - vd[1], va[2] - vd[2]];
  const v: [number, number, number] = [vb[0] - vd[0], vb[1] - vd[1], vb[2] - vd[2]];
  const w: [number, number, number] = [vc[0] - vd[0], vc[1] - vd[1], vc[2] - vd[2]];
  // Produit mixte (déterminant)
  const det =
    u[0] * (v[1] * w[2] - v[2] * w[1]) -
    u[1] * (v[0] * w[2] - v[2] * w[0]) +
    u[2] * (v[0] * w[1] - v[1] * w[0]);
  return det > 0 ? 'R' : 'S';
}

export default function StereochemistryPage() {
  const [subKeys, setSubKeys] = useState<[string, string, string, string]>(['H', 'OH', 'CH3', 'COOH']);
  const [rotY, setRotY] = useState(0.6);
  const [rotX, setRotX] = useState(-0.3);
  const [showMirror, setShowMirror] = useState(true);
  const [interactionCount, setInteractionCount] = useState(0);

  const subs = useMemo(() => subKeys.map((k) => SUBSTITUENTS.find((s) => s.key === k)!), [subKeys]);
  const allDistinct = new Set(subKeys).size === 4;

  // R/S
  const rs = useMemo(() => {
    if (!allDistinct) return null;
    return determineRS(subs.map((s) => s.priority));
  }, [subs, allDistinct]);

  // Sommets projetés
  const projected = useMemo(() => {
    return TETRA_VERTICES.map((v) => {
      const r = rotate(v, rotX, rotY);
      // Projection orthographique simple, x → écran x, y → -y, z = profondeur
      return { x: r[0], y: -r[1], z: r[2] };
    });
  }, [rotX, rotY]);

  // Sommets miroir (réflexion par rapport au plan YZ)
  const projectedMirror = useMemo(() => {
    return TETRA_VERTICES.map((v) => {
      const r = rotate([-v[0], v[1], v[2]], rotX, rotY);
      return { x: r[0], y: -r[1], z: r[2] };
    });
  }, [rotX, rotY]);

  const applyPreset = (p: Preset) => {
    setSubKeys(p.subs);
    setInteractionCount((c) => c + 1);
  };

  const reset = useCallback(() => {
    setRotY(0.6);
    setRotX(-0.3);
  }, []);

  const setSlot = (slot: number, key: string) => {
    const next = [...subKeys] as [string, string, string, string];
    next[slot] = key;
    setSubKeys(next);
    setInteractionCount((c) => c + 1);
  };

  const swapTwo = () => {
    // Échange deux substituants → inversion de configuration
    const next = [...subKeys] as [string, string, string, string];
    [next[0], next[1]] = [next[1], next[0]];
    setSubKeys(next);
    setInteractionCount((c) => c + 1);
  };

  const feedback = useMemo(() => {
    if (!allDistinct) {
      return { emoji: '⚠️', text: 'Le carbone n\'est pas asymétrique : deux substituants identiques. Pas de chiralité.' };
    }
    if (interactionCount === 0) {
      return { emoji: '👋', text: 'Faites pivoter la molécule ou changez les substituants pour observer la chiralité.' };
    }
    if (!rs) return { emoji: '🤔', text: 'Configuration indéterminée.' };
    return {
      emoji: '🧬',
      text: `Configuration ${rs} : en regardant depuis l'opposé de ${subs.reduce((min, s) => (s.priority < min.priority ? s : min)).label}, l'ordre 1→2→3 va ${rs === 'R' ? 'à droite (clockwise)' : 'à gauche (counterclockwise)'}.`,
    };
  }, [allDistinct, interactionCount, rs, subs]);

  // Tri des indices par priorité décroissante (1 = plus haute)
  const ranks = useMemo(() => {
    const indexed = subs.map((s, i) => ({ priority: s.priority, i }));
    const sorted = [...indexed].sort((a, b) => b.priority - a.priority);
    const r: number[] = new Array(4).fill(0);
    sorted.forEach((s, idx) => { r[s.i] = idx + 1; });
    return r;
  }, [subs]);

  return (
    <div className="flex h-full bg-[#fefefe] font-sans overflow-hidden select-none text-zinc-900">
      <ExperimentSidebar
        title="Stéréochimie & Chiralité"
        storageKey="stereochemistry"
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
            Organique · ORG·01
          </div>
          <p className="text-[11px] opacity-70 leading-relaxed">
            Tétraèdre, énantiomères et configuration R/S.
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
              onClick={swapTwo}
              className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-[var(--color-primary)] text-white hover:opacity-90 transition-opacity text-[11px] font-bold uppercase tracking-wider"
            >
              ↔ Inverser 2 subs.
            </button>
            <button
              onClick={reset}
              className="px-3 py-2 border border-[rgba(30,58,95,0.25)] hover:bg-[rgba(30,58,95,0.06)] transition-colors"
              title="Réinitialiser la rotation"
            >
              <RotateCcw size={14} />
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

        <ExperimentSidebar.Section title="Substituants">
          <div className="space-y-2">
            {subKeys.map((k, idx) => (
              <div key={idx}>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[10px] opacity-70">Position {idx + 1}</span>
                  <span className={`text-[9px] font-mono px-1.5 py-0.5 ${ranks[idx] === 4 ? 'bg-zinc-100 text-zinc-500' : ranks[idx] === 1 ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-50 text-amber-700'}`} style={{ fontWeight: ranks[idx] === 1 ? 700 : 400 }}>
                    Priorité {ranks[idx]}
                  </span>
                </div>
                <select
                  value={k}
                  onChange={(e) => setSlot(idx, e.target.value)}
                  className="w-full text-[11px] font-mono px-2 py-1.5 border border-[rgba(30,58,95,0.25)] bg-transparent outline-none focus:border-[var(--color-primary)]"
                >
                  {SUBSTITUENTS.map((s) => (
                    <option key={s.key} value={s.key}>{s.label}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Vue 3D">
          <div className="space-y-3">
            <Slider label="Rotation Y" value={rotY} setValue={setRotY} min={-Math.PI} max={Math.PI} step={0.05} fmt={(v) => `${((v * 180) / Math.PI).toFixed(0)}°`} />
            <Slider label="Rotation X" value={rotX} setValue={setRotX} min={-Math.PI / 2} max={Math.PI / 2} step={0.05} fmt={(v) => `${((v * 180) / Math.PI).toFixed(0)}°`} />
            <label className="flex items-center justify-between text-[11px] cursor-pointer">
              <span>Afficher l&apos;énantiomère miroir</span>
              <input type="checkbox" checked={showMirror} onChange={(e) => setShowMirror(e.target.checked)} className="accent-[var(--color-primary)]" />
            </label>
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Diagnostic">
          <div className="space-y-2">
            <Stat label="Carbone asymétrique" value={allDistinct ? 'Oui' : 'Non'} highlight={allDistinct} />
            <Stat label="Configuration" value={rs ?? '—'} highlight />
            <Stat label="Énantiomère" value={rs ? (rs === 'R' ? '(S)' : '(R)') : '—'} />
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Formules">
          <FormulaBox title="Règle de Cahn-Ingold-Prelog" variant="highlight">
            Z(A) &gt; Z(B) ⇒ A prioritaire
            <div className="mt-2 text-[10px] text-amber-900 font-normal">
              On compare les numéros atomiques du premier atome. En cas d&apos;égalité, on compare les atomes suivants couche par couche.
            </div>
          </FormulaBox>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Théorie" noDivider>
          <div className="space-y-3">
            <CollapsibleSection title="Qu'est-ce que la chiralité ?" icon={BookOpen}>
              <p className="mb-2">
                Une molécule est <strong>chirale</strong> si son image dans un miroir n&apos;est pas superposable à elle-même — comme la main droite et la main gauche.
              </p>
              <p className="mb-2">
                Le cas le plus fréquent : un carbone <strong>asymétrique</strong>, lié à 4 substituants <em>tous différents</em>.
              </p>
              <p className="text-[11px] opacity-60 italic">
                Curiosité : (S)-limonène sent l&apos;orange, (R)-limonène sent le citron — même formule, odeur différente !
              </p>
            </CollapsibleSection>

            <CollapsibleSection title="Détermination R/S — méthode" icon={Lightbulb}>
              <ol className="list-decimal list-inside space-y-1 mb-2">
                <li>Classer les 4 substituants par priorité (CIP)</li>
                <li>Orienter le plus faible (priorité 4) vers l&apos;arrière</li>
                <li>Lire le sens 1 → 2 → 3 :
                  <ul className="list-disc list-inside ml-4 mt-1">
                    <li><strong>Sens horaire</strong> = R (rectus)</li>
                    <li><strong>Sens trigonométrique</strong> = S (sinister)</li>
                  </ul>
                </li>
              </ol>
              <p className="text-[11px] opacity-60">
                Astuce : un échange de 2 substituants inverse la configuration.
              </p>
            </CollapsibleSection>

            <CollapsibleSection title="Énantiomères vs Diastéréomères" icon={Sparkles}>
              <p className="mb-2">
                <strong>Énantiomères</strong> : images miroir non superposables. Mêmes propriétés physiques sauf pouvoir rotatoire (+α vs −α).
              </p>
              <p className="mb-2">
                <strong>Diastéréomères</strong> : stéréoisomères non miroir. Propriétés physiques différentes (Tf, Téb, solubilité).
              </p>
            </CollapsibleSection>
          </div>
        </ExperimentSidebar.Section>
      </ExperimentSidebar>

      <main className="flex-1 flex flex-col overflow-auto bg-zinc-50 p-6 gap-4">
        <div className="bg-white rounded-lg border border-zinc-200 p-6">
          <div className="text-[9px] font-bold uppercase tracking-[0.25em] text-zinc-400 mb-3">
            Modèle 3D
          </div>
          <div className={`grid ${showMirror ? 'grid-cols-2' : 'grid-cols-1'} gap-4`}>
            <Molecule3D
              title={rs ? `Configuration (${rs})` : 'Molécule'}
              vertices={projected}
              subs={subs}
              ranks={ranks}
              accent={rs === 'R' ? '#0369a1' : rs === 'S' ? '#dc2626' : '#71717a'}
              allDistinct={allDistinct}
            />
            {showMirror && (
              <Molecule3D
                title={rs ? `Énantiomère (${rs === 'R' ? 'S' : 'R'})` : 'Image miroir'}
                vertices={projectedMirror}
                subs={subs}
                ranks={ranks}
                accent={rs === 'R' ? '#dc2626' : '#0369a1'}
                allDistinct={allDistinct}
                mirror
              />
            )}
          </div>
        </div>

        <div className="bg-white rounded-lg border border-zinc-200 p-4">
          <div className="text-[9px] font-bold uppercase tracking-[0.25em] text-zinc-400 mb-3">
            Tableau des priorités CIP
          </div>
          <table className="w-full text-[11px]">
            <thead>
              <tr className="border-b border-zinc-200">
                <th className="text-left py-2 font-medium text-zinc-500">Position</th>
                <th className="text-left py-2 font-medium text-zinc-500">Substituant</th>
                <th className="text-left py-2 font-medium text-zinc-500">Premier atome / Z</th>
                <th className="text-right py-2 font-medium text-zinc-500">Priorité CIP</th>
              </tr>
            </thead>
            <tbody>
              {subs.map((s, i) => (
                <tr key={i} className="border-b border-zinc-100">
                  <td className="py-2 font-mono text-zinc-600">{i + 1}</td>
                  <td className="py-2 font-mono">
                    <span className="inline-block w-3 h-3 rounded-full mr-2 align-middle" style={{ backgroundColor: s.color }} />
                    <strong>{s.label}</strong> <span className="text-zinc-400">— {s.description}</span>
                  </td>
                  <td className="py-2 font-mono text-zinc-600">Z = {Math.floor(s.priority)}</td>
                  <td className="py-2 text-right">
                    <span className={`inline-block px-2 py-0.5 rounded font-mono font-bold ${ranks[i] === 1 ? 'bg-emerald-100 text-emerald-700' : ranks[i] === 4 ? 'bg-zinc-100 text-zinc-500' : 'bg-amber-50 text-amber-700'}`}>
                      {ranks[i]}
                    </span>
                  </td>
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

function Molecule3D({ title, vertices, subs, ranks, accent, allDistinct, mirror }: { title: string; vertices: { x: number; y: number; z: number }[]; subs: Substituent[]; ranks: number[]; accent: string; allDistinct: boolean; mirror?: boolean }) {
  const W = 360;
  const H = 360;
  const SCALE = 90;
  const cx = W / 2;
  const cy = H / 2;

  // Trier les sommets par z (du plus loin au plus proche) pour le rendu
  const items = vertices.map((v, i) => ({ v, sub: subs[i], rank: ranks[i], idx: i }));
  const sorted = [...items].sort((a, b) => a.v.z - b.v.z);

  return (
    <div className="flex flex-col">
      <div className="text-[10px] font-bold uppercase tracking-wider mb-2 text-center" style={{ color: accent }}>
        {title} {mirror && <span className="text-zinc-400 normal-case font-normal">(miroir)</span>}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full bg-zinc-50 rounded-md border border-zinc-200">
        {/* Plan miroir indication */}
        {mirror && (
          <g opacity="0.3">
            <line x1="0" x2={W} y1={cy} y2={cy} stroke="#a1a1aa" strokeWidth="0.5" strokeDasharray="3,3" />
          </g>
        )}

        {/* Liaisons : du C central à chaque sommet, dans l'ordre de profondeur */}
        {sorted.map((it) => {
          const x = cx + it.v.x * SCALE;
          const y = cy + it.v.y * SCALE;
          const isFront = it.v.z > 0.4;
          const isBack = it.v.z < -0.4;
          // Wedge (devant) : triangle plein. Dash (derrière) : ligne pointillée. Sinon ligne simple.
          if (isFront) {
            // Wedge triangulaire
            const dx = x - cx;
            const dy = y - cy;
            const len = Math.sqrt(dx * dx + dy * dy) || 1;
            const px = -dy / len;
            const py = dx / len;
            const w = 6;
            return (
              <polygon
                key={`bond-${it.idx}`}
                points={`${cx},${cy} ${x + px * w},${y + py * w} ${x - px * w},${y - py * w}`}
                fill="#27272a"
                opacity="0.85"
              />
            );
          }
          if (isBack) {
            return (
              <line
                key={`bond-${it.idx}`}
                x1={cx}
                y1={cy}
                x2={x}
                y2={y}
                stroke="#27272a"
                strokeWidth="2"
                strokeDasharray="3,3"
                opacity="0.5"
              />
            );
          }
          return (
            <line key={`bond-${it.idx}`} x1={cx} y1={cy} x2={x} y2={y} stroke="#27272a" strokeWidth="1.5" />
          );
        })}

        {/* Atome central C */}
        <circle cx={cx} cy={cy} r="14" fill="#0a0a0a" />
        <text x={cx} y={cy + 4} textAnchor="middle" fontSize="12" fill="white" fontFamily="monospace" fontWeight="bold">C</text>

        {/* Sommets : substituants */}
        {sorted.map((it) => {
          const x = cx + it.v.x * SCALE;
          const y = cy + it.v.y * SCALE;
          const r = 18 + it.v.z * 3; // léger effet de profondeur
          const showRank = allDistinct;
          return (
            <g key={`atom-${it.idx}`}>
              <circle cx={x} cy={y} r={r} fill={it.sub.color} stroke="#27272a" strokeWidth="1.5" />
              <text x={x} y={y + 4} textAnchor="middle" fontSize="10" fill="#0a0a0a" fontFamily="monospace" fontWeight="bold">{it.sub.label}</text>
              {showRank && (
                <g>
                  <circle cx={x + r * 0.7} cy={y - r * 0.7} r="9" fill={it.rank === 1 ? '#10b981' : it.rank === 4 ? '#a1a1aa' : '#f59e0b'} stroke="white" strokeWidth="1.5" />
                  <text x={x + r * 0.7} y={y - r * 0.7 + 3} textAnchor="middle" fontSize="9" fill="white" fontFamily="monospace" fontWeight="bold">{it.rank}</text>
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
