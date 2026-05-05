'use client';

import ExperimentSidebar from '@/components/ExperimentSidebar';
import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import FormulaBox from '@/components/pedagogy/FormulaBox';
import GuidedExample from '@/components/pedagogy/GuidedExample';
import { BookOpen, Droplet, Gem, Lightbulb } from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

type Material = { name: string; n: number; color: string; description: string };

const MATERIALS: Record<string, Material> = {
  vacuum: { name: 'Vide', n: 1.0, color: '#f5f9fc', description: 'n = 1,00' },
  air: { name: 'Air', n: 1.0003, color: '#e8f1f8', description: 'n ≈ 1,00' },
  water: { name: 'Eau', n: 1.33, color: '#bfdff2', description: 'n = 1,33' },
  glass: { name: 'Verre', n: 1.5, color: '#a8d5e8', description: 'n = 1,50' },
  crystal: { name: 'Cristal', n: 1.62, color: '#88b8cc', description: 'n = 1,62' },
  diamond: { name: 'Diamant', n: 2.42, color: '#5b8a9e', description: 'n = 2,42' },
};

type Preset = {
  key: string;
  title: string;
  description: string;
  n1Key: keyof typeof MATERIALS;
  n2Key: keyof typeof MATERIALS;
  theta1Deg: number;
};

const PRESETS: Preset[] = [
  { key: 'air-water', title: 'Air → Eau', description: 'Cas classique. Le rayon se rapproche de la normale.', n1Key: 'air', n2Key: 'water', theta1Deg: 45 },
  { key: 'water-air', title: 'Eau → Air (sous critique)', description: 'Observation depuis l\'intérieur de la piscine', n1Key: 'water', n2Key: 'air', theta1Deg: 30 },
  { key: 'critical', title: 'Réflexion totale', description: 'Eau → Air avec θ > θc. Pas de rayon transmis.', n1Key: 'water', n2Key: 'air', theta1Deg: 60 },
  { key: 'diamond', title: 'Diamant — forte déviation', description: 'Le diamant dévie fortement la lumière', n1Key: 'air', n2Key: 'diamond', theta1Deg: 60 },
];

export default function RefractionPage() {
  // --- Paramètres ---
  const [n1Key, setN1Key] = useState<keyof typeof MATERIALS>('air');
  const [n2Key, setN2Key] = useState<keyof typeof MATERIALS>('water');
  const n1 = MATERIALS[n1Key].n;
  const n2 = MATERIALS[n2Key].n;

  // Angle d'incidence (radians, depuis la normale)
  const [theta1, setTheta1] = useState((45 * Math.PI) / 180);
  const [dragging, setDragging] = useState(false);
  const [interactionCount, setInteractionCount] = useState(0);

  // --- Affichage ---
  const [showNormal, setShowNormal] = useState(true);
  const [showAngles, setShowAngles] = useState(true);
  const [showReflected, setShowReflected] = useState(true);
  const [animateRay, setAnimateRay] = useState(true);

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
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', update);
    };
  }, []);

  // Centre : point d'incidence au milieu, milieu 1 au-dessus, milieu 2 en-dessous
  const cx = dim.w / 2;
  const cy = dim.h / 2;

  // --- Calcul de la réfraction (loi de Snell-Descartes) ---
  const theta1Deg = (theta1 * 180) / Math.PI;

  // Angle critique (si n1 > n2)
  const criticalAngle = useMemo(() => {
    if (n1 > n2) return Math.asin(n2 / n1);
    return null;
  }, [n1, n2]);

  // Angle réfracté (peut être undefined si réflexion totale)
  const refractionData = useMemo(() => {
    const sinTheta2 = (n1 / n2) * Math.sin(theta1);
    if (sinTheta2 > 1) {
      // Réflexion totale interne
      return { theta2: null, totalReflection: true };
    }
    return { theta2: Math.asin(sinTheta2), totalReflection: false };
  }, [n1, n2, theta1]);

  const theta2 = refractionData.theta2;
  const theta2Deg = theta2 !== null ? (theta2 * 180) / Math.PI : null;
  const totalReflection = refractionData.totalReflection;

  // Angle de réflexion = angle d'incidence
  const thetaReflected = theta1;

  // --- Intensités (coefficients de Fresnel simplifiés, moyenne s+p) ---
  const fresnel = useMemo(() => {
    if (totalReflection) return { R: 1, T: 0 };
    const cos1 = Math.cos(theta1);
    const cos2 = Math.cos(theta2 as number);
    const rs = Math.pow((n1 * cos1 - n2 * cos2) / (n1 * cos1 + n2 * cos2), 2);
    const rp = Math.pow((n1 * cos2 - n2 * cos1) / (n1 * cos2 + n2 * cos1), 2);
    const R = (rs + rp) / 2;
    return { R, T: 1 - R };
  }, [n1, n2, theta1, theta2, totalReflection]);

  // --- Animation du rayon (photons se déplaçant le long du rayon) ---
  const [phase, setPhase] = useState(0);
  const rafRef = useRef<number | null>(null);
  useEffect(() => {
    if (!animateRay) return;
    const loop = () => {
      setPhase((p) => (p + 0.012) % 1);
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [animateRay]);

  // --- Drag du rayon incident ---
  const rayLength = 220;
  // Origine du rayon incident = haut-gauche (au-dessus de l'interface, côté milieu 1)
  const incidentOriginX = cx - Math.sin(theta1) * rayLength;
  const incidentOriginY = cy - Math.cos(theta1) * rayLength;

  const handleMouseDown = (e: React.MouseEvent) => {
    const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const dx = mx - incidentOriginX;
    const dy = my - incidentOriginY;
    if (Math.sqrt(dx * dx + dy * dy) < 22) {
      setDragging(true);
      setInteractionCount((c) => c + 1);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!dragging) return;
    const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    // Angle depuis le point d'incidence
    const dx = mx - cx;
    const dy = my - cy;
    // Le rayon arrive du dessus (milieu 1) : dy doit être < 0
    if (dy >= 0) return;
    const newTheta = Math.atan2(-dx, -dy); // angle depuis la normale (-y)
    const clamped = Math.max(-(88 * Math.PI) / 180, Math.min((88 * Math.PI) / 180, newTheta));
    setTheta1(Math.abs(clamped));
  };
  const handleMouseUp = () => setDragging(false);

  const applyPreset = (p: Preset) => {
    setN1Key(p.n1Key);
    setN2Key(p.n2Key);
    setTheta1((p.theta1Deg * Math.PI) / 180);
    setInteractionCount((c) => c + 1);
  };

  const setAngleFromSlider = useCallback((deg: number) => {
    setTheta1((deg * Math.PI) / 180);
  }, []);

  // --- Feedback contextuel ---
  const feedback = useMemo(() => {
    if (interactionCount === 0) {
      return { emoji: '💡', text: 'Glissez la source du rayon pour changer l\'angle d\'incidence.' };
    }
    if (totalReflection) {
      return {
        emoji: '🔥',
        text: `Réflexion totale ! θ₁ = ${theta1Deg.toFixed(0)}° > θc = ${((criticalAngle as number) * 180 / Math.PI).toFixed(1)}°. Toute la lumière est réfléchie.`,
      };
    }
    if (n1 < n2) {
      return {
        emoji: '🌊',
        text: `Milieu moins dense → plus dense. Le rayon se rapproche de la normale (θ₂ = ${theta2Deg?.toFixed(1)}° < θ₁).`,
      };
    }
    if (n1 > n2) {
      return {
        emoji: '🔍',
        text: `Milieu plus dense → moins dense. Le rayon s'éloigne de la normale. θc = ${((criticalAngle as number) * 180 / Math.PI).toFixed(1)}°.`,
      };
    }
    return { emoji: '✨', text: `n₁ = n₂ : le rayon passe sans être dévié.` };
  }, [interactionCount, totalReflection, theta1Deg, criticalAngle, n1, n2, theta2Deg]);

  return (
    <div className="flex h-full bg-[#fefefe] font-sans overflow-hidden select-none text-zinc-900">
      {/* SIDEBAR */}
      <ExperimentSidebar
        title="Réfraction — Snell-Descartes"
        storageKey="refraction"
        defaultWidth={340}
        minWidth={280}
        maxWidth={520}
      >
        <ExperimentSidebar.Section>
          <div className="text-[9px] font-mono font-bold uppercase tracking-[0.25em] opacity-60 mb-1">
            Optique · OPT·01
          </div>
          <p className="text-[11px] opacity-70 leading-relaxed">
            Loi du passage d'un milieu à un autre, angle critique, réflexion totale.
          </p>
          <div className="mt-3 p-3 rounded-lg border border-blue-100 bg-blue-50/60">
            <div className="flex items-start gap-2">
              <span className="text-base leading-none mt-0.5">{feedback.emoji}</span>
              <p className="text-[11px] leading-relaxed text-blue-900">{feedback.text}</p>
            </div>
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Angle d'incidence">
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-[11px] opacity-70">θ₁</label>
              <span className="text-[11px] font-mono" style={{ fontWeight: 700 }}>{theta1Deg.toFixed(1)}°</span>
            </div>
            <input
              type="range"
              min="0"
              max="89"
              step="0.5"
              value={theta1Deg}
              onChange={(e) => setAngleFromSlider(parseFloat(e.target.value))}
              className="w-full accent-[var(--color-primary)]"
            />
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Milieux">
          <div className="space-y-3">
            <div>
              <div className="text-[11px] opacity-70 mb-1.5">Milieu 1 (incident) — n₁ = {n1.toFixed(3)}</div>
              <div className="grid grid-cols-3 gap-1.5">
                {(Object.keys(MATERIALS) as (keyof typeof MATERIALS)[]).map((k) => (
                  <button
                    key={`n1-${k}`}
                    onClick={() => setN1Key(k)}
                    className={`px-2 py-1.5 text-[9px] font-bold uppercase tracking-wider border transition-all ${
                      n1Key === k
                        ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)]'
                        : 'bg-transparent border-[rgba(30,58,95,0.25)] hover:bg-[rgba(30,58,95,0.06)]'
                    }`}
                  >
                    <div>{MATERIALS[k].name}</div>
                    <div className="text-[8px] font-mono opacity-70 mt-0.5">{MATERIALS[k].n.toFixed(2)}</div>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="text-[11px] opacity-70 mb-1.5">Milieu 2 (transmis) — n₂ = {n2.toFixed(3)}</div>
              <div className="grid grid-cols-3 gap-1.5">
                {(Object.keys(MATERIALS) as (keyof typeof MATERIALS)[]).map((k) => (
                  <button
                    key={`n2-${k}`}
                    onClick={() => setN2Key(k)}
                    className={`px-2 py-1.5 text-[9px] font-bold uppercase tracking-wider border transition-all ${
                      n2Key === k
                        ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)]'
                        : 'bg-transparent border-[rgba(30,58,95,0.25)] hover:bg-[rgba(30,58,95,0.06)]'
                    }`}
                  >
                    <div>{MATERIALS[k].name}</div>
                    <div className="text-[8px] font-mono opacity-70 mt-0.5">{MATERIALS[k].n.toFixed(2)}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Affichage">
          <div className="space-y-2">
            {[
              { key: 'n', label: 'Normale', state: showNormal, set: setShowNormal },
              { key: 'a', label: 'Angles', state: showAngles, set: setShowAngles },
              { key: 'r', label: 'Rayon réfléchi', state: showReflected, set: setShowReflected },
              { key: 'an', label: 'Animer les photons', state: animateRay, set: setAnimateRay },
            ].map((opt) => (
              <label key={opt.key} className="flex items-center justify-between text-[11px] cursor-pointer">
                <span>{opt.label}</span>
                <input type="checkbox" checked={opt.state} onChange={(e) => opt.set(e.target.checked)} className="accent-[var(--color-primary)]" />
              </label>
            ))}
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Mesures">
          <div className="space-y-2">
            <Stat label="θ₁ (incidence)" value={`${theta1Deg.toFixed(2)}°`} />
            {totalReflection ? (
              <Stat label="θ₂ (réfracté)" value="—" highlight />
            ) : (
              <Stat label="θ₂ (réfracté)" value={`${theta2Deg?.toFixed(2)}°`} />
            )}
            <Stat label="θ_r (réfléchi)" value={`${theta1Deg.toFixed(2)}°`} />
            {criticalAngle !== null && (
              <Stat label="θc (critique)" value={`${((criticalAngle * 180) / Math.PI).toFixed(2)}°`} />
            )}
            <div className="h-px bg-[rgba(30,58,95,0.18)] my-1"></div>
            <Stat label="Intensité transmise T" value={`${(fresnel.T * 100).toFixed(1)} %`} />
            <Stat label="Intensité réfléchie R" value={`${(fresnel.R * 100).toFixed(1)} %`} highlight={fresnel.R > 0.5} />
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Formules">
          <div className="space-y-3">
            <FormulaBox title="Loi de Snell-Descartes" variant="highlight">
              n₁·sin(θ₁) = n₂·sin(θ₂)
              <div className="mt-2 text-[10px] text-amber-900 font-normal">
                {n1.toFixed(2)} × sin({theta1Deg.toFixed(0)}°) = {(n1 * Math.sin(theta1)).toFixed(3)}<br />
                {!totalReflection && theta2 !== null && (
                  <>
                    {n2.toFixed(2)} × sin({theta2Deg?.toFixed(1)}°) = {(n2 * Math.sin(theta2)).toFixed(3)} ✓
                  </>
                )}
                {totalReflection && <span className="text-red-600 font-bold">⚠ Réflexion totale : sin(θ₂) &gt; 1</span>}
              </div>
            </FormulaBox>

            {criticalAngle !== null && (
              <FormulaBox title="Angle critique" variant="subtle">
                sin(θc) = n₂ / n₁
                <div className="mt-2 text-[10px] text-zinc-600 font-normal">
                  θc = arcsin({n2.toFixed(2)} / {n1.toFixed(2)}) = {((criticalAngle * 180) / Math.PI).toFixed(2)}°
                </div>
              </FormulaBox>
            )}
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Théorie">
          <div className="space-y-3">
            <CollapsibleSection title="Qu'est-ce que l'indice de réfraction ?" icon={BookOpen}>
              <p className="mb-2">
                L'indice <strong>n = c/v</strong> mesure comment la lumière ralentit dans un milieu (c = vitesse dans le vide, v = vitesse dans le milieu).
              </p>
              <ul className="list-disc list-inside space-y-1">
                <li>Vide / air : n ≈ 1 (la lumière va à c)</li>
                <li>Eau : n ≈ 1,33 (ralentit de 33 %)</li>
                <li>Diamant : n ≈ 2,42 (ralentit de 142 %)</li>
              </ul>
            </CollapsibleSection>

            <CollapsibleSection title="Pourquoi ça dévie ?" icon={Lightbulb}>
              <p className="mb-2">
                Une onde qui change de vitesse <strong>doit changer de direction</strong> pour préserver la continuité des fronts d'onde à l'interface (analogie : une voiture qui change de revêtement).
              </p>
              <p>
                De <strong>moins dense → plus dense</strong> : le rayon se rapproche de la normale (θ₂ &lt; θ₁).<br />
                De <strong>plus dense → moins dense</strong> : le rayon s'éloigne de la normale (θ₂ &gt; θ₁).
              </p>
            </CollapsibleSection>

            <CollapsibleSection title="Réflexion totale" icon={Droplet}>
              <p className="mb-2">
                Quand on passe d'un milieu plus dense (n₁) à un moins dense (n₂), si θ₁ dépasse <strong>θc</strong> tel que sin(θc) = n₂/n₁, la loi de Snell n'a pas de solution : <strong>toute la lumière est réfléchie</strong>.
              </p>
              <p className="text-[11px] opacity-60 italic">
                Ce phénomène permet la <strong>fibre optique</strong> : la lumière se propage enfermée dans le cœur par réflexions totales successives.
              </p>
            </CollapsibleSection>
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Scénarios" noDivider>
          <div className="space-y-2">
            {PRESETS.map((p) => (
              <GuidedExample
                key={p.key}
                title={p.title}
                description={p.description}
                icon={p.key === 'diamond' ? Gem : p.key.startsWith('water') ? Droplet : undefined}
                onActivate={() => applyPreset(p)}
              />
            ))}
          </div>
        </ExperimentSidebar.Section>
      </ExperimentSidebar>

      {/* CANVAS */}
      <main
        ref={canvasRef}
        className="flex-1 relative overflow-hidden"
        style={{ cursor: dragging ? 'grabbing' : 'default' }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <RefractionCanvas
          dim={dim}
          cx={cx}
          cy={cy}
          theta1={theta1}
          theta2={theta2}
          thetaReflected={thetaReflected}
          totalReflection={totalReflection}
          criticalAngle={criticalAngle}
          n1={n1}
          n2={n2}
          material1={MATERIALS[n1Key]}
          material2={MATERIALS[n2Key]}
          showNormal={showNormal}
          showAngles={showAngles}
          showReflected={showReflected}
          animateRay={animateRay}
          phase={phase}
          fresnelR={fresnel.R}
          fresnelT={fresnel.T}
          incidentOriginX={incidentOriginX}
          incidentOriginY={incidentOriginY}
          rayLength={rayLength}
        />

        {/* HUD */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-3 bg-white/90 backdrop-blur-md border border-zinc-200 rounded-full px-4 py-2 shadow-sm">
          <span className="text-[10px] font-mono text-zinc-500">
            n₁ = {n1.toFixed(2)} → n₂ = {n2.toFixed(2)}
          </span>
          <div className="h-3 w-px bg-zinc-200"></div>
          <span className="text-[10px] font-mono text-zinc-500">
            θ₁ = {theta1Deg.toFixed(1)}°
          </span>
          <div className="h-3 w-px bg-zinc-200"></div>
          {totalReflection ? (
            <span className="text-[10px] font-bold uppercase tracking-widest text-red-600 animate-pulse">
              Réflexion totale
            </span>
          ) : theta2Deg !== null ? (
            <span className="text-[10px] font-mono text-zinc-500">
              θ₂ = {theta2Deg.toFixed(1)}°
            </span>
          ) : null}
        </div>

        {/* Légende */}
        <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-md border border-zinc-200 rounded-lg px-3 py-2 shadow-sm space-y-1">
          <LegendRow color="#facc15" text="Rayon incident" />
          {!totalReflection && <LegendRow color="#f97316" text={`Rayon réfracté (${(fresnel.T * 100).toFixed(0)}%)`} />}
          {showReflected && <LegendRow color="#dc2626" text={`Rayon réfléchi (${(fresnel.R * 100).toFixed(0)}%)`} />}
          {showNormal && <LegendRow color="#64748b" text="Normale" dashed />}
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

function LegendRow({ color, text, dashed = false }: { color: string; text: string; dashed?: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <svg width="18" height="4">
        <line x1="0" y1="2" x2="18" y2="2" stroke={color} strokeWidth="2" strokeDasharray={dashed ? '3 2' : undefined} />
      </svg>
      <span className="text-[10px] text-zinc-600">{text}</span>
    </div>
  );
}

// ===================== CANVAS =====================

interface RefractionCanvasProps {
  dim: { w: number; h: number };
  cx: number;
  cy: number;
  theta1: number;
  theta2: number | null;
  thetaReflected: number;
  totalReflection: boolean;
  criticalAngle: number | null;
  n1: number;
  n2: number;
  material1: Material;
  material2: Material;
  showNormal: boolean;
  showAngles: boolean;
  showReflected: boolean;
  animateRay: boolean;
  phase: number;
  fresnelR: number;
  fresnelT: number;
  incidentOriginX: number;
  incidentOriginY: number;
  rayLength: number;
}

function RefractionCanvas(p: RefractionCanvasProps) {
  const {
    dim, cx, cy, theta1, theta2, thetaReflected, totalReflection,
    n1, n2, material1, material2,
    showNormal, showAngles, showReflected, animateRay, phase,
    fresnelR, fresnelT, incidentOriginX, incidentOriginY, rayLength,
  } = p;

  const theta1Deg = (theta1 * 180) / Math.PI;
  const theta2Deg = theta2 !== null ? (theta2 * 180) / Math.PI : null;

  // Points clés des rayons
  const incidentEndX = cx;
  const incidentEndY = cy;

  // Rayon réfracté (dans milieu 2, vers le bas)
  const refractedEndX = theta2 !== null ? cx + Math.sin(theta2) * rayLength : cx;
  const refractedEndY = theta2 !== null ? cy + Math.cos(theta2) * rayLength : cy;

  // Rayon réfléchi (dans milieu 1, même angle opposé)
  const reflectedEndX = cx + Math.sin(thetaReflected) * rayLength;
  const reflectedEndY = cy - Math.cos(thetaReflected) * rayLength;

  return (
    <svg width="100%" height="100%" className="absolute inset-0 pointer-events-none">
      <defs>
        {/* Gradients pour les milieux */}
        <linearGradient id="med1-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={material1.color} stopOpacity="0.6" />
          <stop offset="100%" stopColor={material1.color} stopOpacity="0.95" />
        </linearGradient>
        <linearGradient id="med2-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={material2.color} stopOpacity="0.95" />
          <stop offset="100%" stopColor={material2.color} stopOpacity="0.7" />
        </linearGradient>

        {/* Glow sur le rayon */}
        <filter id="ray-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.5" result="glow" />
          <feMerge><feMergeNode in="glow" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>

        <filter id="strong-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" result="glow" />
          <feMerge><feMergeNode in="glow" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>

        {/* Marker flèches */}
        <marker id="arr-yellow" markerWidth="8" markerHeight="8" refX="5" refY="4" orient="auto">
          <polygon points="0 0, 8 4, 0 8" fill="#facc15" />
        </marker>
        <marker id="arr-orange" markerWidth="8" markerHeight="8" refX="5" refY="4" orient="auto">
          <polygon points="0 0, 8 4, 0 8" fill="#f97316" />
        </marker>
        <marker id="arr-red" markerWidth="8" markerHeight="8" refX="5" refY="4" orient="auto">
          <polygon points="0 0, 8 4, 0 8" fill="#dc2626" />
        </marker>

        {/* Pattern ondulé pour l'eau */}
        <pattern id="water-wave" width="20" height="4" patternUnits="userSpaceOnUse">
          <path d="M 0 2 Q 5 0 10 2 T 20 2" fill="none" stroke="#5b8cb3" strokeWidth="0.5" opacity="0.3" />
        </pattern>
      </defs>

      {/* Milieu 1 (en haut) */}
      <rect x="0" y="0" width="100%" height={cy} fill="url(#med1-grad)" />

      {/* Milieu 2 (en bas) */}
      <rect x="0" y={cy} width="100%" height={dim.h - cy} fill="url(#med2-grad)" />
      {material2.name === 'Eau' && (
        <rect x="0" y={cy} width="100%" height={dim.h - cy} fill="url(#water-wave)" />
      )}

      {/* Interface avec léger éclat */}
      <line x1="0" y1={cy} x2="100%" y2={cy} stroke="#4a5366" strokeWidth="1.5" opacity="0.6" />
      <line x1="0" y1={cy - 1} x2="100%" y2={cy - 1} stroke="rgba(255,255,255,0.5)" strokeWidth="1" />

      {/* Labels milieux */}
      <text x={20} y={24} className="text-[11px] font-mono font-bold" fill="#1a1f2a">
        Milieu 1 — {material1.name} ({material1.description})
      </text>
      <text x={20} y={dim.h - 14} className="text-[11px] font-mono font-bold" fill="#1a1f2a">
        Milieu 2 — {material2.name} ({material2.description})
      </text>

      {/* Normale (pointillée, verticale au point d'incidence) */}
      {showNormal && (
        <g opacity="0.55">
          <line x1={cx} y1={cy - rayLength * 1.1} x2={cx} y2={cy + rayLength * 1.1} stroke="#64748b" strokeWidth="1.5" strokeDasharray="4 3" />
          <text x={cx + 6} y={cy - rayLength * 1.05} className="text-[10px] font-mono" fill="#64748b">
            Normale
          </text>
        </g>
      )}

      {/* Zone d'angle critique (si n1 > n2) */}
      {p.criticalAngle !== null && !totalReflection && (
        <g opacity="0.2">
          <path
            d={`M ${cx} ${cy} L ${cx + Math.sin(p.criticalAngle) * rayLength * 0.9} ${cy - Math.cos(p.criticalAngle) * rayLength * 0.9} A ${rayLength * 0.9} ${rayLength * 0.9} 0 0 0 ${cx - Math.sin(p.criticalAngle) * rayLength * 0.9} ${cy - Math.cos(p.criticalAngle) * rayLength * 0.9} Z`}
            fill="#dc2626"
          />
        </g>
      )}

      {/* Rayon incident */}
      <g filter="url(#ray-glow)">
        <line
          x1={incidentOriginX}
          y1={incidentOriginY}
          x2={incidentEndX}
          y2={incidentEndY}
          stroke="#facc15"
          strokeWidth="3"
          markerEnd="url(#arr-yellow)"
        />
      </g>

      {/* Rayon réfracté */}
      {!totalReflection && theta2 !== null && (
        <g filter="url(#ray-glow)">
          <line
            x1={incidentEndX}
            y1={incidentEndY}
            x2={refractedEndX}
            y2={refractedEndY}
            stroke="#f97316"
            strokeWidth="2.5"
            markerEnd="url(#arr-orange)"
            opacity={Math.max(0.3, fresnelT)}
          />
        </g>
      )}

      {/* Rayon réfléchi */}
      {showReflected && (
        <g filter={totalReflection ? 'url(#strong-glow)' : undefined}>
          <line
            x1={incidentEndX}
            y1={incidentEndY}
            x2={reflectedEndX}
            y2={reflectedEndY}
            stroke="#dc2626"
            strokeWidth={totalReflection ? 3 : 2}
            markerEnd="url(#arr-red)"
            opacity={totalReflection ? 1 : Math.max(0.3, fresnelR)}
          />
        </g>
      )}

      {/* Photons animés (incident) */}
      {animateRay && Array.from({ length: 3 }).map((_, i) => {
        const t = (phase + i / 3) % 1;
        const px = incidentOriginX + (incidentEndX - incidentOriginX) * t;
        const py = incidentOriginY + (incidentEndY - incidentOriginY) * t;
        return <circle key={`pi-${i}`} cx={px} cy={py} r="3" fill="#fffbe6" opacity="0.9" filter="url(#ray-glow)" />;
      })}

      {/* Photons animés (réfracté) */}
      {animateRay && !totalReflection && theta2 !== null && Array.from({ length: 3 }).map((_, i) => {
        const t = (phase + i / 3) % 1;
        const px = incidentEndX + (refractedEndX - incidentEndX) * t;
        const py = incidentEndY + (refractedEndY - incidentEndY) * t;
        return <circle key={`pr-${i}`} cx={px} cy={py} r="2.5" fill="#ffedd5" opacity={fresnelT} filter="url(#ray-glow)" />;
      })}

      {/* Photons animés (réfléchi) — toujours si réflexion totale */}
      {animateRay && showReflected && Array.from({ length: 3 }).map((_, i) => {
        const t = (phase + i / 3) % 1;
        const px = incidentEndX + (reflectedEndX - incidentEndX) * t;
        const py = incidentEndY + (reflectedEndY - incidentEndY) * t;
        return <circle key={`pref-${i}`} cx={px} cy={py} r="2.5" fill="#fecaca" opacity={totalReflection ? 1 : fresnelR} filter="url(#ray-glow)" />;
      })}

      {/* Arcs d'angles */}
      {showAngles && (
        <g>
          {/* θ₁ — au-dessus de l'interface */}
          <path
            d={`M ${cx} ${cy - 40} A 40 40 0 0 0 ${cx - Math.sin(theta1) * 40} ${cy - Math.cos(theta1) * 40}`}
            stroke="#eab308"
            strokeWidth="1.8"
            fill="none"
          />
          <text
            x={cx - Math.sin(theta1 / 2) * 52}
            y={cy - Math.cos(theta1 / 2) * 52 + 3}
            textAnchor="middle"
            className="text-[11px] font-mono font-bold"
            fill="#a16207"
          >
            θ₁ = {theta1Deg.toFixed(0)}°
          </text>

          {/* θ₂ — en-dessous de l'interface */}
          {!totalReflection && theta2 !== null && (
            <>
              <path
                d={`M ${cx} ${cy + 40} A 40 40 0 0 1 ${cx + Math.sin(theta2) * 40} ${cy + Math.cos(theta2) * 40}`}
                stroke="#ea580c"
                strokeWidth="1.8"
                fill="none"
              />
              <text
                x={cx + Math.sin(theta2 / 2) * 55}
                y={cy + Math.cos(theta2 / 2) * 55 + 3}
                textAnchor="middle"
                className="text-[11px] font-mono font-bold"
                fill="#c2410c"
              >
                θ₂ = {theta2Deg?.toFixed(0)}°
              </text>
            </>
          )}

          {/* θ_r (réfléchi) — au-dessus de l'interface, à droite */}
          {showReflected && (
            <>
              <path
                d={`M ${cx + Math.sin(thetaReflected) * 28} ${cy - Math.cos(thetaReflected) * 28} A 28 28 0 0 0 ${cx} ${cy - 28}`}
                stroke="#dc2626"
                strokeWidth="1.5"
                fill="none"
                opacity="0.7"
              />
            </>
          )}
        </g>
      )}

      {/* Source du rayon (drag handle) */}
      <g className="pointer-events-auto">
        <circle cx={incidentOriginX} cy={incidentOriginY} r="12" fill="white" stroke="#eab308" strokeWidth="2" style={{ cursor: 'grab' }} />
        <circle cx={incidentOriginX} cy={incidentOriginY} r="5" fill="#facc15" />
        <circle cx={incidentOriginX} cy={incidentOriginY} r="8" fill="none" stroke="#fffbe6" strokeWidth="1" opacity="0.6" />
        <text
          x={incidentOriginX}
          y={incidentOriginY + 25}
          textAnchor="middle"
          className="text-[9px] font-mono font-bold"
          fill="#a16207"
        >
          Source
        </text>
      </g>

      {/* Point d'incidence */}
      <circle cx={cx} cy={cy} r="3" fill="#1a1f2a" />

      {/* Indicateur de réflexion totale */}
      {totalReflection && (
        <g>
          <rect
            x={cx + 40}
            y={cy - 20}
            width="180"
            height="34"
            rx="6"
            fill="rgba(220, 38, 38, 0.1)"
            stroke="#dc2626"
            strokeWidth="1.5"
          />
          <text
            x={cx + 130}
            y={cy + 1}
            textAnchor="middle"
            className="text-[11px] font-bold uppercase tracking-wider"
            fill="#dc2626"
          >
            🔥 Réflexion totale
          </text>
        </g>
      )}
    </svg>
  );
}
