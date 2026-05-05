'use client';

import ExperimentSidebar from '@/components/ExperimentSidebar';
import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import FormulaBox from '@/components/pedagogy/FormulaBox';
import { BookOpen, Lightbulb, RotateCcw, Sparkles, Zap } from 'lucide-react';
import Link from 'next/link';
import React, { useCallback, useMemo, useState } from 'react';

type Sample = {
  key: string;
  name: string;
  formula: string;
  lambdaMax: number; // nm
  epsilonMax: number; // L·mol⁻¹·cm⁻¹
  width: number; // largeur du pic (nm)
  description: string;
};

const SAMPLES: Sample[] = [
  {
    key: 'kmno4',
    name: 'Permanganate de potassium',
    formula: 'KMnO₄',
    lambdaMax: 525,
    epsilonMax: 2400,
    width: 35,
    description: 'Solution violette intense. Pic d\'absorption dans le vert, complémentaire du violet.',
  },
  {
    key: 'cuso4',
    name: 'Sulfate de cuivre(II)',
    formula: 'CuSO₄·5H₂O',
    lambdaMax: 800,
    epsilonMax: 12,
    width: 90,
    description: 'Solution bleue. Absorption large dans le rouge/proche IR. ε faible : couleur peu intense.',
  },
  {
    key: 'k2cr2o7',
    name: 'Dichromate de potassium',
    formula: 'K₂Cr₂O₇',
    lambdaMax: 440,
    epsilonMax: 380,
    width: 50,
    description: 'Solution orange. Absorbe le bleu-violet, transmet l\'orange.',
  },
  {
    key: 'methylene-blue',
    name: 'Bleu de méthylène',
    formula: 'C₁₆H₁₈ClN₃S',
    lambdaMax: 664,
    epsilonMax: 95000,
    width: 40,
    description: 'Colorant très absorbant. ε énorme → couleur intense même à très faible concentration.',
  },
];

// Conversion λ (nm) → couleur RGB approximative (modèle simplifié)
function wavelengthToRGB(wl: number): string {
  let r = 0, g = 0, b = 0;
  if (wl >= 380 && wl < 440) { r = -(wl - 440) / 60; g = 0; b = 1; }
  else if (wl < 490) { r = 0; g = (wl - 440) / 50; b = 1; }
  else if (wl < 510) { r = 0; g = 1; b = -(wl - 510) / 20; }
  else if (wl < 580) { r = (wl - 510) / 70; g = 1; b = 0; }
  else if (wl < 645) { r = 1; g = -(wl - 645) / 65; b = 0; }
  else if (wl <= 780) { r = 1; g = 0; b = 0; }
  let factor = 1;
  if (wl < 420) factor = 0.3 + (0.7 * (wl - 380)) / 40;
  else if (wl > 700) factor = 0.3 + (0.7 * (780 - wl)) / 80;
  const toHex = (x: number) => Math.round(Math.max(0, Math.min(1, x)) * factor * 255).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

// Couleur de la solution = soustraction de la lumière absorbée → couleur complémentaire pondérée par A
function solutionColor(sample: Sample, c: number, l: number): string {
  // On échantillonne le spectre visible : intensité transmise = 10^(-A(λ))
  // Couleur résultante = somme des transmittances pondérées par la couleur de chaque λ
  let R = 0, G = 0, B = 0;
  let total = 0;
  for (let wl = 380; wl <= 780; wl += 5) {
    const eps = sample.epsilonMax * Math.exp(-Math.pow((wl - sample.lambdaMax) / sample.width, 2));
    const A = eps * c * l;
    const T = Math.pow(10, -A);
    const hex = wavelengthToRGB(wl);
    const r = parseInt(hex.slice(1, 3), 16) / 255;
    const g = parseInt(hex.slice(3, 5), 16) / 255;
    const b = parseInt(hex.slice(5, 7), 16) / 255;
    R += r * T;
    G += g * T;
    B += b * T;
    total += 1;
  }
  R /= total;
  G /= total;
  B /= total;
  const max = Math.max(R, G, B, 0.0001);
  // Boost de saturation pour visibilité
  const boost = 1 / (max + 0.4);
  const toHex = (x: number) => Math.round(Math.max(0, Math.min(1, x * boost)) * 255).toString(16).padStart(2, '0');
  return `#${toHex(R)}${toHex(G)}${toHex(B)}`;
}

export default function SpectrophotometryPage() {
  const [sampleKey, setSampleKey] = useState<string>('kmno4');
  const [c, setC] = useState(0.001); // mol/L
  const [l, setL] = useState(1.0); // cm
  const [lambda, setLambda] = useState(525); // nm
  const [interactionCount, setInteractionCount] = useState(0);

  const sample = SAMPLES.find((s) => s.key === sampleKey)!;

  // ε(λ) — gaussienne centrée sur λmax
  const epsilon = useMemo(() => sample.epsilonMax * Math.exp(-Math.pow((lambda - sample.lambdaMax) / sample.width, 2)), [sample, lambda]);
  const A = useMemo(() => epsilon * c * l, [epsilon, c, l]);
  const T = useMemo(() => Math.pow(10, -A), [A]);

  // Spectre A(λ)
  const spectrum = useMemo(() => {
    const pts: { lambda: number; A: number }[] = [];
    for (let wl = 380; wl <= 780; wl += 2) {
      const eps = sample.epsilonMax * Math.exp(-Math.pow((wl - sample.lambdaMax) / sample.width, 2));
      pts.push({ lambda: wl, A: eps * c * l });
    }
    return pts;
  }, [sample, c, l]);

  // Droite de Beer-Lambert A(c) à λ fixé
  const beerLambertLine = useMemo(() => {
    const cMaxPlot = 0.005;
    const N = 50;
    const pts: { c: number; A: number }[] = [];
    for (let i = 0; i <= N; i++) {
      const ci = (i / N) * cMaxPlot;
      pts.push({ c: ci, A: epsilon * ci * l });
    }
    return pts;
  }, [epsilon, l]);

  const cMaxPlot = 0.005;

  const onSelectSample = (k: string) => {
    const s = SAMPLES.find((x) => x.key === k)!;
    setSampleKey(k);
    setLambda(s.lambdaMax);
    setInteractionCount((x) => x + 1);
  };

  const reset = useCallback(() => {
    setC(0.001);
    setL(1.0);
    setLambda(sample.lambdaMax);
  }, [sample]);

  const solColor = useMemo(() => solutionColor(sample, c, l), [sample, c, l]);
  const beamColor = wavelengthToRGB(lambda);

  // Spectre SVG
  const SW = 720;
  const SH = 240;
  const PAD_L = 50;
  const PAD_R = 20;
  const PAD_T = 20;
  const PAD_B = 36;
  const Amax = useMemo(() => Math.max(0.5, sample.epsilonMax * c * l * 1.1), [sample, c, l]);
  const xScaleS = (wl: number) => PAD_L + ((wl - 380) / 400) * (SW - PAD_L - PAD_R);
  const yScaleS = (a: number) => PAD_T + (1 - a / Amax) * (SH - PAD_T - PAD_B);

  const spectrumPath = useMemo(() => spectrum.map((p, i) => `${i === 0 ? 'M' : 'L'}${xScaleS(p.lambda).toFixed(1)},${yScaleS(p.A).toFixed(1)}`).join(' '), [spectrum, Amax]); // eslint-disable-line react-hooks/exhaustive-deps

  // Beer-Lambert SVG
  const BW = 720;
  const BH = 200;
  const BPAD_L = 50;
  const BPAD_R = 20;
  const BPAD_T = 20;
  const BPAD_B = 36;
  const Amax2 = epsilon * cMaxPlot * l * 1.1 || 1;
  const xScaleB = (cv: number) => BPAD_L + (cv / cMaxPlot) * (BW - BPAD_L - BPAD_R);
  const yScaleB = (a: number) => BPAD_T + (1 - a / Amax2) * (BH - BPAD_T - BPAD_B);
  const blPath = useMemo(() => beerLambertLine.map((p, i) => `${i === 0 ? 'M' : 'L'}${xScaleB(p.c).toFixed(1)},${yScaleB(p.A).toFixed(1)}`).join(' '), [beerLambertLine, Amax2]); // eslint-disable-line react-hooks/exhaustive-deps

  // Feedback
  const feedback = useMemo(() => {
    if (interactionCount === 0) {
      return { emoji: '👋', text: 'Choisissez une espèce et faites varier la concentration ou la longueur d\'onde.' };
    }
    if (Math.abs(lambda - sample.lambdaMax) < 5) {
      return { emoji: '🎯', text: `λ = λmax (${sample.lambdaMax} nm) : absorption maximale, A = ${A.toFixed(3)}.` };
    }
    if (A < 0.05) {
      return { emoji: '💡', text: `Très peu d'absorption à ${lambda} nm. Approchez-vous de λmax = ${sample.lambdaMax} nm.` };
    }
    if (A > 2) {
      return { emoji: '⚠️', text: `A > 2 : sortie du domaine de validité (saturation détecteur). Diluez la solution.` };
    }
    return { emoji: '🔬', text: `À λ = ${lambda} nm, ε = ${epsilon.toFixed(0)} L·mol⁻¹·cm⁻¹, A = ${A.toFixed(3)}.` };
  }, [interactionCount, lambda, sample, A, epsilon]);

  return (
    <div className="flex h-full bg-[#fefefe] font-sans overflow-hidden select-none text-zinc-900">
      {/* ============ SIDEBAR ============ */}
      <ExperimentSidebar
        title="Spectrophotométrie"
        storageKey="spectrophotometry"
        defaultWidth={340}
        minWidth={280}
        maxWidth={520}
      >
        <ExperimentSidebar.Section>
          <div className="flex items-center space-x-2 text-[9px] uppercase tracking-[0.25em] opacity-60 mb-2" style={{ fontWeight: 700 }}>
            <Link href="/chemistry" className="hover:opacity-100 transition-opacity">Chimie</Link>
            <span>/</span>
            <Link href="/chemistry/analytical" className="hover:opacity-100 transition-opacity">Analytique</Link>
          </div>
          <div className="text-[9px] font-mono font-bold uppercase tracking-[0.25em] opacity-60 mb-1">
            Analytique · ANA·02
          </div>
          <p className="text-[11px] opacity-70 leading-relaxed">
            Loi de Beer-Lambert et spectres d&apos;absorption.
          </p>
          <div className="mt-3 p-3 rounded-lg border border-emerald-100 bg-emerald-50/60">
            <div className="flex items-start gap-2">
              <span className="text-base leading-none mt-0.5">{feedback.emoji}</span>
              <p className="text-[11px] leading-relaxed text-emerald-900">{feedback.text}</p>
            </div>
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Contrôles">
          <button
            onClick={reset}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 border border-[rgba(30,58,95,0.25)] hover:bg-[rgba(30,58,95,0.06)] transition-colors text-[11px] font-bold uppercase tracking-wider"
          >
            <RotateCcw size={14} />
            Réinitialiser
          </button>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Échantillon">
          <div className="space-y-1.5">
            {SAMPLES.map((s) => (
              <button
                key={s.key}
                onClick={() => onSelectSample(s.key)}
                className={`w-full text-left px-3 py-2 border transition-colors ${sampleKey === s.key ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)]' : 'border-[rgba(30,58,95,0.25)] hover:bg-[rgba(30,58,95,0.06)]'}`}
              >
                <div className="flex justify-between items-center">
                  <div className="text-[11px]" style={{ fontWeight: 700 }}>{s.name}</div>
                  <div className="w-4 h-4 rounded-full border border-zinc-300" style={{ backgroundColor: solutionColor(s, 0.001, 1) }} />
                </div>
                <div className="text-[9px] font-mono opacity-70 mt-0.5">{s.formula} · λmax = {s.lambdaMax} nm</div>
              </button>
            ))}
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Paramètres">
          <div className="space-y-3">
            <Slider label="Concentration c" unit="mol/L" value={c} setValue={(v) => { setC(v); setInteractionCount((x) => x + 1); }} min={0} max={cMaxPlot} step={0.0001} fmt={(v) => v.toFixed(4)} />
            <Slider label="Trajet optique l" unit="cm" value={l} setValue={(v) => { setL(v); setInteractionCount((x) => x + 1); }} min={0.1} max={5} step={0.1} fmt={(v) => v.toFixed(2)} />
            <Slider label="Longueur d&apos;onde λ" unit="nm" value={lambda} setValue={(v) => { setLambda(v); setInteractionCount((x) => x + 1); }} min={380} max={780} step={1} fmt={(v) => v.toFixed(0)} />
            <button
              onClick={() => { setLambda(sample.lambdaMax); setInteractionCount((x) => x + 1); }}
              className="w-full text-[10px] font-bold uppercase tracking-wider px-2 py-1.5 border border-emerald-200 text-emerald-700 hover:bg-emerald-50 transition-colors"
            >
              ⤳ Aller à λmax ({sample.lambdaMax} nm)
            </button>
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Mesures">
          <div className="space-y-2">
            <Stat label="ε(λ)" value={`${epsilon.toFixed(0)} L·mol⁻¹·cm⁻¹`} />
            <Stat label="Absorbance A" value={A.toFixed(3)} highlight />
            <Stat label="Transmittance T" value={`${(T * 100).toFixed(2)} %`} />
            <Stat label="A = ε·l·c" value={`${epsilon.toFixed(0)} · ${l.toFixed(2)} · ${c.toFixed(4)}`} />
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Formules">
          <div className="space-y-3">
            <FormulaBox title="Loi de Beer-Lambert" variant="highlight">
              A = ε · l · c
              <div className="mt-2 text-[10px] text-amber-900 font-normal">
                Linéaire en c pour A &lt; 1. Au-delà, déviations dues aux interactions soluté-soluté.
              </div>
            </FormulaBox>

            <FormulaBox title="Transmittance" variant="subtle">
              T = I/I₀ = 10⁻ᴬ
              <div className="mt-2 text-[10px] text-zinc-600 font-normal">
                A = -log T. Si A = 1, T = 10 % ; si A = 2, T = 1 %.
              </div>
            </FormulaBox>
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Théorie" noDivider>
          <div className="space-y-3">
            <CollapsibleSection title="Principe de la spectrophotométrie" icon={BookOpen}>
              <p className="mb-2">
                Un faisceau lumineux monochromatique d&apos;intensité I₀ traverse une cuve contenant une solution. Le détecteur mesure l&apos;intensité transmise I.
              </p>
              <p className="mb-2">
                L&apos;<strong>absorbance</strong> A = log(I₀/I) est proportionnelle à la concentration et au trajet optique.
              </p>
              <p className="text-[11px] opacity-60 italic">{sample.description}</p>
            </CollapsibleSection>

            <CollapsibleSection title="Couleur perçue & couleur complémentaire" icon={Lightbulb}>
              <p className="mb-2">
                La <strong>couleur de la solution</strong> est la <em>complémentaire</em> de la couleur absorbée. KMnO₄ absorbe le vert (525 nm) → apparaît violet.
              </p>
              <ul className="list-disc list-inside space-y-1 text-[11px]">
                <li>Absorbe violet → apparaît jaune</li>
                <li>Absorbe vert → apparaît rouge/violet</li>
                <li>Absorbe rouge → apparaît bleu</li>
              </ul>
            </CollapsibleSection>

            <CollapsibleSection title="Dosage par étalonnage" icon={Sparkles}>
              <p className="mb-2">
                On trace la droite A = f(c) avec des solutions étalons à λmax. La pente vaut ε·l (constante).
              </p>
              <p className="mb-2">
                Pour un échantillon inconnu, on mesure A et on lit c sur la droite : c = A / (ε·l).
              </p>
              <p className="text-[11px] opacity-60">
                Domaine de validité : généralement 0,1 &lt; A &lt; 2.
              </p>
            </CollapsibleSection>
          </div>
        </ExperimentSidebar.Section>
      </ExperimentSidebar>

      {/* ============ CANVAS ============ */}
      <main className="flex-1 flex flex-col overflow-auto bg-zinc-50 p-6 gap-4">
        {/* Montage */}
        <div className="bg-white rounded-lg border border-zinc-200 p-6">
          <div className="text-[9px] font-bold uppercase tracking-[0.25em] text-zinc-400 mb-3">
            <Zap size={12} className="inline mr-1" />
            Montage optique
          </div>
          <Spectrophotometer beamColor={beamColor} solColor={solColor} T={T} l={l} lambda={lambda} />
        </div>

        {/* Spectre A(λ) */}
        <div className="bg-white rounded-lg border border-zinc-200 p-4">
          <div className="text-[9px] font-bold uppercase tracking-[0.25em] text-zinc-400 mb-2">
            Spectre d&apos;absorption A(λ)
          </div>
          <svg viewBox={`0 0 ${SW} ${SH}`} className="w-full">
            {/* Gradient visible */}
            <defs>
              <linearGradient id="visible-spectrum" x1="0" x2="1" y1="0" y2="0">
                {Array.from({ length: 21 }).map((_, i) => {
                  const wl = 380 + (i / 20) * 400;
                  return <stop key={i} offset={`${(i / 20) * 100}%`} stopColor={wavelengthToRGB(wl)} />;
                })}
              </linearGradient>
            </defs>
            <rect x={PAD_L} y={SH - PAD_B} width={SW - PAD_L - PAD_R} height="6" fill="url(#visible-spectrum)" opacity="0.8" />

            {/* Grille Y */}
            {Array.from({ length: 5 }).map((_, i) => {
              const a = (Amax * i) / 4;
              return (
                <g key={i}>
                  <line x1={PAD_L} x2={SW - PAD_R} y1={yScaleS(a)} y2={yScaleS(a)} stroke="#e4e4e7" strokeWidth="0.5" />
                  <text x={PAD_L - 6} y={yScaleS(a) + 3} textAnchor="end" fontSize="9" fill="#a1a1aa" fontFamily="monospace">{a.toFixed(2)}</text>
                </g>
              );
            })}
            {/* Grille X */}
            {[400, 500, 600, 700].map((wl) => (
              <g key={wl}>
                <line x1={xScaleS(wl)} x2={xScaleS(wl)} y1={PAD_T} y2={SH - PAD_B} stroke="#e4e4e7" strokeWidth="0.5" />
                <text x={xScaleS(wl)} y={SH - PAD_B + 14} textAnchor="middle" fontSize="9" fill="#a1a1aa" fontFamily="monospace">{wl}</text>
              </g>
            ))}
            <line x1={PAD_L} x2={PAD_L} y1={PAD_T} y2={SH - PAD_B} stroke="#71717a" strokeWidth="1" />
            <line x1={PAD_L} x2={SW - PAD_R} y1={SH - PAD_B} y2={SH - PAD_B} stroke="#71717a" strokeWidth="1" />
            <text x={PAD_L - 35} y={PAD_T + 12} fontSize="10" fill="#52525b" fontFamily="monospace">A</text>
            <text x={SW - PAD_R} y={SH - 4} textAnchor="end" fontSize="10" fill="#52525b" fontFamily="monospace">λ (nm)</text>

            {/* Courbe */}
            <path d={spectrumPath} fill="none" stroke="#0369a1" strokeWidth="2" />
            {/* Ligne λ courante */}
            <line x1={xScaleS(lambda)} x2={xScaleS(lambda)} y1={PAD_T} y2={SH - PAD_B} stroke={beamColor} strokeWidth="1.5" />
            <circle cx={xScaleS(lambda)} cy={yScaleS(A)} r="5" fill={beamColor} stroke="white" strokeWidth="2" />
            <text x={xScaleS(lambda) + 6} y={PAD_T + 10} fontSize="9" fill="#52525b" fontFamily="monospace">λ = {lambda} nm</text>
          </svg>
        </div>

        {/* Beer-Lambert A(c) */}
        <div className="bg-white rounded-lg border border-zinc-200 p-4">
          <div className="text-[9px] font-bold uppercase tracking-[0.25em] text-zinc-400 mb-2">
            Droite d&apos;étalonnage A = ε·l·c (à λ courante)
          </div>
          <svg viewBox={`0 0 ${BW} ${BH}`} className="w-full">
            {Array.from({ length: 5 }).map((_, i) => {
              const a = (Amax2 * i) / 4;
              return (
                <g key={i}>
                  <line x1={BPAD_L} x2={BW - BPAD_R} y1={yScaleB(a)} y2={yScaleB(a)} stroke="#e4e4e7" strokeWidth="0.5" />
                  <text x={BPAD_L - 6} y={yScaleB(a) + 3} textAnchor="end" fontSize="9" fill="#a1a1aa" fontFamily="monospace">{a.toFixed(2)}</text>
                </g>
              );
            })}
            {Array.from({ length: 6 }).map((_, i) => {
              const ci = (cMaxPlot * i) / 5;
              return (
                <g key={i}>
                  <line x1={xScaleB(ci)} x2={xScaleB(ci)} y1={BPAD_T} y2={BH - BPAD_B} stroke="#e4e4e7" strokeWidth="0.5" />
                  <text x={xScaleB(ci)} y={BH - BPAD_B + 14} textAnchor="middle" fontSize="9" fill="#a1a1aa" fontFamily="monospace">{ci.toFixed(4)}</text>
                </g>
              );
            })}
            <line x1={BPAD_L} x2={BPAD_L} y1={BPAD_T} y2={BH - BPAD_B} stroke="#71717a" strokeWidth="1" />
            <line x1={BPAD_L} x2={BW - BPAD_R} y1={BH - BPAD_B} y2={BH - BPAD_B} stroke="#71717a" strokeWidth="1" />
            <text x={BPAD_L - 35} y={BPAD_T + 12} fontSize="10" fill="#52525b" fontFamily="monospace">A</text>
            <text x={BW - BPAD_R} y={BH - 4} textAnchor="end" fontSize="10" fill="#52525b" fontFamily="monospace">c (mol/L)</text>

            <path d={blPath} fill="none" stroke="#0369a1" strokeWidth="2" />
            <circle cx={xScaleB(c)} cy={yScaleB(A)} r="6" fill="#0369a1" stroke="white" strokeWidth="2" />
            <text x={xScaleB(c) + 8} y={yScaleB(A) - 6} fontSize="10" fill="#0369a1" fontFamily="monospace">A = {A.toFixed(3)}</text>
          </svg>
        </div>
      </main>
    </div>
  );
}

function Slider({ label, unit, value, setValue, min, max, step, fmt }: { label: string; unit: string; value: number; setValue: (v: number) => void; min: number; max: number; step: number; fmt: (v: number) => string }) {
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

function Spectrophotometer({ beamColor, solColor, T, l, lambda }: { beamColor: string; solColor: string; T: number; l: number; lambda: number }) {
  // largeur cuvette en pixel proportionnelle à l
  const cuveW = 40 + l * 16;
  return (
    <svg viewBox="0 0 720 160" className="w-full">
      {/* Source */}
      <g>
        <rect x="20" y="55" width="60" height="50" rx="4" fill="#27272a" />
        <text x="50" y="125" textAnchor="middle" fontSize="9" fill="#52525b" fontFamily="monospace">Source</text>
        <circle cx="78" cy="80" r="5" fill={beamColor} />
      </g>
      {/* Faisceau incident */}
      <line x1="80" x2="200" y1="80" y2="80" stroke={beamColor} strokeWidth="6" opacity="0.9" />
      <text x="140" y="70" textAnchor="middle" fontSize="9" fill="#52525b" fontFamily="monospace">I₀</text>

      {/* Monochromateur */}
      <g>
        <rect x="200" y="50" width="60" height="60" rx="4" fill="#fafafa" stroke="#71717a" strokeWidth="1" />
        <text x="230" y="85" textAnchor="middle" fontSize="9" fill="#52525b" fontFamily="monospace">λ</text>
        <text x="230" y="98" textAnchor="middle" fontSize="9" fill="#52525b" fontFamily="monospace">{lambda} nm</text>
      </g>

      {/* Faisceau filtré */}
      <line x1="260" x2="360" y1="80" y2="80" stroke={beamColor} strokeWidth="4" opacity="1" />

      {/* Cuvette */}
      <g>
        <rect x="360" y={80 - 30} width={cuveW} height="60" fill={solColor} stroke="#52525b" strokeWidth="1.5" rx="2" />
        <text x={360 + cuveW / 2} y="125" textAnchor="middle" fontSize="9" fill="#52525b" fontFamily="monospace">l = {l.toFixed(2)} cm</text>
      </g>

      {/* Faisceau transmis (atténué) */}
      <line x1={360 + cuveW} x2="600" y1="80" y2="80" stroke={beamColor} strokeWidth="4" opacity={Math.max(0.05, T)} />
      <text x={(360 + cuveW + 600) / 2} y="70" textAnchor="middle" fontSize="9" fill="#52525b" fontFamily="monospace">I = T·I₀</text>

      {/* Détecteur */}
      <g>
        <rect x="600" y="55" width="80" height="50" rx="4" fill="#27272a" />
        <text x="640" y="125" textAnchor="middle" fontSize="9" fill="#52525b" fontFamily="monospace">Détecteur</text>
        <text x="640" y="85" textAnchor="middle" fontSize="11" fill={beamColor} fontFamily="monospace" fontWeight="bold">A = {(-Math.log10(Math.max(T, 1e-6))).toFixed(2)}</text>
      </g>
    </svg>
  );
}
