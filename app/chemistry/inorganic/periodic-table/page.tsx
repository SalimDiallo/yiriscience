'use client';

import ExperimentSidebar from '@/components/ExperimentSidebar';
import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import FormulaBox from '@/components/pedagogy/FormulaBox';
import { Atom, BookOpen, Lightbulb, Sparkles } from 'lucide-react';
import Link from 'next/link';
import React, { useMemo, useState } from 'react';
import { CATEGORY_COLORS, CATEGORY_LABELS, Category, ELEMENTS, Element, gridPos } from './data';

type ColorMode = 'category' | 'EN' | 'radius' | 'IE';

const COLOR_MODES: { key: ColorMode; label: string; description: string }[] = [
  { key: 'category', label: 'Famille', description: 'Coloration par catégorie chimique' },
  { key: 'EN', label: 'Électronégativité', description: 'Échelle de Pauling (0,7 → 4,0)' },
  { key: 'radius', label: 'Rayon atomique', description: 'Rayon covalent en pm' },
  { key: 'IE', label: 'Énergie d\'ionisation', description: '1ʳᵉ EI en kJ/mol' },
];

// Échelle perçeptuelle simplifiée (vert → jaune → rouge) pour les valeurs numériques
function colorScale(value: number, min: number, max: number, low = '#22c55e', mid = '#facc15', high = '#dc2626'): string {
  if (max === min) return mid;
  const t = (value - min) / (max - min);
  if (t < 0.5) {
    return blend(low, mid, t * 2);
  }
  return blend(mid, high, (t - 0.5) * 2);
}

function blend(a: string, b: string, t: number): string {
  const ar = parseInt(a.slice(1, 3), 16), ag = parseInt(a.slice(3, 5), 16), ab = parseInt(a.slice(5, 7), 16);
  const br = parseInt(b.slice(1, 3), 16), bg = parseInt(b.slice(3, 5), 16), bb = parseInt(b.slice(5, 7), 16);
  const r = Math.round(ar + (br - ar) * t);
  const g = Math.round(ag + (bg - ag) * t);
  const bl = Math.round(ab + (bb - ab) * t);
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${bl.toString(16).padStart(2, '0')}`;
}

export default function PeriodicTablePage() {
  const [selectedZ, setSelectedZ] = useState<number>(6); // Carbone par défaut
  const [colorMode, setColorMode] = useState<ColorMode>('category');
  const [hoveredZ, setHoveredZ] = useState<number | null>(null);

  const selected = useMemo(() => ELEMENTS.find((e) => e.Z === selectedZ)!, [selectedZ]);
  const hovered = useMemo(() => hoveredZ !== null ? ELEMENTS.find((e) => e.Z === hoveredZ) : null, [hoveredZ]);

  const ranges = useMemo(() => {
    const en = ELEMENTS.map((e) => e.EN).filter((v): v is number => v !== null);
    const r = ELEMENTS.map((e) => e.radius).filter((v): v is number => v !== null);
    const ie = ELEMENTS.map((e) => e.IE).filter((v): v is number => v !== null);
    return {
      EN: { min: Math.min(...en), max: Math.max(...en) },
      radius: { min: Math.min(...r), max: Math.max(...r) },
      IE: { min: Math.min(...ie), max: Math.max(...ie) },
    };
  }, []);

  const elementColor = (el: Element): string => {
    if (colorMode === 'category') return CATEGORY_COLORS[el.category];
    const v = el[colorMode];
    if (v === null || v === undefined) return '#e5e7eb';
    const r = ranges[colorMode];
    // Pour le rayon, plus c'est grand, plus c'est "haut" → on inverse pour cohérence visuelle (gros rayon = rouge)
    return colorScale(v, r.min, r.max);
  };

  // Configuration électronique abrégée
  const electronConfig = (Z: number): string => {
    const noble = [2, 10, 18, 36, 54, 86];
    const nobleSym = ['He', 'Ne', 'Ar', 'Kr', 'Xe', 'Rn'];
    let prevNoble = -1;
    for (let i = 0; i < noble.length; i++) {
      if (noble[i] < Z) prevNoble = i;
      else break;
    }
    const remaining = prevNoble >= 0 ? Z - noble[prevNoble] : Z;
    // Représentation simplifiée (s, p, d, f) — précision approximative
    const orbitals: { sym: string; cap: number }[] = [];
    const period = ELEMENTS.find((e) => e.Z === Z)?.period ?? 1;
    if (Z <= 2) return `1s${Z}`;
    if (Z <= 10) return `[He] 2s${Math.min(2, Z - 2)}${Z > 4 ? `2p${Z - 4}` : ''}`;
    if (Z <= 18) return `[Ne] 3s${Math.min(2, Z - 10)}${Z > 12 ? `3p${Z - 12}` : ''}`;
    if (Z <= 36) {
      let s = '[Ar] ';
      const f = Z - 18;
      if (f <= 2) s += `4s${f}`;
      else if (f <= 12) s += `4s2 3d${f - 2}`;
      else s += `4s2 3d10 4p${f - 12}`;
      return s;
    }
    return `[${nobleSym[Math.min(prevNoble, nobleSym.length - 1)] ?? 'He'}] ...${remaining}e⁻`;
  };

  // Tendances visuelles : flèches pour le périodique
  const trendInfo = useMemo(() => {
    if (colorMode === 'EN') return { dir: 'EN augmente : ↗ (vers haut-droite)', color: '#dc2626' };
    if (colorMode === 'radius') return { dir: 'Rayon augmente : ↙ (vers bas-gauche)', color: '#0369a1' };
    if (colorMode === 'IE') return { dir: 'EI augmente : ↗ (vers haut-droite)', color: '#dc2626' };
    return null;
  }, [colorMode]);

  // Element affiché : hover prioritaire, sinon sélection
  const displayed = hovered ?? selected;

  return (
    <div className="flex h-full bg-[#fefefe] font-sans overflow-hidden select-none text-zinc-900">
      <aside className="w-[340px] border-r border-zinc-200 bg-white flex flex-col z-20 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-zinc-100 bg-zinc-50/50">
          <div className="flex items-center space-x-2 text-[9px] uppercase tracking-[0.25em] text-zinc-400 mb-2 font-bold">
            <Link href="/chemistry" className="hover:text-emerald-700 transition-colors">Chimie</Link>
            <span>/</span>
            <Link href="/chemistry/inorganic" className="hover:text-emerald-700 transition-colors">Inorganique</Link>
          </div>
          <div className="text-[9px] font-mono font-bold uppercase tracking-[0.25em] text-zinc-400 mb-1">
            Inorganique · INO·01
          </div>
          <h1 className="text-base font-bold tracking-tight italic text-zinc-900">Tableau Périodique</h1>
          <p className="text-[10px] text-zinc-500 mt-1 leading-relaxed">
            118 éléments. Familles, tendances et propriétés.
          </p>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {/* Mode de coloration */}
          <div>
            <div className="text-[9px] font-bold uppercase tracking-[0.2em] text-zinc-500 mb-2">Coloration</div>
            <div className="space-y-1">
              {COLOR_MODES.map((m) => (
                <button
                  key={m.key}
                  onClick={() => setColorMode(m.key)}
                  className={`w-full text-left px-3 py-2 rounded-md border transition-colors ${colorMode === m.key ? 'border-zinc-900 bg-zinc-50' : 'border-zinc-200 hover:bg-zinc-50'}`}
                >
                  <div className="text-[11px] font-bold text-zinc-900">{m.label}</div>
                  <div className="text-[9px] text-zinc-500 mt-0.5">{m.description}</div>
                </button>
              ))}
            </div>
          </div>

          {trendInfo && (
            <div className="p-3 rounded-lg border border-amber-100 bg-amber-50/60">
              <div className="text-[9px] font-bold uppercase tracking-[0.2em] mb-1" style={{ color: trendInfo.color }}>Tendance périodique</div>
              <div className="text-[11px] text-amber-900 font-medium">{trendInfo.dir}</div>
            </div>
          )}

          {/* Élément sélectionné */}
          <div className="p-4 rounded-lg border" style={{ borderColor: elementColor(displayed), backgroundColor: elementColor(displayed) + '20' }}>
            <div className="flex items-baseline justify-between mb-2">
              <div className="text-[9px] font-mono text-zinc-500">Z = {displayed.Z}</div>
              <div className="text-[9px] font-mono text-zinc-500">{displayed.mass.toFixed(displayed.mass < 100 ? 3 : 2)} u</div>
            </div>
            <div className="text-4xl font-bold font-mono text-zinc-900 mb-1">{displayed.sym}</div>
            <div className="text-[13px] font-medium text-zinc-800 mb-3">{displayed.name}</div>
            <div className="text-[10px] uppercase tracking-wider font-bold mb-3" style={{ color: CATEGORY_COLORS[displayed.category] === '#fde68a' ? '#92400e' : '#374151' }}>
              {CATEGORY_LABELS[displayed.category]}
            </div>
            <div className="space-y-1 text-[11px]">
              <Stat label="Période" value={`${displayed.period}`} />
              <Stat label="Groupe" value={displayed.group === 0 ? '—' : `${displayed.group}`} />
              <Stat label="Électronégativité" value={displayed.EN !== null ? displayed.EN.toFixed(2) : '—'} />
              <Stat label="Rayon covalent" value={displayed.radius !== null ? `${displayed.radius} pm` : '—'} />
              <Stat label="EI₁" value={displayed.IE !== null ? `${displayed.IE} kJ/mol` : '—'} />
            </div>
            <div className="mt-3 pt-3 border-t border-zinc-200/50">
              <div className="text-[9px] font-bold uppercase tracking-wider text-zinc-500 mb-1">Configuration</div>
              <div className="text-[11px] font-mono text-zinc-800">{electronConfig(displayed.Z)}</div>
            </div>
          </div>

          {/* Légende familles (mode catégorie) */}
          {colorMode === 'category' && (
            <div>
              <div className="text-[9px] font-bold uppercase tracking-[0.2em] text-zinc-500 mb-2">Familles</div>
              <div className="grid grid-cols-2 gap-1">
                {(Object.keys(CATEGORY_LABELS) as Category[]).map((c) => (
                  <div key={c} className="flex items-center gap-2 text-[10px]">
                    <div className="w-3 h-3 rounded" style={{ backgroundColor: CATEGORY_COLORS[c] }} />
                    <span className="text-zinc-700">{CATEGORY_LABELS[c]}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Légende numérique */}
          {colorMode !== 'category' && (
            <div>
              <div className="text-[9px] font-bold uppercase tracking-[0.2em] text-zinc-500 mb-2">Échelle</div>
              <div className="h-4 rounded-md" style={{ background: 'linear-gradient(to right, #22c55e, #facc15, #dc2626)' }} />
              <div className="flex justify-between text-[9px] font-mono text-zinc-500 mt-1">
                <span>{ranges[colorMode].min.toFixed(colorMode === 'EN' ? 2 : 0)}</span>
                <span>{((ranges[colorMode].min + ranges[colorMode].max) / 2).toFixed(colorMode === 'EN' ? 2 : 0)}</span>
                <span>{ranges[colorMode].max.toFixed(colorMode === 'EN' ? 2 : 0)}</span>
              </div>
            </div>
          )}

          <FormulaBox title="Loi de Moseley" variant="subtle">
            √ν = a · (Z − σ)
            <div className="mt-2 text-[10px] text-zinc-600 font-normal">
              La fréquence des raies X est liée au numéro atomique Z (et non à la masse), démontrant que c&apos;est Z qui ordonne les éléments.
            </div>
          </FormulaBox>

          <CollapsibleSection title="Structure du tableau" icon={BookOpen}>
            <p className="mb-2">
              Les éléments sont rangés par <strong>Z croissant</strong>. Les colonnes (groupes) regroupent les éléments à configuration externe similaire → propriétés voisines.
            </p>
            <ul className="list-disc list-inside space-y-1 text-[11px]">
              <li>Bloc s : groupes 1-2 (alcalins, alcalino-terreux)</li>
              <li>Bloc d : groupes 3-12 (transitions)</li>
              <li>Bloc p : groupes 13-18 (non-métaux, halogènes, gaz nobles)</li>
              <li>Bloc f : lanthanides + actinides</li>
            </ul>
          </CollapsibleSection>

          <CollapsibleSection title="Tendances périodiques" icon={Lightbulb}>
            <p className="mb-2">
              <strong>Rayon atomique</strong> : ↘ dans une période (Z augmente, charge effective ↑), ↙ dans un groupe (couches supplémentaires).
            </p>
            <p className="mb-2">
              <strong>Électronégativité & EI</strong> : ↗ dans une période, ↖ dans un groupe.
            </p>
            <p className="text-[11px] text-zinc-500 italic">
              Le fluor est le plus électronégatif (3,98). Le césium est l&apos;un des moins (0,79).
            </p>
          </CollapsibleSection>

          <CollapsibleSection title="Anomalies remarquables" icon={Sparkles}>
            <p className="mb-2">
              <strong>Lanthanide contraction</strong> : à cause du remplissage 4f peu efficace, les éléments 5d ont des rayons proches des 4d (ex : Hf ≈ Zr).
            </p>
            <p className="mb-2">
              <strong>Hydrogène</strong> : placé en groupe 1 par convention, il a aussi des propriétés non-métalliques (formation de H⁻, gaz diatomique).
            </p>
          </CollapsibleSection>
        </div>
      </aside>

      <main className="flex-1 flex flex-col overflow-auto bg-zinc-50 p-6">
        <div className="bg-white rounded-lg border border-zinc-200 p-4 mb-4">
          <div className="text-[9px] font-bold uppercase tracking-[0.25em] text-zinc-400 mb-3 flex items-center gap-2">
            <Atom size={12} />
            Tableau périodique des éléments — coloration par {COLOR_MODES.find((m) => m.key === colorMode)!.label.toLowerCase()}
          </div>
          <PeriodicGrid
            elementColor={elementColor}
            selectedZ={selectedZ}
            hoveredZ={hoveredZ}
            onSelect={setSelectedZ}
            onHover={setHoveredZ}
          />
        </div>

        {/* Comparaison sélection vs hover */}
        {hovered && hovered.Z !== selected.Z && (
          <div className="bg-white rounded-lg border border-zinc-200 p-4">
            <div className="text-[9px] font-bold uppercase tracking-[0.25em] text-zinc-400 mb-3">Comparaison</div>
            <div className="grid grid-cols-3 gap-4 text-[11px]">
              <div></div>
              <div className="font-bold text-center" style={{ color: elementColor(selected) }}>{selected.sym} — {selected.name}</div>
              <div className="font-bold text-center" style={{ color: elementColor(hovered) }}>{hovered.sym} — {hovered.name}</div>
              {[
                ['Z', `${selected.Z}`, `${hovered.Z}`],
                ['Période', `${selected.period}`, `${hovered.period}`],
                ['Groupe', `${selected.group || '—'}`, `${hovered.group || '—'}`],
                ['EN', selected.EN?.toFixed(2) ?? '—', hovered.EN?.toFixed(2) ?? '—'],
                ['Rayon (pm)', `${selected.radius ?? '—'}`, `${hovered.radius ?? '—'}`],
                ['EI (kJ/mol)', `${selected.IE ?? '—'}`, `${hovered.IE ?? '—'}`],
              ].map(([k, a, b], i) => (
                <React.Fragment key={i}>
                  <div className="text-zinc-500 font-medium">{k}</div>
                  <div className="font-mono text-center text-zinc-800">{a}</div>
                  <div className="font-mono text-center text-zinc-800">{b}</div>
                </React.Fragment>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-zinc-500">{label}</span>
      <span className="font-mono font-bold text-zinc-900">{value}</span>
    </div>
  );
}

function PeriodicGrid({
  elementColor, selectedZ, hoveredZ, onSelect, onHover,
}: {
  elementColor: (el: Element) => string;
  selectedZ: number;
  hoveredZ: number | null;
  onSelect: (z: number) => void;
  onHover: (z: number | null) => void;
}) {
  const COLS = 18;
  const ROWS = 10; // 7 + ligne vide + 2 lanthanides/actinides
  const CELL = 50;
  const GAP = 2;
  const W = COLS * (CELL + GAP) + GAP;
  const H = ROWS * (CELL + GAP) + GAP;

  const cells = ELEMENTS.map((el) => ({ el, pos: gridPos(el) })).filter((x) => x.pos !== null) as { el: Element; pos: { row: number; col: number } }[];

  return (
    <div className="overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ minWidth: 720 }}>
        {/* En-têtes groupes */}
        {Array.from({ length: 18 }).map((_, i) => (
          <text
            key={i}
            x={GAP + (CELL + GAP) * i + CELL / 2}
            y="14"
            textAnchor="middle"
            fontSize="9"
            fill="#a1a1aa"
            fontFamily="monospace"
          >
            {i + 1}
          </text>
        ))}

        {cells.map(({ el, pos }) => {
          const x = GAP + (CELL + GAP) * (pos.col - 1);
          const y = 18 + (CELL + GAP) * (pos.row - 1);
          const isSelected = el.Z === selectedZ;
          const isHovered = el.Z === hoveredZ;
          return (
            <g
              key={el.Z}
              onClick={() => onSelect(el.Z)}
              onMouseEnter={() => onHover(el.Z)}
              onMouseLeave={() => onHover(null)}
              style={{ cursor: 'pointer' }}
            >
              <rect
                x={x}
                y={y}
                width={CELL}
                height={CELL}
                fill={elementColor(el)}
                stroke={isSelected ? '#0a0a0a' : isHovered ? '#52525b' : '#fafafa'}
                strokeWidth={isSelected ? 2 : 1}
                rx="2"
              />
              <text x={x + 4} y={y + 11} fontSize="7" fill="#52525b" fontFamily="monospace">{el.Z}</text>
              <text x={x + CELL / 2} y={y + 28} textAnchor="middle" fontSize="14" fontWeight="bold" fill="#0a0a0a" fontFamily="monospace">{el.sym}</text>
              <text x={x + CELL / 2} y={y + 41} textAnchor="middle" fontSize="6" fill="#52525b" fontFamily="monospace">
                {el.EN !== null ? el.EN.toFixed(2) : ''}
              </text>
            </g>
          );
        })}

        {/* Indicateurs Lanthanides / Actinides depuis ligne 6/7 */}
        <text x={GAP + (CELL + GAP) * 2 + CELL / 2} y={18 + (CELL + GAP) * 5 + CELL / 2 + 4} textAnchor="middle" fontSize="9" fill="#a1a1aa" fontFamily="monospace">57-71</text>
        <text x={GAP + (CELL + GAP) * 2 + CELL / 2} y={18 + (CELL + GAP) * 6 + CELL / 2 + 4} textAnchor="middle" fontSize="9" fill="#a1a1aa" fontFamily="monospace">89-103</text>
      </svg>
    </div>
  );
}
