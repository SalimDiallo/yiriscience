'use client';

import ExperimentSidebar from '@/components/ExperimentSidebar';
import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import FormulaBox from '@/components/pedagogy/FormulaBox';
import { BookOpen, Lightbulb, RotateCcw, Sparkles } from 'lucide-react';
import Link from 'next/link';
import React, { useCallback, useMemo, useState } from 'react';

type Geometry = {
  key: string;
  axe: string; // ex AX2, AX3E, AX2E2
  name: string;
  bondAngle: string;
  hybridization: string;
  examples: string[];
  // Vecteurs unitaires des positions des doublets (liants + non-liants)
  // ordre : d'abord les liants (X), puis les non-liants (E)
  positions: [number, number, number][];
  numLone: number;
  description: string;
};

const GEOMETRIES: Geometry[] = [
  {
    key: 'AX2',
    axe: 'AX₂',
    name: 'Linéaire',
    bondAngle: '180°',
    hybridization: 'sp',
    examples: ['CO₂', 'BeCl₂', 'HCN'],
    positions: [[1, 0, 0], [-1, 0, 0]],
    numLone: 0,
    description: 'Deux liaisons opposées. Pas de doublet libre sur l\'atome central.',
  },
  {
    key: 'AX3',
    axe: 'AX₃',
    name: 'Trigonale plane',
    bondAngle: '120°',
    hybridization: 'sp²',
    examples: ['BF₃', 'SO₃', 'NO₃⁻'],
    positions: trigonal(0),
    numLone: 0,
    description: 'Trois liaisons coplanaires à 120°.',
  },
  {
    key: 'AX2E',
    axe: 'AX₂E',
    name: 'Coudée (sp²)',
    bondAngle: '~117°',
    hybridization: 'sp²',
    examples: ['SO₂', 'O₃', 'NO₂⁻'],
    positions: [trigonal(0)[0], trigonal(0)[1], trigonal(0)[2]],
    numLone: 1,
    description: 'Disposition trigonale avec 1 doublet libre. La paire libre repousse plus, l\'angle se ferme légèrement.',
  },
  {
    key: 'AX4',
    axe: 'AX₄',
    name: 'Tétraédrique',
    bondAngle: '109,5°',
    hybridization: 'sp³',
    examples: ['CH₄', 'NH₄⁺', 'SO₄²⁻'],
    positions: tetra(),
    numLone: 0,
    description: 'Quatre liaisons aux sommets d\'un tétraèdre régulier.',
  },
  {
    key: 'AX3E',
    axe: 'AX₃E',
    name: 'Pyramidale trigonale',
    bondAngle: '~107°',
    hybridization: 'sp³',
    examples: ['NH₃', 'PCl₃', 'H₃O⁺'],
    positions: tetra(),
    numLone: 1,
    description: 'Tétraèdre avec 1 doublet libre. Forme de pyramide à base triangulaire.',
  },
  {
    key: 'AX2E2',
    axe: 'AX₂E₂',
    name: 'Coudée (sp³)',
    bondAngle: '~104,5°',
    hybridization: 'sp³',
    examples: ['H₂O', 'H₂S', 'OF₂'],
    positions: tetra(),
    numLone: 2,
    description: 'Tétraèdre avec 2 doublets libres. Angle plus fermé qu\'en sp² (~104,5° pour l\'eau).',
  },
  {
    key: 'AX5',
    axe: 'AX₅',
    name: 'Bipyramide trigonale',
    bondAngle: '90° / 120°',
    hybridization: 'sp³d',
    examples: ['PCl₅', 'PF₅'],
    positions: bipyramid(),
    numLone: 0,
    description: 'Trois liaisons équatoriales à 120° + deux liaisons axiales à 90° du plan.',
  },
  {
    key: 'AX4E',
    axe: 'AX₄E',
    name: 'Bascule (seesaw)',
    bondAngle: '~90°/120°',
    hybridization: 'sp³d',
    examples: ['SF₄', 'TeCl₄'],
    positions: bipyramid(),
    numLone: 1,
    description: 'Bipyramide avec doublet libre en équatorial (place plus volumineux).',
  },
  {
    key: 'AX3E2',
    axe: 'AX₃E₂',
    name: 'Forme T',
    bondAngle: '~90°',
    hybridization: 'sp³d',
    examples: ['ClF₃', 'BrF₃'],
    positions: bipyramid(),
    numLone: 2,
    description: 'Trois liaisons en T. Les 2 doublets occupent les positions équatoriales.',
  },
  {
    key: 'AX2E3',
    axe: 'AX₂E₃',
    name: 'Linéaire (sp³d)',
    bondAngle: '180°',
    hybridization: 'sp³d',
    examples: ['XeF₂', 'I₃⁻'],
    positions: bipyramid(),
    numLone: 3,
    description: 'Deux liaisons axiales linéaires, 3 doublets équatoriaux.',
  },
  {
    key: 'AX6',
    axe: 'AX₆',
    name: 'Octaédrique',
    bondAngle: '90°',
    hybridization: 'sp³d²',
    examples: ['SF₆', '[Co(NH₃)₆]³⁺'],
    positions: octa(),
    numLone: 0,
    description: 'Six liaisons aux sommets d\'un octaèdre régulier.',
  },
  {
    key: 'AX5E',
    axe: 'AX₅E',
    name: 'Pyramide à base carrée',
    bondAngle: '~90°',
    hybridization: 'sp³d²',
    examples: ['BrF₅', 'XeOF₄'],
    positions: octa(),
    numLone: 1,
    description: 'Octaèdre avec 1 sommet remplacé par un doublet libre.',
  },
  {
    key: 'AX4E2',
    axe: 'AX₄E₂',
    name: 'Plan carré',
    bondAngle: '90°',
    hybridization: 'sp³d²',
    examples: ['XeF₄', '[PtCl₄]²⁻'],
    positions: octa(),
    numLone: 2,
    description: 'Octaèdre avec 2 doublets libres en positions opposées (axiales).',
  },
];

// Génération des géométries de référence
function trigonal(_offset: number): [number, number, number][] {
  return [
    [Math.cos(Math.PI / 2), Math.sin(Math.PI / 2), 0],
    [Math.cos(Math.PI / 2 + (2 * Math.PI) / 3), Math.sin(Math.PI / 2 + (2 * Math.PI) / 3), 0],
    [Math.cos(Math.PI / 2 + (4 * Math.PI) / 3), Math.sin(Math.PI / 2 + (4 * Math.PI) / 3), 0],
  ];
}

function tetra(): [number, number, number][] {
  // Sommets normalisés du tétraèdre
  const v: [number, number, number][] = [
    [1, 1, 1],
    [1, -1, -1],
    [-1, 1, -1],
    [-1, -1, 1],
  ];
  const n = Math.sqrt(3);
  return v.map((p) => [p[0] / n, p[1] / n, p[2] / n] as [number, number, number]);
}

function bipyramid(): [number, number, number][] {
  // Équatoriaux à 120° dans le plan XY, axiaux ±Z
  return [
    [1, 0, 0],
    [Math.cos((2 * Math.PI) / 3), Math.sin((2 * Math.PI) / 3), 0],
    [Math.cos((4 * Math.PI) / 3), Math.sin((4 * Math.PI) / 3), 0],
    [0, 0, 1],
    [0, 0, -1],
  ];
}

function octa(): [number, number, number][] {
  return [
    [1, 0, 0], [-1, 0, 0],
    [0, 1, 0], [0, -1, 0],
    [0, 0, 1], [0, 0, -1],
  ];
}

// Rotation 3D
function rotate(p: [number, number, number], rx: number, ry: number): [number, number, number] {
  const [x, y, z] = p;
  const cy = Math.cos(ry), sy = Math.sin(ry);
  const x1 = x * cy + z * sy;
  const z1 = -x * sy + z * cy;
  const cx = Math.cos(rx), sx = Math.sin(rx);
  const y2 = y * cx - z1 * sx;
  const z2 = y * sx + z1 * cx;
  return [x1, y2, z2];
}

export default function VSEPRPage() {
  const [geometryKey, setGeometryKey] = useState<string>('AX4');
  const [rotY, setRotY] = useState(0.5);
  const [rotX, setRotX] = useState(-0.3);
  const [showLonePairs, setShowLonePairs] = useState(true);

  const geom = useMemo(() => GEOMETRIES.find((g) => g.key === geometryKey)!, [geometryKey]);

  const positions = useMemo(() => geom.positions.map((p) => {
    const r = rotate(p, rotX, rotY);
    return { x: r[0], y: -r[1], z: r[2] };
  }), [geom, rotX, rotY]);

  const numBonds = geom.positions.length - geom.numLone;

  const reset = useCallback(() => { setRotY(0.5); setRotX(-0.3); }, []);

  return (
    <div className="flex h-full bg-[#fefefe] font-sans overflow-hidden select-none text-zinc-900">
      <ExperimentSidebar
        title="Géométrie VSEPR"
        storageKey="vsepr"
        defaultWidth={340}
        minWidth={280}
        maxWidth={520}
      >
        <ExperimentSidebar.Section>
          <div className="flex items-center space-x-2 text-[9px] uppercase tracking-[0.25em] opacity-60 mb-2" style={{ fontWeight: 700 }}>
            <Link href="/chemistry" className="hover:opacity-100 transition-opacity">Chimie</Link>
            <span>/</span>
            <Link href="/chemistry/inorganic" className="hover:opacity-100 transition-opacity">Inorganique</Link>
          </div>
          <div className="text-[9px] font-mono font-bold uppercase tracking-[0.25em] opacity-60 mb-1">
            Inorganique · INO·02
          </div>
          <p className="text-[11px] opacity-70 leading-relaxed">
            Théorie de la répulsion des paires électroniques.
          </p>
          <div className="mt-3 p-3 rounded-lg border border-emerald-100 bg-emerald-50/60">
            <div className="flex items-start gap-2">
              <span className="text-base leading-none mt-0.5">🧪</span>
              <p className="text-[11px] leading-relaxed text-emerald-900">
                <strong>{geom.axe}</strong> — {geom.name}, {geom.bondAngle}, hybridation {geom.hybridization}.
              </p>
            </div>
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Type AXₙEₘ">
          <div className="space-y-1">
            {GEOMETRIES.map((g) => (
              <button
                key={g.key}
                onClick={() => setGeometryKey(g.key)}
                className={`w-full text-left px-3 py-2 border transition-colors ${geometryKey === g.key ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)]' : 'border-[rgba(30,58,95,0.25)] hover:bg-[rgba(30,58,95,0.06)]'}`}
              >
                <div className="flex justify-between items-center">
                  <span className="text-[11px] font-mono" style={{ fontWeight: 700 }}>{g.axe}</span>
                  <span className="text-[9px] font-mono opacity-70">{g.bondAngle}</span>
                </div>
                <div className="text-[10px] mt-0.5">{g.name}</div>
                <div className="text-[9px] opacity-70 mt-0.5 font-mono">Ex : {g.examples[0]}</div>
              </button>
            ))}
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Vue 3D">
          <div className="space-y-3">
            <Slider label="Rotation Y" value={rotY} setValue={setRotY} min={-Math.PI} max={Math.PI} step={0.05} fmt={(v) => `${((v * 180) / Math.PI).toFixed(0)}°`} />
            <Slider label="Rotation X" value={rotX} setValue={setRotX} min={-Math.PI / 2} max={Math.PI / 2} step={0.05} fmt={(v) => `${((v * 180) / Math.PI).toFixed(0)}°`} />
            <label className="flex items-center justify-between text-[11px] cursor-pointer">
              <span>Afficher les doublets libres</span>
              <input type="checkbox" checked={showLonePairs} onChange={(e) => setShowLonePairs(e.target.checked)} className="accent-[var(--color-primary)]" />
            </label>
            <button onClick={reset} className="w-full flex items-center justify-center gap-2 px-3 py-2 border border-[rgba(30,58,95,0.25)] hover:bg-[rgba(30,58,95,0.06)] transition-colors text-[11px] font-bold uppercase tracking-wider">
              <RotateCcw size={14} /> Réinitialiser rotation
            </button>
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Caractéristiques">
          <div className="space-y-2">
            <Stat label="Forme" value={geom.name} highlight />
            <Stat label="Liaisons (n)" value={`${numBonds}`} />
            <Stat label="Doublets libres (m)" value={`${geom.numLone}`} />
            <Stat label="Hybridation" value={geom.hybridization} />
            <Stat label="Angle X-A-X" value={geom.bondAngle} />
            <div className="h-px bg-[rgba(30,58,95,0.18)] my-1" />
            <div className="text-[10px] opacity-70">Exemples</div>
            <div className="text-[11px] font-mono">{geom.examples.join(' · ')}</div>
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Formules">
          <div className="space-y-3">
            <FormulaBox title="Théorie VSEPR" variant="highlight">
              n + m = paires électroniques
              <div className="mt-2 text-[10px] text-amber-900 font-normal">
                n liaisons + m doublets libres → géométrie de base. La forme observée ne compte que les n liaisons.
              </div>
            </FormulaBox>

            <FormulaBox title="Force de répulsion" variant="subtle">
              E−E &gt; E−X &gt; X−X
              <div className="mt-2 text-[10px] text-zinc-600 font-normal">
                Les doublets libres prennent plus de place → ferment les angles X-A-X (ex : H₂O 104,5° &lt; CH₄ 109,5°).
              </div>
            </FormulaBox>
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Théorie" noDivider>
          <div className="space-y-3">
            <CollapsibleSection title="Principe VSEPR" icon={BookOpen}>
              <p className="mb-2">
                <strong>VSEPR</strong> (Valence Shell Electron Pair Repulsion) : les paires électroniques de la couche de valence se repoussent et adoptent la disposition qui <em>maximise leur séparation</em>.
              </p>
              <p className="mb-2">
                On compte le nombre total de paires (liaisons + doublets) sur l&apos;atome central. Une liaison double ou triple compte pour <strong>une seule paire</strong>.
              </p>
              <p className="text-[11px] opacity-60 italic">
                La forme moléculaire observée est définie uniquement par les positions des atomes liés.
              </p>
            </CollapsibleSection>

            <CollapsibleSection title="Hybridation et géométries" icon={Lightbulb}>
              <ul className="list-disc list-inside space-y-1 text-[11px]">
                <li><strong>sp</strong> : 2 paires → linéaire (180°)</li>
                <li><strong>sp²</strong> : 3 paires → trigonale plane (120°)</li>
                <li><strong>sp³</strong> : 4 paires → tétraèdre (109,5°)</li>
                <li><strong>sp³d</strong> : 5 paires → bipyramide trigonale</li>
                <li><strong>sp³d²</strong> : 6 paires → octaèdre (90°)</li>
              </ul>
            </CollapsibleSection>

            <CollapsibleSection title="Effet des doublets libres" icon={Sparkles}>
              <p className="mb-2">
                Les doublets libres occupent un volume <strong>plus grand</strong> qu&apos;une liaison (pas de second noyau qui les attire). Ils <em>ferment</em> les angles entre les liaisons.
              </p>
              <div className="font-mono text-[11px] bg-zinc-50 p-2 rounded border border-zinc-200 my-2 text-center">
                CH₄ (109,5°) → NH₃ (107°) → H₂O (104,5°)
              </div>
              <p className="text-[11px] opacity-60">
                Plus il y a de doublets libres, plus les angles se ferment.
              </p>
            </CollapsibleSection>
          </div>
        </ExperimentSidebar.Section>
      </ExperimentSidebar>

      <main className="flex-1 flex flex-col overflow-auto bg-zinc-50 p-6 gap-4">
        <div className="bg-white rounded-lg border border-zinc-200 p-6">
          <div className="text-[9px] font-bold uppercase tracking-[0.25em] text-zinc-400 mb-3">
            Modèle 3D — {geom.axe} ({geom.name})
          </div>
          <Molecule3D positions={positions} numBonds={numBonds} numLone={geom.numLone} showLonePairs={showLonePairs} />
        </div>

        {/* Tableau récapitulatif */}
        <div className="bg-white rounded-lg border border-zinc-200 p-4">
          <div className="text-[9px] font-bold uppercase tracking-[0.25em] text-zinc-400 mb-3">
            Récapitulatif des géométries VSEPR
          </div>
          <table className="w-full text-[11px]">
            <thead>
              <tr className="border-b border-zinc-200">
                <th className="text-left py-2 font-medium text-zinc-500">Type</th>
                <th className="text-left py-2 font-medium text-zinc-500">Forme</th>
                <th className="text-left py-2 font-medium text-zinc-500">Angle</th>
                <th className="text-left py-2 font-medium text-zinc-500">Hybridation</th>
                <th className="text-left py-2 font-medium text-zinc-500">Exemples</th>
              </tr>
            </thead>
            <tbody>
              {GEOMETRIES.map((g) => (
                <tr
                  key={g.key}
                  onClick={() => setGeometryKey(g.key)}
                  className={`border-b border-zinc-100 cursor-pointer hover:bg-zinc-50 ${g.key === geometryKey ? 'bg-emerald-50/40' : ''}`}
                >
                  <td className="py-2 font-mono font-bold text-zinc-900">{g.axe}</td>
                  <td className="py-2 text-zinc-700">{g.name}</td>
                  <td className="py-2 font-mono text-zinc-600">{g.bondAngle}</td>
                  <td className="py-2 font-mono text-zinc-600">{g.hybridization}</td>
                  <td className="py-2 font-mono text-zinc-500 text-[10px]">{g.examples.join(', ')}</td>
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

function Molecule3D({ positions, numBonds, numLone, showLonePairs }: { positions: { x: number; y: number; z: number }[]; numBonds: number; numLone: number; showLonePairs: boolean }) {
  const W = 480;
  const H = 380;
  const SCALE = 110;
  const cx = W / 2;
  const cy = H / 2;

  // Trier par profondeur pour rendu correct
  const items = positions.map((p, i) => ({
    p,
    isLone: i >= numBonds,
    idx: i,
  }));
  const sorted = [...items].sort((a, b) => a.p.z - b.p.z);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full bg-zinc-50 rounded-md border border-zinc-200">
      {/* Liaisons / nuages */}
      {sorted.map((it) => {
        if (it.isLone && !showLonePairs) return null;
        const x = cx + it.p.x * SCALE;
        const y = cy + it.p.y * SCALE;
        const isFront = it.p.z > 0.4;
        const isBack = it.p.z < -0.4;

        if (it.isLone) {
          // Doublet libre = ligne pointillée + nuage diffus
          return (
            <g key={`bond-${it.idx}`}>
              <line x1={cx} y1={cy} x2={x} y2={y} stroke="#a78bfa" strokeWidth="2" strokeDasharray="2,3" opacity={isBack ? 0.4 : 1} />
              <circle cx={x} cy={y} r={20 + it.p.z * 4} fill="#c4b5fd" opacity="0.5" />
              <circle cx={x - 4} cy={y - 4} r="3" fill="#7c3aed" />
              <circle cx={x + 4} cy={y + 4} r="3" fill="#7c3aed" />
              <text x={x} y={y + 36} textAnchor="middle" fontSize="9" fill="#7c3aed" fontFamily="monospace" fontStyle="italic">E</text>
            </g>
          );
        }

        if (isFront) {
          const dx = x - cx, dy = y - cy;
          const len = Math.sqrt(dx * dx + dy * dy) || 1;
          const px = -dy / len, py = dx / len;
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
            <line key={`bond-${it.idx}`} x1={cx} y1={cy} x2={x} y2={y} stroke="#27272a" strokeWidth="2" strokeDasharray="3,3" opacity="0.5" />
          );
        }
        return <line key={`bond-${it.idx}`} x1={cx} y1={cy} x2={x} y2={y} stroke="#27272a" strokeWidth="2" />;
      })}

      {/* Atome central A */}
      <circle cx={cx} cy={cy} r="20" fill="#0a0a0a" />
      <text x={cx} y={cy + 5} textAnchor="middle" fontSize="14" fill="white" fontFamily="monospace" fontWeight="bold">A</text>

      {/* Atomes X */}
      {sorted.filter((it) => !it.isLone).map((it) => {
        const x = cx + it.p.x * SCALE;
        const y = cy + it.p.y * SCALE;
        const r = 18 + it.p.z * 3;
        return (
          <g key={`atom-${it.idx}`}>
            <circle cx={x} cy={y} r={r} fill="#fef3c7" stroke="#27272a" strokeWidth="1.5" />
            <text x={x} y={y + 4} textAnchor="middle" fontSize="11" fill="#0a0a0a" fontFamily="monospace" fontWeight="bold">X</text>
          </g>
        );
      })}

      {/* Légende */}
      <g transform={`translate(20, ${H - 50})`}>
        <rect x="-6" y="-10" width="280" height="40" fill="white" stroke="#e4e4e7" rx="3" />
        <circle cx="6" cy="0" r="6" fill="#0a0a0a" />
        <text x="18" y="3" fontSize="9" fill="#52525b" fontFamily="monospace">A : atome central</text>
        <circle cx="6" cy="18" r="6" fill="#fef3c7" stroke="#27272a" strokeWidth="1" />
        <text x="18" y="21" fontSize="9" fill="#52525b" fontFamily="monospace">X : substituant lié</text>
        {numLone > 0 && showLonePairs && (
          <>
            <circle cx="160" cy="0" r="6" fill="#c4b5fd" />
            <text x="172" y="3" fontSize="9" fill="#7c3aed" fontFamily="monospace">E : doublet libre</text>
          </>
        )}
      </g>
    </svg>
  );
}
