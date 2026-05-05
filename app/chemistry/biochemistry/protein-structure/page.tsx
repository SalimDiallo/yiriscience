'use client';

import ExperimentSidebar from '@/components/ExperimentSidebar';
import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import FormulaBox from '@/components/pedagogy/FormulaBox';
import { BookOpen, Lightbulb, Pause, Play, RotateCcw, Sparkles } from 'lucide-react';
import Link from 'next/link';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

type Structure = 'helix' | 'sheet' | 'coil';

type Preset = {
  key: string;
  title: string;
  description: string;
  structure: Structure;
  N: number;
  sequence: string;
};

const PRESETS: Preset[] = [
  { key: 'alpha', title: 'Hélice α', description: 'Structure secondaire fréquente. Pas de 5,4 Å, 3,6 résidus par tour.', structure: 'helix', N: 30, sequence: 'AEEAARLLEEAARLLEEAARLLE' },
  { key: 'beta', title: 'Feuillet β', description: 'Brins étendus reliés par liaisons H. Distance Cα-Cα 7 Å.', structure: 'sheet', N: 24, sequence: 'VTVTVTVTVTVTVTVTVTVTVTVT' },
  { key: 'random', title: 'Pelote (random coil)', description: 'Boucles flexibles, pas de structure régulière.', structure: 'coil', N: 25, sequence: 'GPSGPGGPSGPGGPSGPGGPSGP' },
];

// Acides aminés simples : couleur selon polarité/charge
const AA_COLORS: Record<string, string> = {
  // Apolaire (hydrophobe)
  A: '#fbbf24', V: '#fbbf24', L: '#fbbf24', I: '#fbbf24', P: '#fbbf24', M: '#fbbf24', F: '#fbbf24', W: '#fbbf24', G: '#fbbf24',
  // Polaire neutre
  S: '#a3e635', T: '#a3e635', C: '#a3e635', Y: '#a3e635', N: '#a3e635', Q: '#a3e635',
  // Chargé négatif
  D: '#dc2626', E: '#dc2626',
  // Chargé positif
  K: '#0369a1', R: '#0369a1', H: '#0369a1',
};

const AA_NAMES: Record<string, string> = {
  A: 'Ala', V: 'Val', L: 'Leu', I: 'Ile', P: 'Pro', M: 'Met', F: 'Phe', W: 'Trp', G: 'Gly',
  S: 'Ser', T: 'Thr', C: 'Cys', Y: 'Tyr', N: 'Asn', Q: 'Gln',
  D: 'Asp', E: 'Glu',
  K: 'Lys', R: 'Arg', H: 'His',
};

// Hélice α : pas axial = 1,5 Å par résidu, rayon ~2,3 Å, 3,6 résidus par tour
function helixCoords(i: number): [number, number, number] {
  const phi = (i * 2 * Math.PI) / 3.6;
  const z = i * 1.5; // axial
  const r = 2.3;
  return [r * Math.cos(phi), z, r * Math.sin(phi)];
}

// Feuillet β : zigzag dans le plan XZ
function sheetCoords(i: number): [number, number, number] {
  const x = i * 3.5;
  const z = (i % 2 === 0 ? 0 : 1.5);
  const y = 0;
  return [x, y, z];
}

// Pelote : marche aléatoire douce
function coilCoords(i: number, seed: number): [number, number, number] {
  const r1 = Math.sin(i * 12.9898 + seed) * 10000 % 1;
  const r2 = Math.sin(i * 78.233 + seed) * 10000 % 1;
  const r3 = Math.sin(i * 39.346 + seed) * 10000 % 1;
  // Marche cumulative
  let x = 0, y = 0, z = 0;
  for (let k = 0; k <= i; k++) {
    const a = Math.sin(k * 12.9898 + seed) * 6.28;
    const b = Math.sin(k * 78.233 + seed) * 6.28;
    x += Math.cos(a) * 3;
    y += Math.sin(b) * 3;
    z += Math.cos(a + b) * 3;
  }
  return [x, y, z]; // eslint-disable-line @typescript-eslint/no-unused-vars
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

export default function ProteinStructurePage() {
  const [structure, setStructure] = useState<Structure>('helix');
  const [N, setN] = useState(30);
  const [sequence, setSequence] = useState('AEEAARLLEEAARLLEEAARLLE');
  const [rotY, setRotY] = useState(0.3);
  const [rotX, setRotX] = useState(-0.1);
  const [autoRotate, setAutoRotate] = useState(true);
  const [showHBonds, setShowHBonds] = useState(true);
  const [showSidechains, setShowSidechains] = useState(false);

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

  // Calculer les positions des résidus
  const residues = useMemo(() => {
    const pts: { p: [number, number, number]; aa: string }[] = [];
    for (let i = 0; i < N; i++) {
      let p: [number, number, number];
      if (structure === 'helix') p = helixCoords(i);
      else if (structure === 'sheet') p = sheetCoords(i);
      else p = coilCoords(i, 42);
      const aa = sequence[i % sequence.length] ?? 'A';
      pts.push({ p, aa: aa.toUpperCase() });
    }
    return pts;
  }, [structure, N, sequence]);

  // Centrer + projeter
  const projected = useMemo(() => {
    if (residues.length === 0) return [];
    const center: [number, number, number] = [0, 0, 0];
    residues.forEach((r) => { center[0] += r.p[0]; center[1] += r.p[1]; center[2] += r.p[2]; });
    center[0] /= residues.length; center[1] /= residues.length; center[2] /= residues.length;
    return residues.map((r) => {
      const centered: [number, number, number] = [r.p[0] - center[0], r.p[1] - center[1], r.p[2] - center[2]];
      const rotated = rotate(centered, rotX, rotY);
      return { x: rotated[0], y: -rotated[1], z: rotated[2], aa: r.aa };
    });
  }, [residues, rotX, rotY]);

  // Liaisons H pour hélice α : i → i+4
  // Pour feuillet β : i → i+4 (parallèle simulé)
  const hBonds = useMemo(() => {
    if (!showHBonds || structure === 'coil') return [];
    const bonds: [number, number][] = [];
    if (structure === 'helix') {
      for (let i = 0; i < projected.length - 4; i++) bonds.push([i, i + 4]);
    } else if (structure === 'sheet') {
      // Simuler des liaisons H entre résidus pairs/impairs adjacents
      for (let i = 1; i < projected.length - 2; i += 2) bonds.push([i, i + 1]);
    }
    return bonds;
  }, [structure, projected, showHBonds]);

  const applyPreset = (p: Preset) => {
    setStructure(p.structure);
    setN(p.N);
    setSequence(p.sequence);
  };

  const reset = useCallback(() => { setRotY(0.3); setRotX(-0.1); }, []);

  return (
    <div className="flex h-full bg-[#fefefe] font-sans overflow-hidden select-none text-zinc-900">
      <ExperimentSidebar
        title="Structure Protéique"
        storageKey="protein-structure"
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
            Biochimie · BIO·02
          </div>
          <p className="text-[11px] opacity-70 leading-relaxed">
            Hélices α, feuillets β et niveaux de structure.
          </p>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Contrôles">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setAutoRotate((r) => !r)}
              className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-[var(--color-primary)] text-white hover:opacity-90 transition-opacity text-[11px] font-bold uppercase tracking-wider"
            >
              {autoRotate ? <Pause size={14} /> : <Play size={14} />}
              {autoRotate ? 'Stop rotation' : 'Auto-rotation'}
            </button>
            <button onClick={reset} className="px-3 py-2 border border-[rgba(30,58,95,0.25)] hover:bg-[rgba(30,58,95,0.06)] transition-colors">
              <RotateCcw size={14} />
            </button>
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Structure secondaire">
          <div className="grid grid-cols-3 gap-1.5">
            {(['helix', 'sheet', 'coil'] as Structure[]).map((s) => (
              <button
                key={s}
                onClick={() => setStructure(s)}
                className={`px-2 py-2 text-[10px] border transition-colors ${structure === s ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)]' : 'border-[rgba(30,58,95,0.25)] hover:bg-[rgba(30,58,95,0.06)]'}`}
              >
                <div className="uppercase tracking-wider" style={{ fontWeight: 700 }}>{s === 'helix' ? 'Hélice α' : s === 'sheet' ? 'Feuillet β' : 'Pelote'}</div>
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
            <Slider label="Nombre de résidus" value={N} setValue={(v) => setN(Math.round(v))} min={5} max={50} step={1} fmt={(v) => v.toFixed(0)} />
            <Slider label="Rotation Y" value={rotY} setValue={(v) => { setRotY(v); setAutoRotate(false); }} min={-Math.PI * 2} max={Math.PI * 2} step={0.05} fmt={(v) => `${((v * 180) / Math.PI % 360).toFixed(0)}°`} />
            <Slider label="Rotation X" value={rotX} setValue={(v) => { setRotX(v); setAutoRotate(false); }} min={-Math.PI / 2} max={Math.PI / 2} step={0.05} fmt={(v) => `${((v * 180) / Math.PI).toFixed(0)}°`} />
            <label className="flex items-center justify-between text-[11px] cursor-pointer">
              <span>Liaisons hydrogène</span>
              <input type="checkbox" checked={showHBonds} onChange={(e) => setShowHBonds(e.target.checked)} className="accent-[var(--color-primary)]" />
            </label>
            <label className="flex items-center justify-between text-[11px] cursor-pointer">
              <span>Étiquettes (acides aminés)</span>
              <input type="checkbox" checked={showSidechains} onChange={(e) => setShowSidechains(e.target.checked)} className="accent-[var(--color-primary)]" />
            </label>
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Séquence">
          <input
            type="text"
            value={sequence}
            onChange={(e) => setSequence(e.target.value.toUpperCase().replace(/[^ACDEFGHIKLMNPQRSTVWY]/g, ''))}
            className="w-full text-[11px] font-mono px-2 py-1.5 border border-[rgba(30,58,95,0.25)] bg-transparent outline-none focus:border-[var(--color-primary)]"
            placeholder="ACDEFG..."
          />
          <div className="text-[9px] opacity-50 mt-1 font-mono">Code à une lettre (ACDEFGHIKLMNPQRSTVWY)</div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Caractéristiques">
          <div className="space-y-2">
            <Stat label="Type" value={structure === 'helix' ? 'Hélice α' : structure === 'sheet' ? 'Feuillet β' : 'Pelote'} highlight />
            {structure === 'helix' && (
              <>
                <Stat label="Pas de l'hélice" value="5,4 Å" />
                <Stat label="Résidus par tour" value="3,6" />
                <Stat label="Liaisons H" value="i → i+4" />
              </>
            )}
            {structure === 'sheet' && (
              <>
                <Stat label="Distance Cα-Cα" value="7,0 Å" />
                <Stat label="Conformation" value="Étendue" />
                <Stat label="Liaisons H" value="Inter-brins" />
              </>
            )}
            {structure === 'coil' && (
              <>
                <Stat label="Régularité" value="Aucune" />
                <Stat label="Flexibilité" value="Très élevée" />
              </>
            )}
            <Stat label="Longueur" value={`${N} résidus`} />
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Formules">
          <FormulaBox title="Liaison peptidique" variant="highlight">
            R₁-COOH + H₂N-R₂ → R₁-CO-NH-R₂ + H₂O
            <div className="mt-2 text-[10px] text-amber-900 font-normal">
              La liaison amide est <strong>plane et rigide</strong> (caractère partiel de double liaison). Les rotations se font autour des angles φ et ψ.
            </div>
          </FormulaBox>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Théorie" noDivider>
          <div className="space-y-3">
            <CollapsibleSection title="Niveaux de structure" icon={BookOpen}>
              <ol className="list-decimal list-inside space-y-1 text-[11px]">
                <li><strong>Primaire</strong> : séquence d&apos;acides aminés (liée par liaisons peptidiques)</li>
                <li><strong>Secondaire</strong> : motifs locaux (hélices α, feuillets β) stabilisés par liaisons H</li>
                <li><strong>Tertiaire</strong> : repliement 3D global (interactions hydrophobes, ponts disulfure)</li>
                <li><strong>Quaternaire</strong> : assemblage de plusieurs sous-unités (hémoglobine, F1-ATPase)</li>
              </ol>
            </CollapsibleSection>

            <CollapsibleSection title="Hélice α" icon={Lightbulb}>
              <p className="mb-2">
                Spirale droite avec <strong>3,6 résidus par tour</strong>, pas axial de 5,4 Å. Stabilisée par liaisons H entre C=O du résidu i et N-H du résidu i+4.
              </p>
              <p className="text-[11px] opacity-60 italic">
                Découverte par Pauling et Corey (1951). Présente dans la myoglobine, la kératine, la collagène (triple hélice).
              </p>
            </CollapsibleSection>

            <CollapsibleSection title="Feuillet β" icon={Sparkles}>
              <p className="mb-2">
                Brins étendus formant un zigzag (Cα-Cα à 7 Å). Liaisons H entre brins adjacents (parallèles ou antiparallèles).
              </p>
              <p className="text-[11px] opacity-60 italic">
                La soie (fibroïne) est presque entièrement en feuillet β antiparallèle, ce qui lui confère sa résistance.
              </p>
            </CollapsibleSection>

            <CollapsibleSection title="Code couleur" icon={Sparkles}>
              <p className="mb-2">Acides aminés colorés selon leur polarité :</p>
              <ul className="list-none space-y-1 text-[11px]">
                <li className="flex items-center gap-2"><span className="w-3 h-3 rounded-full" style={{ backgroundColor: '#fbbf24' }} /> Apolaires hydrophobes (A, V, L, I, P, M, F, W, G)</li>
                <li className="flex items-center gap-2"><span className="w-3 h-3 rounded-full" style={{ backgroundColor: '#a3e635' }} /> Polaires neutres (S, T, C, Y, N, Q)</li>
                <li className="flex items-center gap-2"><span className="w-3 h-3 rounded-full" style={{ backgroundColor: '#dc2626' }} /> Acides (D, E)</li>
                <li className="flex items-center gap-2"><span className="w-3 h-3 rounded-full" style={{ backgroundColor: '#0369a1' }} /> Basiques (K, R, H)</li>
              </ul>
            </CollapsibleSection>
          </div>
        </ExperimentSidebar.Section>
      </ExperimentSidebar>

      <main className="flex-1 flex flex-col overflow-auto bg-zinc-50 p-6 gap-4">
        <div className="bg-white rounded-lg border border-zinc-200 p-6">
          <div className="text-[9px] font-bold uppercase tracking-[0.25em] text-zinc-400 mb-3">
            Modèle 3D — {structure === 'helix' ? 'Hélice α' : structure === 'sheet' ? 'Feuillet β' : 'Pelote'}
          </div>
          <ProteinViewer projected={projected} hBonds={hBonds} showLabels={showSidechains} />
        </div>

        <div className="bg-white rounded-lg border border-zinc-200 p-4">
          <div className="text-[9px] font-bold uppercase tracking-[0.25em] text-zinc-400 mb-3">
            Séquence affichée
          </div>
          <div className="flex flex-wrap gap-1">
            {residues.map((r, i) => (
              <div
                key={i}
                className="w-8 h-8 rounded-md flex items-center justify-center text-[10px] font-mono font-bold text-zinc-900 border border-zinc-200"
                style={{ backgroundColor: AA_COLORS[r.aa] ?? '#e5e7eb' }}
                title={AA_NAMES[r.aa] ?? 'Acide aminé'}
              >
                {r.aa}
              </div>
            ))}
          </div>
          <div className="text-[9px] text-zinc-400 mt-3">
            Survolez pour voir le nom à 3 lettres. {N} résidus affichés.
          </div>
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

function ProteinViewer({ projected, hBonds, showLabels }: { projected: { x: number; y: number; z: number; aa: string }[]; hBonds: [number, number][]; showLabels: boolean }) {
  const W = 720;
  const H = 380;
  const cx = W / 2;
  const cy = H / 2;

  // Normaliser à un viewport visible
  const xs = projected.map((p) => p.x);
  const ys = projected.map((p) => p.y);
  const range = Math.max(
    Math.max(...xs) - Math.min(...xs),
    Math.max(...ys) - Math.min(...ys),
    20,
  );
  const SCALE = (Math.min(W, H) * 0.7) / range;

  // Trier par profondeur croissante pour rendu correct
  const indexed = projected.map((p, i) => ({ ...p, i }));
  const sortedByZ = [...indexed].sort((a, b) => a.z - b.z);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full bg-zinc-50 rounded-md border border-zinc-200">
      {/* Squelette : trace continue */}
      <g>
        {projected.map((p, i) => {
          if (i === 0) return null;
          const prev = projected[i - 1];
          const x1 = cx + prev.x * SCALE;
          const y1 = cy + prev.y * SCALE;
          const x2 = cx + p.x * SCALE;
          const y2 = cy + p.y * SCALE;
          const avgZ = (prev.z + p.z) / 2;
          const opacity = 0.4 + Math.max(0, Math.min(0.6, avgZ * 0.05 + 0.3));
          return <line key={`bb-${i}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#374151" strokeWidth="2.5" opacity={opacity} />;
        })}
      </g>

      {/* Liaisons hydrogène */}
      {hBonds.map(([i, j], k) => {
        const a = projected[i];
        const b = projected[j];
        if (!a || !b) return null;
        const x1 = cx + a.x * SCALE;
        const y1 = cy + a.y * SCALE;
        const x2 = cx + b.x * SCALE;
        const y2 = cy + b.y * SCALE;
        return <line key={`hb-${k}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#0369a1" strokeWidth="0.8" strokeDasharray="2,2" opacity="0.6" />;
      })}

      {/* Atomes Cα */}
      {sortedByZ.map((p) => {
        const x = cx + p.x * SCALE;
        const y = cy + p.y * SCALE;
        const r = 5 + p.z * 0.15;
        const color = AA_COLORS[p.aa] ?? '#e5e7eb';
        return (
          <g key={`atom-${p.i}`}>
            <circle cx={x} cy={y} r={r} fill={color} stroke="#0a0a0a" strokeWidth="0.8" />
            {showLabels && r > 4 && (
              <text x={x} y={y + 2.5} textAnchor="middle" fontSize="6" fill="#0a0a0a" fontFamily="monospace" fontWeight="bold">{p.aa}</text>
            )}
          </g>
        );
      })}

      {/* Légende */}
      <g transform={`translate(20, ${H - 30})`}>
        <rect x="-6" y="-12" width="220" height="22" fill="white" stroke="#e4e4e7" rx="3" />
        <line x1="0" x2="14" y1="0" y2="0" stroke="#374151" strokeWidth="2.5" />
        <text x="20" y="3" fontSize="9" fill="#52525b" fontFamily="monospace">Squelette</text>
        <line x1="100" x2="114" y1="0" y2="0" stroke="#0369a1" strokeWidth="0.8" strokeDasharray="2,2" />
        <text x="120" y="3" fontSize="9" fill="#52525b" fontFamily="monospace">Liaison H</text>
      </g>
    </svg>
  );
}
