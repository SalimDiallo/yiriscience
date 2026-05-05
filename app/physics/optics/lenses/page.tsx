'use client';

import ExperimentSidebar from '@/components/ExperimentSidebar';
import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import FormulaBox from '@/components/pedagogy/FormulaBox';
import GuidedExample from '@/components/pedagogy/GuidedExample';
import { BookOpen, Camera, Eye, Lightbulb, Microscope, Moon } from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';

type LensType = 'converging' | 'diverging';

type Preset = {
  key: string;
  title: string;
  description: string;
  type: LensType;
  f: number; // focale (m)
  objDist: number; // distance objet (m, positive)
  objHeight: number; // hauteur objet (m)
};

const PRESETS: Preset[] = [
  { key: 'camera', title: 'Appareil photo', description: 'Objet lointain → image réelle réduite près du foyer F\'', type: 'converging', f: 0.5, objDist: 3.5, objHeight: 1.0 },
  { key: 'projector', title: 'Projecteur', description: 'Objet entre F et 2F → image réelle agrandie', type: 'converging', f: 0.8, objDist: 1.2, objHeight: 0.5 },
  { key: 'magnifier', title: 'Loupe', description: 'Objet entre lentille et F → image virtuelle agrandie', type: 'converging', f: 1.0, objDist: 0.5, objHeight: 0.4 },
  { key: 'diverging', title: 'Lentille divergente', description: 'Image toujours virtuelle, droite et réduite', type: 'diverging', f: 1.0, objDist: 2.0, objHeight: 1.0 },
];

export default function LensesPage() {
  const [lensType, setLensType] = useState<LensType>('converging');
  const [f, setF] = useState(0.8); // focale en mètres (positive pour converging, |f| pour diverging)
  const [objDist, setObjDist] = useState(1.5); // distance objet (m, >0)
  const [objHeight, setObjHeight] = useState(0.6); // hauteur objet (m)
  const [dragging, setDragging] = useState<'obj' | null>(null);
  const [interactionCount, setInteractionCount] = useState(0);

  const [showRays, setShowRays] = useState(true);
  const [showFoci, setShowFoci] = useState(true);
  const [showVirtualRays, setShowVirtualRays] = useState(true);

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

  // Axe optique = ligne horizontale au milieu, lentille au centre
  const lensX = dim.w / 2;
  const axisY = dim.h / 2;

  // Échelle adaptative
  const PX_PER_M = useMemo(() => {
    const maxExtent = Math.max(objDist, Math.abs(f), 2) * 1.6;
    const widthFactor = (dim.w / 2 - 60) / maxExtent;
    return Math.max(40, Math.min(widthFactor, 200));
  }, [objDist, f, dim.w]);

  // --- Conjugaison : 1/p' - 1/p = 1/f (convention : p < 0 pour objet à gauche) ---
  // On prend p = -objDist (à gauche), f_eff = f (>0 converging, <0 diverging)
  const fEff = lensType === 'converging' ? f : -f;
  const p = -objDist; // position de l'objet
  // 1/p' = 1/p + 1/f
  const imageData = useMemo(() => {
    const invP = 1 / p;
    const invF = 1 / fEff;
    const invPp = invP + invF;
    if (Math.abs(invPp) < 1e-6) {
      // Image à l'infini
      return { pPrime: Infinity, hPrime: 0, gamma: 0, isReal: false, atInfinity: true };
    }
    const pPrime = 1 / invPp;
    const gamma = pPrime / p; // grandissement
    const hPrime = gamma * objHeight;
    const isReal = pPrime > 0; // image à droite → réelle pour converging
    return { pPrime, hPrime, gamma, isReal, atInfinity: false };
  }, [p, fEff, objHeight]);

  // --- Drag de l'objet ---
  const objX = lensX + p * PX_PER_M;
  const objTopY = axisY - objHeight * PX_PER_M;
  const handleMouseDown = (e: React.MouseEvent) => {
    const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const dx = mx - objX;
    const dy = my - objTopY;
    if (Math.sqrt(dx * dx + dy * dy) < 20) {
      setDragging('obj');
      setInteractionCount((c) => c + 1);
    }
  };
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!dragging) return;
    const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const newPm = (mx - lensX) / PX_PER_M;
    if (newPm >= -0.1) return; // objet doit rester à gauche
    const newH = (axisY - my) / PX_PER_M;
    setObjDist(Math.max(0.2, Math.min(10, -newPm)));
    setObjHeight(Math.max(0.05, Math.min(3, Math.abs(newH))));
  };
  const handleMouseUp = () => setDragging(null);

  const applyPreset = (pr: Preset) => {
    setLensType(pr.type);
    setF(pr.f);
    setObjDist(pr.objDist);
    setObjHeight(pr.objHeight);
    setInteractionCount((c) => c + 1);
  };

  // --- Feedback contextuel ---
  const feedback = useMemo(() => {
    if (interactionCount === 0) {
      return { emoji: '🔬', text: 'Glissez le sommet de la flèche objet pour changer sa position et sa taille.' };
    }
    if (imageData.atInfinity) {
      return { emoji: '♾️', text: 'Objet au foyer objet F : l\'image se forme à l\'infini !' };
    }
    if (lensType === 'diverging') {
      return { emoji: '🔍', text: `Lentille divergente : image toujours virtuelle, droite et réduite (γ = ${imageData.gamma.toFixed(2)}).` };
    }
    if (!imageData.isReal) {
      return { emoji: '👁️', text: `Objet entre lentille et F : image virtuelle, droite, agrandie (γ = ${imageData.gamma.toFixed(2)}). Mode loupe !` };
    }
    if (imageData.isReal && Math.abs(imageData.gamma) < 1) {
      return { emoji: '📸', text: `Objet au-delà de 2F : image réelle, inversée, réduite (γ = ${imageData.gamma.toFixed(2)}). Mode appareil photo.` };
    }
    if (imageData.isReal && Math.abs(imageData.gamma) > 1) {
      return { emoji: '🎬', text: `Objet entre F et 2F : image réelle, inversée, agrandie (γ = ${imageData.gamma.toFixed(2)}). Mode projecteur.` };
    }
    return { emoji: '✨', text: `Image réelle (γ = ${imageData.gamma.toFixed(2)}).` };
  }, [interactionCount, imageData, lensType]);

  // --- Points pour le tracé des rayons caractéristiques ---
  // 3 rayons : parallèle, centre, passant par F (objet)
  // Objet : (p, objHeight) en coordonnées mètres
  // Lentille : x=0
  // Foyer objet F : (-|f|, 0) pour converging, ou (+|f|, 0) pour diverging
  // Foyer image F' : (+|f|, 0) pour converging, ou (-|f|, 0) pour diverging

  return (
    <div className="flex h-full bg-[#fefefe] font-sans overflow-hidden select-none text-zinc-900">
      <ExperimentSidebar
        title="Lentilles Minces"
        storageKey="lenses"
        defaultWidth={340}
        minWidth={280}
        maxWidth={520}
      >
        <ExperimentSidebar.Section>
          <div className="text-[9px] font-mono font-bold uppercase tracking-[0.25em] opacity-60 mb-1">
            Optique · OPT·02
          </div>
          <p className="text-[11px] opacity-70 leading-relaxed">
            Formation d'images, conjugaison, grandissement.
          </p>
          <div className="mt-3 p-3 rounded-lg border border-blue-100 bg-blue-50/60">
            <div className="flex items-start gap-2">
              <span className="text-base leading-none mt-0.5">{feedback.emoji}</span>
              <p className="text-[11px] leading-relaxed text-blue-900">{feedback.text}</p>
            </div>
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Type de lentille">
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setLensType('converging')}
              className={`px-3 py-2 text-[10px] font-bold uppercase tracking-wider border transition-all ${
                lensType === 'converging' ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)]' : 'bg-transparent border-[rgba(30,58,95,0.25)] hover:bg-[rgba(30,58,95,0.06)]'
              }`}
            >
              Convergente
            </button>
            <button
              onClick={() => setLensType('diverging')}
              className={`px-3 py-2 text-[10px] font-bold uppercase tracking-wider border transition-all ${
                lensType === 'diverging' ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)]' : 'bg-transparent border-[rgba(30,58,95,0.25)] hover:bg-[rgba(30,58,95,0.06)]'
              }`}
            >
              Divergente
            </button>
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Paramètres">
          <div className="space-y-3">
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-[11px] opacity-70">Focale |f|</label>
                <span className="text-[11px] font-mono" style={{ fontWeight: 700 }}>{lensType === 'diverging' ? '-' : ''}{f.toFixed(2)} m</span>
              </div>
              <input type="range" min="0.2" max="3" step="0.05" value={f} onChange={(e) => setF(parseFloat(e.target.value))} className="w-full accent-[var(--color-primary)]" />
            </div>
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-[11px] opacity-70">Distance objet (|p|)</label>
                <span className="text-[11px] font-mono" style={{ fontWeight: 700 }}>{objDist.toFixed(2)} m</span>
              </div>
              <input type="range" min="0.2" max="8" step="0.05" value={objDist} onChange={(e) => setObjDist(parseFloat(e.target.value))} className="w-full accent-[var(--color-primary)]" />
            </div>
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-[11px] opacity-70">Hauteur objet (h)</label>
                <span className="text-[11px] font-mono" style={{ fontWeight: 700 }}>{objHeight.toFixed(2)} m</span>
              </div>
              <input type="range" min="0.1" max="2" step="0.05" value={objHeight} onChange={(e) => setObjHeight(parseFloat(e.target.value))} className="w-full accent-[var(--color-primary)]" />
            </div>
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Affichage">
          <div className="space-y-2">
            {[
              { key: 'r', label: 'Rayons caractéristiques', state: showRays, set: setShowRays },
              { key: 'f', label: 'Foyers F et F\'', state: showFoci, set: setShowFoci },
              { key: 'v', label: 'Prolongements virtuels', state: showVirtualRays, set: setShowVirtualRays },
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
            <Stat label="p (objet)" value={`${p.toFixed(2)} m`} />
            <Stat label="f (focale)" value={`${fEff.toFixed(2)} m`} />
            <div className="h-px bg-[rgba(30,58,95,0.18)] my-1"></div>
            {imageData.atInfinity ? (
              <Stat label="p' (image)" value="∞" highlight />
            ) : (
              <>
                <Stat label="p' (image)" value={`${imageData.pPrime.toFixed(2)} m`} highlight />
                <Stat label="h' (hauteur image)" value={`${imageData.hPrime.toFixed(2)} m`} />
                <Stat label="γ (grandissement)" value={`${imageData.gamma.toFixed(3)}`} highlight={Math.abs(imageData.gamma) > 1} />
                <Stat
                  label="Nature"
                  value={imageData.isReal ? (imageData.gamma < 0 ? 'Réelle, inversée' : 'Réelle, droite') : (imageData.gamma > 0 ? 'Virtuelle, droite' : 'Virtuelle, inv.')}
                />
              </>
            )}
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Formules">
          <div className="space-y-3">
            <FormulaBox title="Relation de conjugaison" variant="highlight">
              1/p' - 1/p = 1/f
              <div className="mt-2 text-[10px] text-amber-900 font-normal">
                1/p' = 1/({p.toFixed(2)}) + 1/({fEff.toFixed(2)}) = {(1 / p + 1 / fEff).toFixed(3)}<br />
                p' = {imageData.atInfinity ? '∞' : imageData.pPrime.toFixed(3) + ' m'}
              </div>
            </FormulaBox>

            <FormulaBox title="Grandissement" variant="subtle">
              γ = p' / p = h' / h
              <div className="mt-2 text-[10px] text-zinc-600 font-normal">
                |γ| &gt; 1 → agrandie<br />
                |γ| &lt; 1 → réduite<br />
                γ &lt; 0 → inversée
              </div>
            </FormulaBox>
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Théorie">
          <div className="space-y-3">
            <CollapsibleSection title="Conventions de signe" icon={BookOpen}>
              <p className="mb-2">
                On oriente l'axe optique dans le sens de propagation (gauche → droite).
              </p>
              <ul className="list-disc list-inside space-y-1">
                <li><strong>p</strong> &lt; 0 : objet réel (à gauche)</li>
                <li><strong>p'</strong> &gt; 0 : image réelle (à droite)</li>
                <li><strong>p'</strong> &lt; 0 : image virtuelle (à gauche)</li>
                <li><strong>f</strong> &gt; 0 : lentille convergente</li>
                <li><strong>f</strong> &lt; 0 : lentille divergente</li>
              </ul>
            </CollapsibleSection>

            <CollapsibleSection title="Les 3 rayons caractéristiques" icon={Lightbulb}>
              <ol className="list-decimal list-inside space-y-1.5">
                <li><strong>Parallèle → F'</strong> : tout rayon parallèle à l'axe ressort en passant par le foyer image</li>
                <li><strong>Centre</strong> : le rayon passant par le centre optique n'est pas dévié</li>
                <li><strong>F → parallèle</strong> : un rayon passant par le foyer objet ressort parallèle à l'axe</li>
              </ol>
              <p className="text-[11px] opacity-60 italic mt-2">
                Deux rayons suffisent pour construire l'image. Le troisième sert de vérification.
              </p>
            </CollapsibleSection>

            <CollapsibleSection title="Cas particuliers" icon={Eye}>
              <div className="space-y-1.5">
                <div><strong>Objet à l'infini (p → -∞)</strong> : image au foyer F'</div>
                <div><strong>Objet à 2F</strong> : image à 2F' (γ = -1, taille réelle inversée)</div>
                <div><strong>Objet en F</strong> : image à l'infini (lumière parallèle en sortie)</div>
                <div><strong>Objet entre F et lentille</strong> : image virtuelle agrandie (loupe)</div>
              </div>
            </CollapsibleSection>
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Scénarios" noDivider>
          <div className="space-y-2">
            {PRESETS.map((pr) => (
              <GuidedExample
                key={pr.key}
                title={pr.title}
                description={pr.description}
                icon={pr.key === 'camera' ? Camera : pr.key === 'magnifier' ? Microscope : pr.key === 'diverging' ? Moon : undefined}
                onActivate={() => applyPreset(pr)}
              />
            ))}
          </div>
        </ExperimentSidebar.Section>
      </ExperimentSidebar>

      <main
        ref={canvasRef}
        className="flex-1 relative overflow-hidden"
        style={{ cursor: dragging ? 'grabbing' : 'default' }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <LensesCanvas
          dim={dim}
          lensX={lensX}
          axisY={axisY}
          PX_PER_M={PX_PER_M}
          lensType={lensType}
          fEff={fEff}
          p={p}
          objHeight={objHeight}
          imageData={imageData}
          showRays={showRays}
          showFoci={showFoci}
          showVirtualRays={showVirtualRays}
          dragging={dragging !== null}
        />

        <div className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-3 bg-white/90 backdrop-blur-md border border-zinc-200 rounded-full px-4 py-2 shadow-sm">
          <span className="text-[10px] font-mono text-zinc-500">
            {lensType === 'converging' ? 'Convergente' : 'Divergente'} · f = {fEff.toFixed(2)} m
          </span>
          <div className="h-3 w-px bg-zinc-200"></div>
          <span className="text-[10px] font-mono text-zinc-500">
            p = {p.toFixed(2)} m · h = {objHeight.toFixed(2)} m
          </span>
          <div className="h-3 w-px bg-zinc-200"></div>
          <span className="text-[10px] font-bold" style={{ color: imageData.isReal ? '#059669' : '#9333ea' }}>
            {imageData.atInfinity ? 'Image à ∞' : imageData.isReal ? 'Image réelle' : 'Image virtuelle'}
          </span>
        </div>

        <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-md border border-zinc-200 rounded-lg px-3 py-2 shadow-sm space-y-1">
          <LegendRow color="#2563eb" text="Rayon parallèle" />
          <LegendRow color="#dc2626" text="Rayon par le centre" />
          <LegendRow color="#059669" text="Rayon par F" />
          {showVirtualRays && <LegendRow color="#9333ea" text="Prolongement virtuel" dashed />}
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

interface LensesCanvasProps {
  dim: { w: number; h: number };
  lensX: number;
  axisY: number;
  PX_PER_M: number;
  lensType: LensType;
  fEff: number;
  p: number;
  objHeight: number;
  imageData: { pPrime: number; hPrime: number; gamma: number; isReal: boolean; atInfinity: boolean };
  showRays: boolean;
  showFoci: boolean;
  showVirtualRays: boolean;
  dragging: boolean;
}

function LensesCanvas(props: LensesCanvasProps) {
  const { dim, lensX, axisY, PX_PER_M, lensType, fEff, p, objHeight, imageData, showRays, showFoci, showVirtualRays, dragging } = props;

  // Conversions m → px
  const mToX = (xm: number) => lensX + xm * PX_PER_M;
  const mToY = (ym: number) => axisY - ym * PX_PER_M;

  // Positions clés (en mètres sur l'axe)
  const F_obj = -Math.abs(fEff) * (lensType === 'converging' ? 1 : 1); // F toujours du côté des incident pour converging
  // Plus rigoureusement : pour convention p<0 à gauche, F = -|f| (à gauche) pour converging, et F = +|f| pour diverging
  const Fx = lensType === 'converging' ? -Math.abs(fEff) : Math.abs(fEff);
  const Fpx = lensType === 'converging' ? Math.abs(fEff) : -Math.abs(fEff);

  // Objet : sommet en (p, objHeight)
  const objTipX = mToX(p);
  const objTipY = mToY(objHeight);
  const objBaseX = mToX(p);
  const objBaseY = axisY;

  // Image : sommet en (p', h')
  const imgTipX = imageData.atInfinity ? 0 : mToX(imageData.pPrime);
  const imgTipY = imageData.atInfinity ? 0 : mToY(imageData.hPrime);
  const imgBaseX = imgTipX;
  const imgBaseY = axisY;

  // === Rayons caractéristiques ===
  // R1 : parallèle à l'axe, puis passe par F'
  const r1Start = { x: objTipX, y: objTipY };
  const r1Lens = { x: lensX, y: objTipY };
  // Après la lentille : passe par F' (Fpx, 0)
  const r1Fpx = mToX(Fpx);
  const r1Fpy = axisY;
  // Direction après la lentille : (r1Fpx, r1Fpy) depuis r1Lens
  const r1Dir = {
    dx: r1Fpx - lensX,
    dy: r1Fpy - r1Lens.y,
  };
  // Pour converging image réelle, prolonger vers la droite jusqu'à l'image
  // Pour diverging, le rayon "semble provenir" de F' (à gauche) : on dessine le rayon réel divergent à droite
  let r1EndX: number, r1EndY: number;
  if (lensType === 'converging') {
    if (imageData.isReal && !imageData.atInfinity) {
      r1EndX = imgTipX;
      r1EndY = imgTipY;
    } else {
      // Image virtuelle : rayon continue tout droit à droite
      const far = dim.w;
      const t = (far - lensX) / r1Dir.dx;
      r1EndX = lensX + r1Dir.dx * t;
      r1EndY = r1Lens.y + r1Dir.dy * t;
    }
  } else {
    // diverging : rayon diverge (semble venir de F' à gauche)
    // direction : opposée à (F'→lens), càd (lens - F') normalisée
    const divDx = lensX - mToX(Fpx);
    const divDy = r1Lens.y - axisY;
    const far = dim.w;
    const t = (far - lensX) / (divDx || 1);
    r1EndX = lensX + divDx * t;
    r1EndY = r1Lens.y + divDy * t;
  }

  // R2 : par le centre optique (non dévié)
  const r2Start = { x: objTipX, y: objTipY };
  const r2End = { x: dim.w, y: objTipY + ((dim.w - objTipX) / (lensX - objTipX)) * (axisY - objTipY) };

  // R3 : par le foyer objet F, puis parallèle à l'axe
  // Pour converging : F en (Fx, 0) = (-|f|, 0). Rayon : objTip → F → lens (parallèle à l'axe après)
  const r3Start = { x: objTipX, y: objTipY };
  const FxPx = mToX(Fx);
  // Direction objTip → F, puis on trouve y à x=lensX
  let r3LensY: number;
  if (lensType === 'converging') {
    const slope = (axisY - objTipY) / (FxPx - objTipX);
    r3LensY = objTipY + slope * (lensX - objTipX);
  } else {
    // Diverging : le rayon qui se dirige vers F' (derrière la lentille) en ressort parallèle
    // F' est à gauche (FxPx pour diverging est à droite, mais Fpx est à gauche)
    // Pour diverging, le 3e rayon : se dirige vers F' (à -|f|, donc x = mToX(-|f|) = mToX(Fpx))
    const targetX = mToX(Fpx); // Fpx < 0 pour diverging
    const slope = (axisY - objTipY) / (targetX - objTipX);
    r3LensY = objTipY + slope * (lensX - objTipX);
  }
  const r3Lens = { x: lensX, y: r3LensY };
  // Après la lentille : parallèle à l'axe (y = r3LensY)
  let r3EndX: number, r3EndY: number;
  if (lensType === 'converging' && imageData.isReal && !imageData.atInfinity) {
    r3EndX = imgTipX;
    r3EndY = imgTipY;
  } else {
    r3EndX = dim.w;
    r3EndY = r3LensY;
  }

  return (
    <svg width="100%" height="100%" className="absolute inset-0 pointer-events-none">
      <defs>
        {/* Fond gradient type laboratoire */}
        <linearGradient id="lab-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f5f9fc" />
          <stop offset="50%" stopColor="#ebf2f8" />
          <stop offset="100%" stopColor="#dde6ef" />
        </linearGradient>

        {/* Lentille gradient (verre) */}
        <radialGradient id="lens-glass-conv" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(59, 130, 246, 0.15)" />
          <stop offset="50%" stopColor="rgba(59, 130, 246, 0.3)" />
          <stop offset="100%" stopColor="rgba(30, 64, 175, 0.5)" />
        </radialGradient>
        <radialGradient id="lens-glass-div" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(168, 85, 247, 0.15)" />
          <stop offset="50%" stopColor="rgba(147, 51, 234, 0.3)" />
          <stop offset="100%" stopColor="rgba(107, 33, 168, 0.5)" />
        </radialGradient>

        {/* Glow rayon */}
        <filter id="ray-glow-lens" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.5" result="glow" />
          <feMerge><feMergeNode in="glow" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>

        <marker id="arr-obj" markerWidth="10" markerHeight="10" refX="6" refY="5" orient="auto">
          <polygon points="0 0, 10 5, 0 10" fill="#dc2626" />
        </marker>
        <marker id="arr-img" markerWidth="10" markerHeight="10" refX="6" refY="5" orient="auto">
          <polygon points="0 0, 10 5, 0 10" fill="#059669" />
        </marker>

        <pattern id="grid-lens" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#c8d0dc" strokeWidth="0.5" opacity="0.35" />
        </pattern>
      </defs>

      <rect width="100%" height="100%" fill="url(#lab-bg)" />
      <rect width="100%" height="100%" fill="url(#grid-lens)" opacity="0.5" />

      {/* Axe optique */}
      <line x1="0" y1={axisY} x2="100%" y2={axisY} stroke="#64748b" strokeWidth="1" opacity="0.5" strokeDasharray="6 4" />
      <text x={dim.w - 14} y={axisY - 6} textAnchor="end" className="text-[9px] font-mono" fill="#64748b">
        axe optique
      </text>

      {/* Graduations sur l'axe optique */}
      {Array.from({ length: 20 }).map((_, i) => {
        const xm = (i - 10) * 0.5;
        const xp = mToX(xm);
        if (xp < 20 || xp > dim.w - 20) return null;
        return (
          <g key={`tick-${i}`} opacity="0.3">
            <line x1={xp} y1={axisY - 4} x2={xp} y2={axisY + 4} stroke="#64748b" strokeWidth="1" />
            {xm !== 0 && (
              <text x={xp} y={axisY + 18} textAnchor="middle" className="text-[8px] font-mono" fill="#64748b">
                {xm}m
              </text>
            )}
          </g>
        );
      })}

      {/* Foyers F et F' */}
      {showFoci && (
        <g>
          {/* F (objet) */}
          <circle cx={mToX(Fx)} cy={axisY} r="4" fill="#dc2626" />
          <text x={mToX(Fx)} y={axisY + 20} textAnchor="middle" className="text-[10px] font-mono font-bold" fill="#dc2626">F</text>

          {/* F' (image) */}
          <circle cx={mToX(Fpx)} cy={axisY} r="4" fill="#059669" />
          <text x={mToX(Fpx)} y={axisY + 20} textAnchor="middle" className="text-[10px] font-mono font-bold" fill="#059669">F'</text>

          {/* 2F et 2F' (repères visuels pour la pédagogie converging) */}
          {lensType === 'converging' && (
            <>
              <circle cx={mToX(2 * Fx)} cy={axisY} r="2.5" fill="#dc2626" opacity="0.5" />
              <text x={mToX(2 * Fx)} y={axisY + 20} textAnchor="middle" className="text-[9px] font-mono" fill="#dc2626" opacity="0.7">2F</text>
              <circle cx={mToX(2 * Fpx)} cy={axisY} r="2.5" fill="#059669" opacity="0.5" />
              <text x={mToX(2 * Fpx)} y={axisY + 20} textAnchor="middle" className="text-[9px] font-mono" fill="#059669" opacity="0.7">2F'</text>
            </>
          )}
        </g>
      )}

      {/* Lentille */}
      <g>
        {lensType === 'converging' ? (
          // Lentille biconvexe (forme lentille)
          <ellipse cx={lensX} cy={axisY} rx={14} ry={dim.h * 0.32} fill="url(#lens-glass-conv)" stroke="#2563eb" strokeWidth="1.5" />
        ) : (
          // Lentille biconcave : deux arcs qui se rejoignent
          <g>
            <path
              d={`M ${lensX - 8} ${axisY - dim.h * 0.32} Q ${lensX + 8} ${axisY} ${lensX - 8} ${axisY + dim.h * 0.32} Q ${lensX - 22} ${axisY} ${lensX - 8} ${axisY - dim.h * 0.32} Z`}
              fill="url(#lens-glass-div)"
              stroke="#9333ea"
              strokeWidth="1.5"
            />
            <path
              d={`M ${lensX + 8} ${axisY - dim.h * 0.32} Q ${lensX - 8} ${axisY} ${lensX + 8} ${axisY + dim.h * 0.32} Q ${lensX + 22} ${axisY} ${lensX + 8} ${axisY - dim.h * 0.32} Z`}
              fill="url(#lens-glass-div)"
              stroke="#9333ea"
              strokeWidth="1.5"
            />
          </g>
        )}

        {/* Symbole conventionnel (flèches de lentille) */}
        <g opacity="0.7">
          {lensType === 'converging' ? (
            <>
              <line x1={lensX} y1={axisY - dim.h * 0.32 - 8} x2={lensX - 5} y2={axisY - dim.h * 0.32 - 2} stroke="#1e3a8a" strokeWidth="1.5" />
              <line x1={lensX} y1={axisY - dim.h * 0.32 - 8} x2={lensX + 5} y2={axisY - dim.h * 0.32 - 2} stroke="#1e3a8a" strokeWidth="1.5" />
              <line x1={lensX} y1={axisY + dim.h * 0.32 + 8} x2={lensX - 5} y2={axisY + dim.h * 0.32 + 2} stroke="#1e3a8a" strokeWidth="1.5" />
              <line x1={lensX} y1={axisY + dim.h * 0.32 + 8} x2={lensX + 5} y2={axisY + dim.h * 0.32 + 2} stroke="#1e3a8a" strokeWidth="1.5" />
            </>
          ) : (
            <>
              <line x1={lensX} y1={axisY - dim.h * 0.32 - 2} x2={lensX - 5} y2={axisY - dim.h * 0.32 - 8} stroke="#6b21a8" strokeWidth="1.5" />
              <line x1={lensX} y1={axisY - dim.h * 0.32 - 2} x2={lensX + 5} y2={axisY - dim.h * 0.32 - 8} stroke="#6b21a8" strokeWidth="1.5" />
              <line x1={lensX} y1={axisY + dim.h * 0.32 + 2} x2={lensX - 5} y2={axisY + dim.h * 0.32 + 8} stroke="#6b21a8" strokeWidth="1.5" />
              <line x1={lensX} y1={axisY + dim.h * 0.32 + 2} x2={lensX + 5} y2={axisY + dim.h * 0.32 + 8} stroke="#6b21a8" strokeWidth="1.5" />
            </>
          )}
        </g>
      </g>

      {/* Rayons caractéristiques */}
      {showRays && (
        <g filter="url(#ray-glow-lens)">
          {/* R1 : parallèle */}
          <line x1={r1Start.x} y1={r1Start.y} x2={r1Lens.x} y2={r1Lens.y} stroke="#2563eb" strokeWidth="2" />
          <line x1={r1Lens.x} y1={r1Lens.y} x2={r1EndX} y2={r1EndY} stroke="#2563eb" strokeWidth="2" />
          {/* R2 : centre */}
          <line x1={r2Start.x} y1={r2Start.y} x2={r2End.x} y2={r2End.y} stroke="#dc2626" strokeWidth="2" />
          {/* R3 : par F */}
          <line x1={r3Start.x} y1={r3Start.y} x2={r3Lens.x} y2={r3Lens.y} stroke="#059669" strokeWidth="2" />
          <line x1={r3Lens.x} y1={r3Lens.y} x2={r3EndX} y2={r3EndY} stroke="#059669" strokeWidth="2" />

          {/* Prolongements virtuels pour image virtuelle */}
          {!imageData.isReal && !imageData.atInfinity && showVirtualRays && (
            <g strokeDasharray="4 3" opacity="0.6">
              {/* R1 prolongé vers la gauche jusqu'à l'image virtuelle */}
              <line x1={r1Lens.x} y1={r1Lens.y} x2={imgTipX} y2={imgTipY} stroke="#9333ea" strokeWidth="1.5" />
              {/* R3 prolongé */}
              <line x1={r3Lens.x} y1={r3Lens.y} x2={imgTipX} y2={imgTipY} stroke="#9333ea" strokeWidth="1.5" />
            </g>
          )}
        </g>
      )}

      {/* Objet (flèche rouge) */}
      <g>
        <line x1={objBaseX} y1={objBaseY} x2={objTipX} y2={objTipY} stroke="#dc2626" strokeWidth="3" markerEnd="url(#arr-obj)" />
        <circle cx={objTipX} cy={objTipY} r="8" fill="white" stroke="#dc2626" strokeWidth="2" style={{ cursor: 'grab' }} className="pointer-events-auto" />
        <circle cx={objTipX} cy={objTipY} r="3" fill="#dc2626" />
        <text x={objTipX - 18} y={objTipY - 6} className="text-[11px] font-mono font-bold" fill="#dc2626" textAnchor="end">
          h = {objHeight.toFixed(2)}m
        </text>
      </g>

      {/* Image */}
      {!imageData.atInfinity && (
        <g>
          <line
            x1={imgBaseX}
            y1={imgBaseY}
            x2={imgTipX}
            y2={imgTipY}
            stroke={imageData.isReal ? '#059669' : '#9333ea'}
            strokeWidth="3"
            markerEnd={imageData.isReal ? 'url(#arr-img)' : undefined}
            strokeDasharray={imageData.isReal ? undefined : '5 3'}
          />
          <text
            x={imgTipX + 10}
            y={imgTipY + (imageData.hPrime >= 0 ? -6 : 16)}
            className="text-[11px] font-mono font-bold"
            fill={imageData.isReal ? '#059669' : '#9333ea'}
          >
            h' = {imageData.hPrime.toFixed(2)}m
          </text>
          <text
            x={imgBaseX}
            y={axisY + 34}
            textAnchor="middle"
            className="text-[9px] font-mono font-bold"
            fill={imageData.isReal ? '#059669' : '#9333ea'}
          >
            p' = {imageData.pPrime.toFixed(2)}m
          </text>
        </g>
      )}

      {/* Image à l'infini */}
      {imageData.atInfinity && (
        <g>
          <text x={dim.w - 20} y={axisY - 14} textAnchor="end" className="text-[12px] font-mono font-bold" fill="#9333ea">
            Image à l'infini ♾️
          </text>
          <line x1={lensX + 30} y1={axisY - 50} x2={dim.w - 20} y2={axisY - 50} stroke="#9333ea" strokeWidth="2" strokeDasharray="4 3" markerEnd="url(#arr-img)" />
        </g>
      )}
    </svg>
  );
}
