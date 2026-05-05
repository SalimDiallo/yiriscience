'use client';

import ExperimentSidebar from '@/components/ExperimentSidebar';
import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import FormulaBox from '@/components/pedagogy/FormulaBox';
import { BookOpen, Box, Lightbulb, Pause, Play, RotateCcw, Sparkles } from 'lucide-react';
import Link from 'next/link';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

type Lattice = 'sc' | 'bcc' | 'fcc' | 'hcp';

type LatticeInfo = {
  key: Lattice;
  name: string;
  atomsPerCell: string;
  coordination: number;
  packingFraction: number;
  examples: string[];
  description: string;
};

const LATTICES: Record<Lattice, LatticeInfo> = {
  sc: {
    key: 'sc',
    name: 'Cubique simple',
    atomsPerCell: '1 (8 × 1/8)',
    coordination: 6,
    packingFraction: 0.524,
    examples: ['Po α'],
    description: 'Atomes uniquement aux sommets. Très peu compact, rare dans la nature.',
  },
  bcc: {
    key: 'bcc',
    name: 'Cubique centré (CC)',
    atomsPerCell: '2 (8 × 1/8 + 1)',
    coordination: 8,
    packingFraction: 0.680,
    examples: ['Fe α', 'Cr', 'W', 'Na', 'K'],
    description: 'Sommets + 1 atome au centre. Métaux alcalins et fer α (T < 912 °C).',
  },
  fcc: {
    key: 'fcc',
    name: 'Cubique faces centrées (CFC)',
    atomsPerCell: '4 (8 × 1/8 + 6 × 1/2)',
    coordination: 12,
    packingFraction: 0.740,
    examples: ['Cu', 'Au', 'Ag', 'Al', 'Ni', 'Fe γ'],
    description: 'Sommets + centres des 6 faces. Empilement compact ABCABC.',
  },
  hcp: {
    key: 'hcp',
    name: 'Hexagonale compacte',
    atomsPerCell: '6',
    coordination: 12,
    packingFraction: 0.740,
    examples: ['Mg', 'Zn', 'Ti', 'Zr', 'Co'],
    description: 'Empilement compact ABAB. Même compacité que CFC mais structure hexagonale.',
  },
};

// Génère les positions atomiques (en unités de a, le paramètre de maille)
function atomPositions(lattice: Lattice): { p: [number, number, number]; type: 'corner' | 'face' | 'center' | 'inside' }[] {
  const atoms: { p: [number, number, number]; type: 'corner' | 'face' | 'center' | 'inside' }[] = [];
  // Sommets du cube : 0/1
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++) {
    atoms.push({ p: [i, j, k], type: 'corner' });
  }
  if (lattice === 'bcc') {
    atoms.push({ p: [0.5, 0.5, 0.5], type: 'center' });
  } else if (lattice === 'fcc') {
    atoms.push({ p: [0.5, 0.5, 0], type: 'face' });
    atoms.push({ p: [0.5, 0.5, 1], type: 'face' });
    atoms.push({ p: [0.5, 0, 0.5], type: 'face' });
    atoms.push({ p: [0.5, 1, 0.5], type: 'face' });
    atoms.push({ p: [0, 0.5, 0.5], type: 'face' });
    atoms.push({ p: [1, 0.5, 0.5], type: 'face' });
  } else if (lattice === 'hcp') {
    // On garde une représentation cubique pour la cohérence visuelle, en plaçant des atomes inside
    atoms.push({ p: [1 / 3, 1 / 3, 0.5], type: 'inside' });
    atoms.push({ p: [2 / 3, 2 / 3, 0.5], type: 'inside' });
  }
  return atoms;
}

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

export default function CrystallographyPage() {
  const [lattice, setLattice] = useState<Lattice>('fcc');
  const [rotY, setRotY] = useState(0.5);
  const [rotX, setRotX] = useState(-0.4);
  const [autoRotate, setAutoRotate] = useState(false);
  const [showSpheres, setShowSpheres] = useState(true);
  const [sphereScale, setSphereScale] = useState(0.5);
  const [showCell, setShowCell] = useState(true);

  // Auto-rotate
  const rafRef = useRef<number | null>(null);
  useEffect(() => {
    if (!autoRotate) return;
    let last = performance.now();
    const loop = (t: number) => {
      const dt = (t - last) / 1000;
      last = t;
      setRotY((y) => y + dt * 0.5);
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => { if (rafRef.current !== null) cancelAnimationFrame(rafRef.current); };
  }, [autoRotate]);

  const info = LATTICES[lattice];
  const atoms = useMemo(() => atomPositions(lattice), [lattice]);

  // Centrer + projeter
  const projected = useMemo(() => {
    return atoms.map((a) => {
      const centered: [number, number, number] = [a.p[0] - 0.5, a.p[1] - 0.5, a.p[2] - 0.5];
      const r = rotate(centered, rotX, rotY);
      return { x: r[0], y: -r[1], z: r[2], type: a.type };
    });
  }, [atoms, rotX, rotY]);

  // Edges du cube
  const cubeEdges = useMemo(() => {
    const edges: [number, number, number][][] = [];
    const corners: [number, number, number][] = [
      [-0.5, -0.5, -0.5], [0.5, -0.5, -0.5], [0.5, 0.5, -0.5], [-0.5, 0.5, -0.5],
      [-0.5, -0.5, 0.5], [0.5, -0.5, 0.5], [0.5, 0.5, 0.5], [-0.5, 0.5, 0.5],
    ];
    const idx: [number, number][] = [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7],
    ];
    idx.forEach(([a, b]) => edges.push([corners[a], corners[b]]));
    return edges.map(([a, b]) => {
      const ra = rotate(a, rotX, rotY);
      const rb = rotate(b, rotX, rotY);
      return { x1: ra[0], y1: -ra[1], z1: ra[2], x2: rb[0], y2: -rb[1], z2: rb[2] };
    });
  }, [rotX, rotY]);

  const reset = useCallback(() => { setRotY(0.5); setRotX(-0.4); }, []);

  return (
    <div className="flex h-full bg-[#fefefe] font-sans overflow-hidden select-none text-zinc-900">
      <ExperimentSidebar
        title="Cristallographie"
        storageKey="crystallography"
        defaultWidth={340}
        minWidth={280}
        maxWidth={520}
      >
        <ExperimentSidebar.Section>
          <div className="flex items-center space-x-2 text-[9px] uppercase tracking-[0.25em] opacity-60 mb-2" style={{ fontWeight: 700 }}>
            <Link href="/chemistry" className="hover:opacity-100 transition-opacity">Chimie</Link>
            <span>/</span>
            <Link href="/chemistry/materials" className="hover:opacity-100 transition-opacity">Matériaux</Link>
          </div>
          <div className="text-[9px] font-mono font-bold uppercase tracking-[0.25em] opacity-60 mb-1">
            Matériaux · MAT·01
          </div>
          <p className="text-[11px] opacity-70 leading-relaxed">
            Mailles cubiques et hexagonale compacte.
          </p>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Contrôles">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setAutoRotate((r) => !r)}
              className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-[var(--color-primary)] text-white hover:opacity-90 transition-opacity text-[11px] font-bold uppercase tracking-wider"
            >
              {autoRotate ? <Pause size={14} /> : <Play size={14} />}
              {autoRotate ? 'Stop' : 'Auto-rotation'}
            </button>
            <button onClick={reset} className="px-3 py-2 border border-[rgba(30,58,95,0.25)] hover:bg-[rgba(30,58,95,0.06)] transition-colors">
              <RotateCcw size={14} />
            </button>
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Type de maille">
          <div className="space-y-1.5">
            {(Object.keys(LATTICES) as Lattice[]).map((l) => (
              <button
                key={l}
                onClick={() => setLattice(l)}
                className={`w-full text-left px-3 py-2 border transition-colors ${lattice === l ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)]' : 'border-[rgba(30,58,95,0.25)] hover:bg-[rgba(30,58,95,0.06)]'}`}
              >
                <div className="flex justify-between items-center">
                  <span className="text-[11px]" style={{ fontWeight: 700 }}>{LATTICES[l].name}</span>
                  <span className="text-[9px] font-mono" style={{ fontWeight: 700 }}>{(LATTICES[l].packingFraction * 100).toFixed(1)}%</span>
                </div>
                <div className="text-[9px] opacity-70 mt-0.5">Coord. {LATTICES[l].coordination} · {LATTICES[l].atomsPerCell} at./maille</div>
              </button>
            ))}
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Vue 3D">
          <div className="space-y-3">
            <Slider label="Rotation Y" value={rotY} setValue={(v) => { setRotY(v); setAutoRotate(false); }} min={-Math.PI * 2} max={Math.PI * 2} step={0.05} fmt={(v) => `${((v * 180) / Math.PI % 360).toFixed(0)}°`} />
            <Slider label="Rotation X" value={rotX} setValue={(v) => { setRotX(v); setAutoRotate(false); }} min={-Math.PI / 2} max={Math.PI / 2} step={0.05} fmt={(v) => `${((v * 180) / Math.PI).toFixed(0)}°`} />
            <Slider label="Taille des sphères" value={sphereScale} setValue={setSphereScale} min={0.1} max={1} step={0.05} fmt={(v) => `${(v * 100).toFixed(0)}%`} />
            <label className="flex items-center justify-between text-[11px] cursor-pointer">
              <span>Sphères atomiques</span>
              <input type="checkbox" checked={showSpheres} onChange={(e) => setShowSpheres(e.target.checked)} className="accent-[var(--color-primary)]" />
            </label>
            <label className="flex items-center justify-between text-[11px] cursor-pointer">
              <span>Arêtes de la maille</span>
              <input type="checkbox" checked={showCell} onChange={(e) => setShowCell(e.target.checked)} className="accent-[var(--color-primary)]" />
            </label>
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Caractéristiques">
          <div className="space-y-2">
            <Stat label="Maille" value={info.name} highlight />
            <Stat label="Atomes par maille" value={info.atomsPerCell} />
            <Stat label="Coordinence" value={`${info.coordination}`} />
            <Stat label="Compacité" value={`${(info.packingFraction * 100).toFixed(2)} %`} highlight />
            <div className="h-px bg-[rgba(30,58,95,0.18)] my-1" />
            <div className="text-[10px] opacity-70">Exemples</div>
            <div className="text-[11px] font-mono">{info.examples.join(' · ')}</div>
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Formules">
          <div className="space-y-3">
            <FormulaBox title="Compacité (CFC)" variant="highlight">
              τ = (4 · 4πr³/3) / a³
              <div className="mt-2 text-[10px] text-amber-900 font-normal">
                Avec a = 2r√2 (atomes tangents le long de la diagonale d&apos;une face) → <strong>τ = π√2/6 ≈ 74,05 %</strong>.
              </div>
            </FormulaBox>

            <FormulaBox title="Compacité (CC)" variant="subtle">
              τ = (2 · 4πr³/3) / a³
              <div className="mt-2 text-[10px] text-zinc-600 font-normal">
                Avec a = 4r/√3 (diagonale du cube) → <strong>τ = π√3/8 ≈ 68,02 %</strong>.
              </div>
            </FormulaBox>
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Théorie" noDivider>
          <div className="space-y-3">
            <CollapsibleSection title="Maille élémentaire" icon={BookOpen}>
              <p className="mb-2">
                La <strong>maille élémentaire</strong> est le plus petit motif qui, par translation périodique, reproduit l&apos;ensemble du cristal.
              </p>
              <p className="mb-2">
                Un atome aux sommets du cube compte pour <strong>1/8</strong> (partagé entre 8 mailles), un atome sur une face pour <strong>1/2</strong>, un atome au centre pour <strong>1</strong>.
              </p>
            </CollapsibleSection>

            <CollapsibleSection title="Empilement compact" icon={Lightbulb}>
              <p className="mb-2">
                CFC et HCP correspondent au <strong>même empilement compact</strong> de sphères dures (74 %) — la différence est l&apos;ordre des couches :
              </p>
              <ul className="list-disc list-inside space-y-1 text-[11px]">
                <li><strong>CFC</strong> : ABCABCABC...</li>
                <li><strong>HCP</strong> : ABABAB...</li>
              </ul>
              <p className="text-[11px] opacity-60 italic mt-2">
                Théorème de Kepler (démontré en 2014) : 74,05 % est la compacité maximale possible.
              </p>
            </CollapsibleSection>

            <CollapsibleSection title="Sites interstitiels" icon={Sparkles}>
              <p className="mb-2">
                Les espaces vides entre les atomes peuvent accueillir des atomes plus petits (impuretés, dopants). Deux types principaux :
              </p>
              <ul className="list-disc list-inside space-y-1 text-[11px]">
                <li><strong>Octaédriques</strong> : 6 voisins, plus volumineux. Dans CFC : centre du cube + milieux des arêtes.</li>
                <li><strong>Tétraédriques</strong> : 4 voisins, plus petits.</li>
              </ul>
              <p className="text-[11px] opacity-60 italic mt-2">
                Le carbone dans le fer occupe les sites octaédriques → acier (solution solide d&apos;insertion).
              </p>
            </CollapsibleSection>
          </div>
        </ExperimentSidebar.Section>
      </ExperimentSidebar>

      <main className="flex-1 flex flex-col overflow-auto bg-zinc-50 p-6 gap-4">
        <div className="bg-white rounded-lg border border-zinc-200 p-6">
          <div className="text-[9px] font-bold uppercase tracking-[0.25em] text-zinc-400 mb-3 flex items-center gap-2">
            <Box size={12} /> Maille — {info.name}
          </div>
          <CrystalView projected={projected} edges={cubeEdges} showSpheres={showSpheres} showCell={showCell} sphereScale={sphereScale} />
        </div>

        <div className="bg-white rounded-lg border border-zinc-200 p-4">
          <div className="text-[9px] font-bold uppercase tracking-[0.25em] text-zinc-400 mb-3">
            Comparaison des mailles
          </div>
          <table className="w-full text-[11px]">
            <thead>
              <tr className="border-b border-zinc-200">
                <th className="text-left py-2 font-medium text-zinc-500">Maille</th>
                <th className="text-left py-2 font-medium text-zinc-500">Atomes/maille</th>
                <th className="text-left py-2 font-medium text-zinc-500">Coordinence</th>
                <th className="text-left py-2 font-medium text-zinc-500">Compacité</th>
                <th className="text-left py-2 font-medium text-zinc-500">Exemples</th>
              </tr>
            </thead>
            <tbody>
              {(Object.keys(LATTICES) as Lattice[]).map((l) => {
                const i = LATTICES[l];
                return (
                  <tr
                    key={l}
                    onClick={() => setLattice(l)}
                    className={`border-b border-zinc-100 cursor-pointer hover:bg-zinc-50 ${l === lattice ? 'bg-emerald-50/40' : ''}`}
                  >
                    <td className="py-2 font-bold text-zinc-900">{i.name}</td>
                    <td className="py-2 font-mono text-zinc-600">{i.atomsPerCell}</td>
                    <td className="py-2 font-mono text-zinc-600">{i.coordination}</td>
                    <td className="py-2 font-mono font-bold" style={{ color: i.packingFraction > 0.7 ? '#10b981' : i.packingFraction > 0.6 ? '#f59e0b' : '#dc2626' }}>{(i.packingFraction * 100).toFixed(2)} %</td>
                    <td className="py-2 font-mono text-zinc-500 text-[10px]">{i.examples.join(', ')}</td>
                  </tr>
                );
              })}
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

function CrystalView({ projected, edges, showSpheres, showCell, sphereScale }: { projected: { x: number; y: number; z: number; type: string }[]; edges: { x1: number; y1: number; z1: number; x2: number; y2: number; z2: number }[]; showSpheres: boolean; showCell: boolean; sphereScale: number }) {
  const W = 480;
  const H = 380;
  const SCALE = 220;
  const cx = W / 2;
  const cy = H / 2;

  const ATOM_COLORS: Record<string, string> = {
    corner: '#0369a1',
    face: '#10b981',
    center: '#dc2626',
    inside: '#a855f7',
  };

  // Trier atomes par profondeur
  const indexed = projected.map((p, i) => ({ ...p, i }));
  const sorted = [...indexed].sort((a, b) => a.z - b.z);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full bg-zinc-50 rounded-md border border-zinc-200">
      {/* Edges */}
      {showCell && edges.map((e, i) => {
        const x1 = cx + e.x1 * SCALE;
        const y1 = cy + e.y1 * SCALE;
        const x2 = cx + e.x2 * SCALE;
        const y2 = cy + e.y2 * SCALE;
        const avgZ = (e.z1 + e.z2) / 2;
        const opacity = 0.3 + Math.max(0, Math.min(0.5, avgZ * 0.5 + 0.4));
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#27272a" strokeWidth="1" opacity={opacity} />;
      })}

      {/* Atomes */}
      {showSpheres && sorted.map((p) => {
        const x = cx + p.x * SCALE;
        const y = cy + p.y * SCALE;
        const r = (16 + p.z * 4) * sphereScale;
        const color = ATOM_COLORS[p.type] ?? '#0369a1';
        return (
          <g key={`a-${p.i}`}>
            <circle cx={x} cy={y} r={r} fill={color} stroke="#0a0a0a" strokeWidth="0.6" opacity="0.85" />
            <circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.3} fill="white" opacity="0.4" />
          </g>
        );
      })}

      {/* Légende */}
      <g transform={`translate(20, ${H - 40})`}>
        <rect x="-6" y="-12" width="320" height="32" fill="white" stroke="#e4e4e7" rx="3" />
        <circle cx="6" cy="0" r="5" fill="#0369a1" />
        <text x="16" y="3" fontSize="9" fill="#52525b" fontFamily="monospace">Sommet (1/8)</text>
        <circle cx="100" cy="0" r="5" fill="#10b981" />
        <text x="110" y="3" fontSize="9" fill="#52525b" fontFamily="monospace">Face (1/2)</text>
        <circle cx="180" cy="0" r="5" fill="#dc2626" />
        <text x="190" y="3" fontSize="9" fill="#52525b" fontFamily="monospace">Centre (1)</text>
        <circle cx="260" cy="0" r="5" fill="#a855f7" />
        <text x="270" y="3" fontSize="9" fill="#52525b" fontFamily="monospace">Intérieur</text>
      </g>
    </svg>
  );
}
