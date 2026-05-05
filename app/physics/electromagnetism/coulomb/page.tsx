'use client';

import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import FormulaBox from '@/components/pedagogy/FormulaBox';
import GuidedExample from '@/components/pedagogy/GuidedExample';
import { Atom, BookOpen, Lightbulb, Minus, Plus, Zap } from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';

const k = 8.99e9; // constante de Coulomb (N·m²/C²)

type Charge = {
  q: number; // en µC (microcoulombs)
  x: number; // en mètres
  y: number;
};

type Preset = {
  key: string;
  title: string;
  description: string;
  q1: number;
  q2: number;
  d: number; // distance (m)
};

const PRESETS: Preset[] = [
  { key: 'attract', title: 'Attraction (+/-)', description: 'Charges opposées : les forces s\'attirent', q1: 2, q2: -2, d: 2 },
  { key: 'repel', title: 'Répulsion (+/+)', description: 'Charges de même signe : elles se repoussent', q1: 2, q2: 2, d: 2 },
  { key: 'dipole', title: 'Dipôle électrique', description: 'Classique +q / -q à distance fixe', q1: 3, q2: -3, d: 1.5 },
  { key: 'strong', title: 'Forte charge', description: 'Augmente la charge — la force suit en q₁·q₂', q1: 5, q2: -1, d: 2 },
];

export default function CoulombPage() {
  // --- Charges ---
  const [charge1, setCharge1] = useState<Charge>({ q: 2, x: -1, y: 0 });
  const [charge2, setCharge2] = useState<Charge>({ q: -2, x: 1, y: 0 });

  // --- Point test ---
  const [testPoint, setTestPoint] = useState({ x: 0, y: -1.5 });

  // --- UI ---
  const [dragging, setDragging] = useState<'q1' | 'q2' | 'test' | null>(null);
  const [interactionCount, setInteractionCount] = useState(0);
  const [showField, setShowField] = useState(true);
  const [showForces, setShowForces] = useState(true);
  const [showFieldLines, setShowFieldLines] = useState(true);
  const [showGrid, setShowGrid] = useState(true);

  // --- Canvas ---
  const canvasRef = useRef<HTMLDivElement>(null);
  const [dim, setDim] = useState({ w: 0, h: 0 });
  useEffect(() => {
    if (!canvasRef.current) return;
    const update = () => {
      if (!canvasRef.current) return;
      setDim({ w: canvasRef.current.clientWidth, h: canvasRef.current.clientHeight });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(canvasRef.current);
    window.addEventListener('resize', update);
    return () => { ro.disconnect(); window.removeEventListener('resize', update); };
  }, []);

  const PX_PER_M = 120; // échelle fixe
  const cx = dim.w / 2;
  const cy = dim.h / 2;

  // Conversions m ↔ px
  const mToPx = (xm: number, ym: number) => ({ x: cx + xm * PX_PER_M, y: cy - ym * PX_PER_M });
  const pxToM = (xp: number, yp: number) => ({ x: (xp - cx) / PX_PER_M, y: (cy - yp) / PX_PER_M });

  // --- Force de Coulomb ---
  const dx = charge2.x - charge1.x;
  const dy = charge2.y - charge1.y;
  const r = Math.sqrt(dx * dx + dy * dy);
  const F = useMemo(() => {
    if (r < 0.01) return 0;
    // q en µC → 1e-6
    return (k * Math.abs(charge1.q * 1e-6 * charge2.q * 1e-6)) / (r * r);
  }, [charge1.q, charge2.q, r]);

  const isAttractive = charge1.q * charge2.q < 0;
  // Direction de la force sur q1 (due à q2)
  const forceOnQ1Dir = useMemo(() => {
    if (r < 0.01) return { x: 0, y: 0 };
    const ux = dx / r;
    const uy = dy / r;
    const sign = isAttractive ? 1 : -1;
    return { x: sign * ux, y: sign * uy };
  }, [dx, dy, r, isAttractive]);

  // Champ électrique au point test
  const fieldAtTest = useMemo(() => {
    const computeFieldFromCharge = (c: Charge, px: number, py: number) => {
      const dx = px - c.x;
      const dy = py - c.y;
      const r2 = dx * dx + dy * dy;
      const r3 = Math.pow(r2, 1.5);
      if (r3 < 1e-6) return { x: 0, y: 0 };
      const factor = (k * c.q * 1e-6) / r3;
      return { x: factor * dx, y: factor * dy };
    };
    const e1 = computeFieldFromCharge(charge1, testPoint.x, testPoint.y);
    const e2 = computeFieldFromCharge(charge2, testPoint.x, testPoint.y);
    return { x: e1.x + e2.x, y: e1.y + e2.y, e1, e2 };
  }, [charge1, charge2, testPoint]);

  const EMag = Math.sqrt(fieldAtTest.x * fieldAtTest.x + fieldAtTest.y * fieldAtTest.y);

  // --- Grille de champ (arrows) ---
  const fieldGrid = useMemo(() => {
    if (!showField || dim.w === 0) return [];
    const spacing = 50; // px
    const cols = Math.ceil(dim.w / spacing);
    const rows = Math.ceil(dim.h / spacing);
    const cells: { x: number; y: number; fx: number; fy: number; mag: number }[] = [];
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        const px = i * spacing + spacing / 2;
        const py = j * spacing + spacing / 2;
        const { x: xm, y: ym } = pxToM(px, py);

        const e1dx = xm - charge1.x;
        const e1dy = ym - charge1.y;
        const e1r2 = e1dx * e1dx + e1dy * e1dy;
        if (e1r2 < 0.01) continue;
        const e1r3 = Math.pow(e1r2, 1.5);
        const e1f = (k * charge1.q * 1e-6) / e1r3;

        const e2dx = xm - charge2.x;
        const e2dy = ym - charge2.y;
        const e2r2 = e2dx * e2dx + e2dy * e2dy;
        if (e2r2 < 0.01) continue;
        const e2r3 = Math.pow(e2r2, 1.5);
        const e2f = (k * charge2.q * 1e-6) / e2r3;

        const fx = e1f * e1dx + e2f * e2dx;
        const fy = e1f * e1dy + e2f * e2dy;
        const mag = Math.sqrt(fx * fx + fy * fy);
        cells.push({ x: px, y: py, fx, fy, mag });
      }
    }
    return cells;
  }, [showField, dim.w, dim.h, charge1, charge2, cx, cy]);

  // --- Lignes de champ (intégration numérique depuis chaque charge positive) ---
  const fieldLines = useMemo(() => {
    if (!showFieldLines || dim.w === 0) return [];
    const lines: { x: number; y: number }[][] = [];
    const seeds: Charge[] = [];
    if (charge1.q > 0) seeds.push(charge1);
    if (charge2.q > 0) seeds.push(charge2);
    if (seeds.length === 0) {
      // Si pas de charge positive, partir des charges négatives en inversant
      if (charge1.q < 0) seeds.push(charge1);
      if (charge2.q < 0) seeds.push(charge2);
    }

    const N_LINES = 12;
    const MAX_STEPS = 500;
    const STEP = 0.05; // m

    for (const seed of seeds) {
      for (let i = 0; i < N_LINES; i++) {
        const angle = (i / N_LINES) * 2 * Math.PI;
        let xm = seed.x + Math.cos(angle) * 0.1;
        let ym = seed.y + Math.sin(angle) * 0.1;
        const path: { x: number; y: number }[] = [mToPx(xm, ym)];
        const direction = seed.q > 0 ? 1 : -1;
        for (let s = 0; s < MAX_STEPS; s++) {
          // Champ au point
          const e1dx = xm - charge1.x;
          const e1dy = ym - charge1.y;
          const e1r2 = e1dx * e1dx + e1dy * e1dy;
          if (e1r2 < 0.005) break;
          const e1r3 = Math.pow(e1r2, 1.5);
          const e1f = (k * charge1.q * 1e-6) / e1r3;

          const e2dx = xm - charge2.x;
          const e2dy = ym - charge2.y;
          const e2r2 = e2dx * e2dx + e2dy * e2dy;
          if (e2r2 < 0.005) break;
          const e2r3 = Math.pow(e2r2, 1.5);
          const e2f = (k * charge2.q * 1e-6) / e2r3;

          const fx = e1f * e1dx + e2f * e2dx;
          const fy = e1f * e1dy + e2f * e2dy;
          const mag = Math.sqrt(fx * fx + fy * fy);
          if (mag < 1e-4) break;
          xm += direction * (fx / mag) * STEP;
          ym += direction * (fy / mag) * STEP;
          path.push(mToPx(xm, ym));
          // Stopper si sort de la zone
          if (Math.abs(xm) > 8 || Math.abs(ym) > 8) break;
        }
        lines.push(path);
      }
    }
    return lines;
  }, [showFieldLines, charge1, charge2, dim.w, dim.h, cx, cy]);

  // --- Drag handlers ---
  const c1Px = mToPx(charge1.x, charge1.y);
  const c2Px = mToPx(charge2.x, charge2.y);
  const tPx = mToPx(testPoint.x, testPoint.y);

  const handleMouseDown = (e: React.MouseEvent) => {
    const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const d1 = Math.sqrt((mx - c1Px.x) ** 2 + (my - c1Px.y) ** 2);
    const d2 = Math.sqrt((mx - c2Px.x) ** 2 + (my - c2Px.y) ** 2);
    const dt = Math.sqrt((mx - tPx.x) ** 2 + (my - tPx.y) ** 2);
    const min = Math.min(d1, d2, dt);
    if (min > 22) return;
    if (min === d1) setDragging('q1');
    else if (min === d2) setDragging('q2');
    else setDragging('test');
    setInteractionCount((c) => c + 1);
  };
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!dragging) return;
    const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const { x: xm, y: ym } = pxToM(mx, my);
    if (dragging === 'q1') setCharge1((c) => ({ ...c, x: xm, y: ym }));
    else if (dragging === 'q2') setCharge2((c) => ({ ...c, x: xm, y: ym }));
    else if (dragging === 'test') setTestPoint({ x: xm, y: ym });
  };
  const handleMouseUp = () => setDragging(null);

  const applyPreset = (p: Preset) => {
    setCharge1({ q: p.q1, x: -p.d / 2, y: 0 });
    setCharge2({ q: p.q2, x: p.d / 2, y: 0 });
    setTestPoint({ x: 0, y: -1.5 });
    setInteractionCount((c) => c + 1);
  };

  // --- Feedback ---
  const feedback = useMemo(() => {
    if (interactionCount === 0) {
      return { emoji: '⚡', text: 'Glissez les charges pour modifier leur position. Glissez le point test pour voir le champ E.' };
    }
    if (r < 0.3) {
      return { emoji: '⚠️', text: `Attention : à r = ${r.toFixed(2)} m, la force devient énorme (1/r²).` };
    }
    if (isAttractive) {
      return { emoji: '🧲', text: `Charges opposées. Force = ${F.toExponential(2)} N. Elles s'attirent.` };
    }
    return { emoji: '💥', text: `Même signe. Force = ${F.toExponential(2)} N. Elles se repoussent.` };
  }, [interactionCount, r, isAttractive, F]);

  return (
    <div className="flex h-full bg-[#fefefe] font-sans overflow-hidden select-none text-zinc-900">
      <aside className="w-[340px] border-r border-zinc-200 bg-white flex flex-col z-20 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-zinc-100 bg-zinc-50/50">
          <div className="text-[9px] font-mono font-bold uppercase tracking-[0.25em] text-zinc-400 mb-1">
            Électromagnétisme · ELM·01
          </div>
          <h1 className="text-base font-bold tracking-tight italic text-zinc-900">Loi de Coulomb</h1>
          <p className="text-[10px] text-zinc-500 mt-1 leading-relaxed">
            Force entre charges, champ E, lignes de champ.
          </p>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          <div className="p-3 rounded-lg border border-blue-100 bg-blue-50/60">
            <div className="flex items-start gap-2">
              <span className="text-base leading-none mt-0.5">{feedback.emoji}</span>
              <p className="text-[11px] leading-relaxed text-blue-900">{feedback.text}</p>
            </div>
          </div>

          {/* Charges */}
          <div className="space-y-3">
            <div className="text-[9px] font-bold uppercase tracking-[0.2em] text-zinc-500">Charges</div>

            <div className="p-3 border border-red-200 bg-red-50/40 rounded-lg space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-medium text-red-700">q₁</label>
                <span className="text-[11px] font-mono font-bold text-red-800">
                  {charge1.q > 0 ? '+' : ''}{charge1.q.toFixed(1)} µC
                </span>
              </div>
              <input
                type="range"
                min="-5"
                max="5"
                step="0.1"
                value={charge1.q}
                onChange={(e) => setCharge1({ ...charge1, q: parseFloat(e.target.value) })}
                className="w-full accent-red-600"
              />
            </div>

            <div className="p-3 border border-blue-200 bg-blue-50/40 rounded-lg space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-medium text-blue-700">q₂</label>
                <span className="text-[11px] font-mono font-bold text-blue-800">
                  {charge2.q > 0 ? '+' : ''}{charge2.q.toFixed(1)} µC
                </span>
              </div>
              <input
                type="range"
                min="-5"
                max="5"
                step="0.1"
                value={charge2.q}
                onChange={(e) => setCharge2({ ...charge2, q: parseFloat(e.target.value) })}
                className="w-full accent-blue-600"
              />
            </div>

            <div className="p-2 rounded bg-zinc-50 border border-zinc-200 text-[10px] text-zinc-600 space-y-0.5 font-mono">
              <div>q₁ en ({charge1.x.toFixed(2)} m, {charge1.y.toFixed(2)} m)</div>
              <div>q₂ en ({charge2.x.toFixed(2)} m, {charge2.y.toFixed(2)} m)</div>
              <div className="font-bold text-zinc-900">distance r = {r.toFixed(3)} m</div>
            </div>
          </div>

          {/* Affichage */}
          <div className="space-y-2">
            <div className="text-[9px] font-bold uppercase tracking-[0.2em] text-zinc-500">Affichage</div>
            {[
              { key: 'f', label: 'Champ E (flèches)', state: showField, set: setShowField },
              { key: 'fl', label: 'Lignes de champ', state: showFieldLines, set: setShowFieldLines },
              { key: 'fo', label: 'Forces F₁→₂ et F₂→₁', state: showForces, set: setShowForces },
              { key: 'g', label: 'Grille', state: showGrid, set: setShowGrid },
            ].map((opt) => (
              <label key={opt.key} className="flex items-center justify-between text-[11px] text-zinc-700 cursor-pointer">
                <span>{opt.label}</span>
                <input type="checkbox" checked={opt.state} onChange={(e) => opt.set(e.target.checked)} className="accent-zinc-900" />
              </label>
            ))}
          </div>

          {/* Stats */}
          <div className="space-y-2 p-3 bg-zinc-50 rounded-lg border border-zinc-200">
            <div className="text-[9px] font-bold uppercase tracking-[0.2em] text-zinc-500 mb-1">Force de Coulomb</div>
            <Stat label="|F|" value={`${F.toExponential(3)} N`} highlight />
            <Stat label="Nature" value={isAttractive ? 'Attractive' : 'Répulsive'} />
            <div className="h-px bg-zinc-200 my-1"></div>
            <div className="text-[9px] font-bold uppercase tracking-[0.2em] text-zinc-500 mb-1">Champ au point test</div>
            <Stat label="x_test" value={`${testPoint.x.toFixed(2)} m`} />
            <Stat label="y_test" value={`${testPoint.y.toFixed(2)} m`} />
            <Stat label="E_x" value={`${fieldAtTest.x.toExponential(2)} N/C`} />
            <Stat label="E_y" value={`${fieldAtTest.y.toExponential(2)} N/C`} />
            <Stat label="|E|" value={`${EMag.toExponential(3)} N/C`} highlight />
          </div>

          {/* Formules */}
          <FormulaBox title="Loi de Coulomb" variant="highlight">
            F = k · |q₁·q₂| / r²
            <div className="mt-2 text-[10px] text-amber-900 font-normal">
              k = 8,99·10⁹ N·m²/C²<br />
              r = {r.toFixed(3)} m → F = {F.toExponential(3)} N
            </div>
          </FormulaBox>

          <FormulaBox title="Champ d'une charge ponctuelle" variant="subtle">
            E = k·q / r² (module)
            <div className="mt-2 text-[10px] text-zinc-600 font-normal">
              Le champ est radial : pointe vers l'extérieur si q &gt; 0, vers l'intérieur si q &lt; 0.
            </div>
          </FormulaBox>

          <FormulaBox title="Superposition" variant="subtle">
            E_total = E₁ + E₂ (vectoriel)
          </FormulaBox>

          {/* Théorie */}
          <CollapsibleSection title="Qu'est-ce qu'une charge ?" icon={BookOpen}>
            <p className="mb-2">
              La charge électrique q est une propriété fondamentale de la matière. Elle se mesure en <strong>coulombs (C)</strong>.
            </p>
            <ul className="list-disc list-inside space-y-1">
              <li>Charges de même signe : <strong>répulsion</strong></li>
              <li>Charges opposées : <strong>attraction</strong></li>
              <li>Charge élémentaire : e = 1,602·10⁻¹⁹ C (proton)</li>
            </ul>
          </CollapsibleSection>

          <CollapsibleSection title="Pourquoi 1/r² ?" icon={Lightbulb}>
            <p className="mb-2">
              Le flux du champ à travers une sphère de rayon r est conservé (théorème de Gauss).
              La surface grandit en r², donc la densité de flux (= E) décroît en 1/r².
            </p>
            <p className="text-[11px] text-zinc-500">
              C'est le même mécanisme que pour la gravité (loi de Newton).
            </p>
          </CollapsibleSection>

          <CollapsibleSection title="Le champ électrique" icon={Zap}>
            <p className="mb-2">
              Le champ <strong>E</strong> représente la force que subirait une charge unité (+1 C) placée en ce point.
            </p>
            <p className="mb-2">
              Les <strong>lignes de champ</strong> sortent des charges + et entrent dans les charges -. Elles ne se croisent jamais.
            </p>
            <p className="text-[11px] text-zinc-500 italic">
              La densité des lignes de champ indique l'intensité : zone dense ↔ champ fort.
            </p>
          </CollapsibleSection>

          {/* Scénarios */}
          <div className="space-y-2">
            <div className="text-[9px] font-bold uppercase tracking-[0.2em] text-zinc-500 mb-2">Scénarios</div>
            {PRESETS.map((p) => (
              <GuidedExample
                key={p.key}
                title={p.title}
                description={p.description}
                icon={p.key === 'attract' ? Plus : p.key === 'repel' ? Minus : Atom}
                onActivate={() => applyPreset(p)}
              />
            ))}
          </div>
        </div>
      </aside>

      <main
        ref={canvasRef}
        className="flex-1 relative overflow-hidden"
        style={{ cursor: dragging ? 'grabbing' : 'default' }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <CoulombCanvas
          dim={dim}
          cx={cx}
          cy={cy}
          PX_PER_M={PX_PER_M}
          charge1={charge1}
          charge2={charge2}
          testPoint={testPoint}
          c1Px={c1Px}
          c2Px={c2Px}
          tPx={tPx}
          fieldAtTest={fieldAtTest}
          forceOnQ1Dir={forceOnQ1Dir}
          F={F}
          EMag={EMag}
          isAttractive={isAttractive}
          fieldGrid={fieldGrid}
          fieldLines={fieldLines}
          showField={showField}
          showForces={showForces}
          showFieldLines={showFieldLines}
          showGrid={showGrid}
          r={r}
        />

        {/* HUD */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-3 bg-white/90 backdrop-blur-md border border-zinc-200 rounded-full px-4 py-2 shadow-sm">
          <span className="text-[10px] font-mono text-zinc-500">
            r = {r.toFixed(2)} m
          </span>
          <div className="h-3 w-px bg-zinc-200"></div>
          <span className="text-[10px] font-mono" style={{ color: isAttractive ? '#059669' : '#dc2626' }}>
            F = {F.toExponential(2)} N {isAttractive ? '(attract.)' : '(répuls.)'}
          </span>
          <div className="h-3 w-px bg-zinc-200"></div>
          <span className="text-[10px] font-mono text-emerald-700">
            |E| = {EMag.toExponential(2)} N/C
          </span>
        </div>

        {/* Légende */}
        <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-md border border-zinc-200 rounded-lg px-3 py-2 shadow-sm space-y-1">
          <LegendRow color="#dc2626" text="Charge positive / force" />
          <LegendRow color="#2563eb" text="Charge négative" />
          {showFieldLines && <LegendRow color="#ea580c" text="Lignes de champ" />}
          {showField && <LegendRow color="#059669" text="Vecteurs champ E" />}
          <LegendRow color="#9333ea" text="Point test" />
        </div>
      </main>
    </div>
  );
}

function Stat({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex justify-between items-baseline">
      <span className="text-[10px] text-zinc-500">{label}</span>
      <span className={`font-mono text-[11px] font-bold ${highlight ? 'text-amber-600' : 'text-zinc-900'}`}>
        {value}
      </span>
    </div>
  );
}

function LegendRow({ color, text }: { color: string; text: string }) {
  return (
    <div className="flex items-center gap-2">
      <svg width="18" height="4"><line x1="0" y1="2" x2="18" y2="2" stroke={color} strokeWidth="2" /></svg>
      <span className="text-[10px] text-zinc-600">{text}</span>
    </div>
  );
}

// ===================== CANVAS =====================

interface CoulombCanvasProps {
  dim: { w: number; h: number };
  cx: number;
  cy: number;
  PX_PER_M: number;
  charge1: Charge;
  charge2: Charge;
  testPoint: { x: number; y: number };
  c1Px: { x: number; y: number };
  c2Px: { x: number; y: number };
  tPx: { x: number; y: number };
  fieldAtTest: { x: number; y: number; e1: { x: number; y: number }; e2: { x: number; y: number } };
  forceOnQ1Dir: { x: number; y: number };
  F: number;
  EMag: number;
  isAttractive: boolean;
  fieldGrid: { x: number; y: number; fx: number; fy: number; mag: number }[];
  fieldLines: { x: number; y: number }[][];
  showField: boolean;
  showForces: boolean;
  showFieldLines: boolean;
  showGrid: boolean;
  r: number;
}

function CoulombCanvas(p: CoulombCanvasProps) {
  const {
    dim, cx, cy, PX_PER_M, charge1, charge2, testPoint, c1Px, c2Px, tPx,
    fieldAtTest, forceOnQ1Dir, F, EMag, isAttractive,
    fieldGrid, fieldLines, showField, showForces, showFieldLines, showGrid, r,
  } = p;

  // Force en pixels visuels (log-scaling pour rester lisible sur plusieurs ordres de grandeur)
  const forceScale = Math.max(10, Math.min(120, 40 * Math.log10(F * 1e4 + 1)));
  const fieldArrowScale = 1e-6; // facteur pour convertir N/C → px

  return (
    <svg width="100%" height="100%" className="absolute inset-0 pointer-events-none">
      <defs>
        <radialGradient id="coulomb-bg" cx="50%" cy="50%" r="70%">
          <stop offset="0%" stopColor="#fafbfd" />
          <stop offset="100%" stopColor="#e6ebf3" />
        </radialGradient>

        {/* Charges */}
        <radialGradient id="charge-pos" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#fca5a5" />
          <stop offset="50%" stopColor="#dc2626" />
          <stop offset="100%" stopColor="#7f1d1d" />
        </radialGradient>
        <radialGradient id="charge-neg" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#93c5fd" />
          <stop offset="50%" stopColor="#2563eb" />
          <stop offset="100%" stopColor="#1e3a8a" />
        </radialGradient>

        <filter id="charge-shadow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="2" />
          <feOffset dx="1" dy="2" />
          <feComponentTransfer><feFuncA type="linear" slope="0.4" /></feComponentTransfer>
          <feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>

        <filter id="charge-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" result="glow" />
          <feMerge><feMergeNode in="glow" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>

        <marker id="arr-field" markerWidth="8" markerHeight="8" refX="5" refY="4" orient="auto">
          <polygon points="0 0, 8 4, 0 8" fill="#059669" />
        </marker>
        <marker id="arr-force-red" markerWidth="10" markerHeight="10" refX="6" refY="5" orient="auto">
          <polygon points="0 0, 10 5, 0 10" fill="#dc2626" />
        </marker>
        <marker id="arr-force-blue" markerWidth="10" markerHeight="10" refX="6" refY="5" orient="auto">
          <polygon points="0 0, 10 5, 0 10" fill="#2563eb" />
        </marker>
        <marker id="arr-line" markerWidth="7" markerHeight="7" refX="4" refY="3.5" orient="auto">
          <polygon points="0 0, 7 3.5, 0 7" fill="#ea580c" />
        </marker>

        <pattern id="grid-coulomb" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#c8d0dc" strokeWidth="0.5" opacity="0.4" />
        </pattern>
      </defs>

      <rect width="100%" height="100%" fill="url(#coulomb-bg)" />
      {showGrid && <rect width="100%" height="100%" fill="url(#grid-coulomb)" />}

      {/* Axes */}
      <line x1="0" y1={cy} x2="100%" y2={cy} stroke="#94a3b8" strokeWidth="0.8" opacity="0.5" />
      <line x1={cx} y1="0" x2={cx} y2="100%" stroke="#94a3b8" strokeWidth="0.8" opacity="0.5" />

      {/* Lignes de champ */}
      {showFieldLines && fieldLines.map((line, i) => (
        <polyline
          key={`fl-${i}`}
          points={line.map((pt) => `${pt.x},${pt.y}`).join(' ')}
          fill="none"
          stroke="#ea580c"
          strokeWidth="1.3"
          opacity="0.45"
          markerEnd="url(#arr-line)"
        />
      ))}

      {/* Vecteurs du champ (grille) */}
      {showField && fieldGrid.map((cell, i) => {
        const mag = cell.mag;
        if (mag < 1e3 || mag > 5e8) return null; // éviter les trop grands/petits
        const logMag = Math.log10(mag);
        const normFactor = 20 / Math.max(1e-12, Math.sqrt(cell.fx * cell.fx + cell.fy * cell.fy));
        const ax = cell.fx * normFactor;
        const ay = -cell.fy * normFactor; // inversion y (SVG)
        const opacity = Math.min(0.8, Math.max(0.1, (logMag - 3) / 6));
        return (
          <line
            key={`fg-${i}`}
            x1={cell.x - ax / 2}
            y1={cell.y - ay / 2}
            x2={cell.x + ax / 2}
            y2={cell.y + ay / 2}
            stroke="#059669"
            strokeWidth="1"
            markerEnd="url(#arr-field)"
            opacity={opacity}
          />
        );
      })}

      {/* Ligne entre charges (segment de séparation) */}
      <line x1={c1Px.x} y1={c1Px.y} x2={c2Px.x} y2={c2Px.y} stroke="#64748b" strokeWidth="1" strokeDasharray="2 4" opacity="0.5" />
      <text
        x={(c1Px.x + c2Px.x) / 2}
        y={(c1Px.y + c2Px.y) / 2 - 8}
        textAnchor="middle"
        className="text-[10px] font-mono font-bold"
        fill="#475569"
      >
        r = {r.toFixed(2)} m
      </text>

      {/* Forces F₁→₂ et F₂→₁ */}
      {showForces && F > 0 && (() => {
        const dx = c2Px.x - c1Px.x;
        const dy = c2Px.y - c1Px.y;
        const len = Math.sqrt(dx * dx + dy * dy);
        if (len < 5) return null;
        const ux = dx / len;
        const uy = dy / len;
        // Force sur q1 due à q2
        const fOnQ1x = c1Px.x + (isAttractive ? 1 : -1) * ux * forceScale;
        const fOnQ1y = c1Px.y + (isAttractive ? 1 : -1) * uy * forceScale;
        // Force sur q2 due à q1
        const fOnQ2x = c2Px.x + (isAttractive ? -1 : 1) * ux * forceScale;
        const fOnQ2y = c2Px.y + (isAttractive ? -1 : 1) * uy * forceScale;
        return (
          <g>
            <line x1={c1Px.x} y1={c1Px.y} x2={fOnQ1x} y2={fOnQ1y} stroke={isAttractive ? '#059669' : '#dc2626'} strokeWidth="3" markerEnd={isAttractive ? 'url(#arr-field)' : 'url(#arr-force-red)'} />
            <text
              x={fOnQ1x}
              y={fOnQ1y - 6}
              textAnchor="middle"
              className="text-[10px] font-mono font-bold"
              fill={isAttractive ? '#059669' : '#dc2626'}
            >
              F₂→₁
            </text>
            <line x1={c2Px.x} y1={c2Px.y} x2={fOnQ2x} y2={fOnQ2y} stroke={isAttractive ? '#059669' : '#dc2626'} strokeWidth="3" markerEnd={isAttractive ? 'url(#arr-field)' : 'url(#arr-force-blue)'} />
            <text
              x={fOnQ2x}
              y={fOnQ2y - 6}
              textAnchor="middle"
              className="text-[10px] font-mono font-bold"
              fill={isAttractive ? '#059669' : '#dc2626'}
            >
              F₁→₂
            </text>
          </g>
        );
      })()}

      {/* Point test et vecteur E */}
      <g>
        {EMag > 0 && (
          <line
            x1={tPx.x}
            y1={tPx.y}
            x2={tPx.x + fieldAtTest.x * fieldArrowScale}
            y2={tPx.y - fieldAtTest.y * fieldArrowScale}
            stroke="#9333ea"
            strokeWidth="2.5"
            markerEnd="url(#arr-field)"
            opacity="0.95"
          />
        )}
        <circle cx={tPx.x} cy={tPx.y} r="10" fill="white" stroke="#9333ea" strokeWidth="2" className="pointer-events-auto" style={{ cursor: 'grab' }} />
        <circle cx={tPx.x} cy={tPx.y} r="4" fill="#9333ea" />
        <text x={tPx.x + 14} y={tPx.y - 8} className="text-[10px] font-mono font-bold" fill="#9333ea">
          P · |E| = {EMag.toExponential(1)} N/C
        </text>
      </g>

      {/* Charges */}
      <ChargeDot px={c1Px} charge={charge1} label="q₁" />
      <ChargeDot px={c2Px} charge={charge2} label="q₂" />
    </svg>
  );
}

function ChargeDot({ px, charge, label }: { px: { x: number; y: number }; charge: Charge; label: string }) {
  const radius = 14 + Math.abs(charge.q) * 2;
  const isPositive = charge.q >= 0;
  return (
    <g>
      {/* Halo */}
      <circle cx={px.x} cy={px.y} r={radius + 8} fill={isPositive ? '#dc2626' : '#2563eb'} opacity="0.15" filter="url(#charge-glow)" />
      <g filter="url(#charge-shadow)">
        <circle
          cx={px.x}
          cy={px.y}
          r={radius}
          fill={isPositive ? 'url(#charge-pos)' : 'url(#charge-neg)'}
          className="pointer-events-auto"
          style={{ cursor: 'grab' }}
        />
        {/* Reflet */}
        <circle cx={px.x - radius * 0.35} cy={px.y - radius * 0.4} r={radius * 0.32} fill="rgba(255,255,255,0.5)" />
      </g>
      {/* Signe */}
      <text
        x={px.x}
        y={px.y + 6}
        textAnchor="middle"
        className="text-[16px] font-bold font-mono"
        fill="white"
        style={{ pointerEvents: 'none' }}
      >
        {isPositive ? '+' : '−'}
      </text>
      <text
        x={px.x}
        y={px.y + radius + 16}
        textAnchor="middle"
        className="text-[11px] font-mono font-bold"
        fill={isPositive ? '#dc2626' : '#2563eb'}
      >
        {label} = {charge.q > 0 ? '+' : ''}{charge.q.toFixed(1)} µC
      </text>
    </g>
  );
}
