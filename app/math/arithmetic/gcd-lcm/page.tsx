'use client';

import ExperimentSidebar from '@/components/ExperimentSidebar';
import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import FormulaBox from '@/components/pedagogy/FormulaBox';
import { BookOpen, Calculator, Pause, Play, RotateCcw } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';

type Step = {
  a: number;
  b: number;
  quotient: number;
  remainder: number;
};

export default function GCDLCMPage() {
  const [numberA, setNumberA] = useState(48);
  const [numberB, setNumberB] = useState(18);
  const [steps, setSteps] = useState<Step[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [speed, setSpeed] = useState(1000); // ms per step

  const calculateGCD = useCallback((a: number, b: number): number => {
    if (b === 0) return a;
    return calculateGCD(b, a % b);
  }, []);

  const gcd = calculateGCD(Math.abs(numberA), Math.abs(numberB));
  const lcm = gcd > 0 ? Math.abs(numberA * numberB) / gcd : 0;

  const generateSteps = useCallback(() => {
    const newSteps: Step[] = [];
    let a = Math.abs(numberA);
    let b = Math.abs(numberB);

    while (b !== 0) {
      const quotient = Math.floor(a / b);
      const remainder = a % b;
      newSteps.push({ a, b, quotient, remainder });
      a = b;
      b = remainder;
    }

    setSteps(newSteps);
    setCurrentStep(0);
  }, [numberA, numberB]);

  useEffect(() => {
    generateSteps();
    setIsAnimating(false);
  }, [generateSteps]);

  const runStep = useCallback(() => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      setIsAnimating(false);
    }
  }, [currentStep, steps.length]);

  useEffect(() => {
    if (isAnimating && currentStep < steps.length) {
      const timer = setTimeout(runStep, speed);
      return () => clearTimeout(timer);
    }
  }, [isAnimating, currentStep, runStep, speed, steps.length]);

  const reset = () => {
    setCurrentStep(0);
    setIsAnimating(false);
  };

  return (
    <div className="flex h-full bg-white overflow-hidden" style={{ color: 'var(--color-foreground)' }}>
      {/* Sidebar sobre, redimensionnable et masquable */}
      <ExperimentSidebar title="PGCD & PPCM" storageKey="gcd-lcm" defaultWidth={340} minWidth={280} maxWidth={520}>
        <ExperimentSidebar.Section title="Algorithme d'Euclide">
          <CollapsibleSection title="Principe" icon={BookOpen} defaultOpen={true}>
            <p className="mb-2 text-xs">
              L'algorithme d'Euclide calcule le PGCD par divisions euclidiennes successives.
            </p>
            <FormulaBox variant="highlight" title="Récurrence">PGCD(a, b) = PGCD(b, a mod b)</FormulaBox>
            <p className="text-[11px] mt-2 opacity-70">On répète jusqu'à obtenir un reste nul.</p>
          </CollapsibleSection>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Nombres">
          <div className="space-y-4">
            <div>
              <label className="text-xs flex justify-between mb-1">Nombre A <span className="font-mono">{numberA}</span></label>
              <input type="range" min="1" max="100" step="1" value={numberA}
                onChange={(e) => setNumberA(Number(e.target.value))}
                className="w-full accent-[var(--color-primary)]" disabled={isAnimating} />
            </div>
            <div>
              <label className="text-xs flex justify-between mb-1">Nombre B <span className="font-mono">{numberB}</span></label>
              <input type="range" min="1" max="100" step="1" value={numberB}
                onChange={(e) => setNumberB(Number(e.target.value))}
                className="w-full accent-[var(--color-primary)]" disabled={isAnimating} />
            </div>
            <div>
              <label className="text-xs flex justify-between mb-1">Vitesse <span className="font-mono">{speed} ms</span></label>
              <input type="range" min="500" max="2000" step="100" value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className="w-full accent-[var(--color-primary)]" />
            </div>
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Actions">
          <div className="space-y-1.5">
            <button
              onClick={() => setIsAnimating(!isAnimating)}
              disabled={currentStep >= steps.length - 1}
              className={`w-full py-2 text-xs flex items-center justify-center gap-1.5 border transition-colors disabled:opacity-40 ${isAnimating ? 'border-red-600 text-red-700 hover:bg-red-50' : 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white hover:opacity-90'}`}
              style={{ fontFamily: 'var(--font-pencil)', fontWeight: 700 }}
            >
              {isAnimating ? <><Pause size={12} /> Pause</> : <><Play size={12} /> Démarrer</>}
            </button>
            <button
              onClick={runStep}
              disabled={isAnimating || currentStep >= steps.length - 1}
              className="w-full py-1.5 text-xs border border-[rgba(30,58,95,0.25)] hover:bg-[rgba(30,58,95,0.06)] transition-colors disabled:opacity-40"
              style={{ fontFamily: 'var(--font-pencil)' }}
            >
              Étape suivante
            </button>
            <button
              onClick={reset}
              className="w-full py-1.5 text-xs border border-[rgba(30,58,95,0.25)] hover:bg-[rgba(30,58,95,0.06)] transition-colors flex items-center justify-center gap-1.5"
              style={{ fontFamily: 'var(--font-pencil)' }}
            >
              <RotateCcw size={12} /> Réinitialiser
            </button>
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Résultats" noDivider>
          <div className="space-y-1.5 text-xs font-mono">
            <div className="flex justify-between items-baseline">
              <span className="opacity-70">PGCD({numberA}, {numberB})</span>
              <span className="text-base text-green-700" style={{ fontWeight: 700 }}>{gcd}</span>
            </div>
            <div className="flex justify-between items-baseline pt-1.5 mt-1 border-t border-dashed border-[rgba(30,58,95,0.25)]">
              <span className="opacity-70">PPCM({numberA}, {numberB})</span>
              <span style={{ fontWeight: 700 }}>{lcm}</span>
            </div>
            <div className="flex justify-between text-[11px] opacity-70"><span>Étapes</span><span>{steps.length}</span></div>
          </div>
          <div className="mt-2">
            <FormulaBox variant="subtle" title="Relation PGCD-PPCM">a × b = PGCD(a,b) × PPCM(a,b)</FormulaBox>
          </div>
        </ExperimentSidebar.Section>
      </ExperimentSidebar>

      {/* Main Canvas */}
      <main className="flex-1 relative overflow-auto p-8" style={{ backgroundColor: 'var(--color-background)' }}>
        <div className="max-w-2xl mx-auto">
          <h2 className="text-sm font-bold uppercase tracking-wider mb-6" style={{ color: 'var(--color-primary)', fontFamily: 'var(--font-fira-code)' }}>
            Étapes de l'algorithme d'Euclide
          </h2>

          {steps.length === 0 ? (
            <div className="text-center py-12" style={{ color: 'var(--color-foreground)', opacity: 0.4 }}>
              <Calculator size={64} className="mx-auto mb-4" />
              <p className="text-sm font-bold uppercase tracking-wider">Ajustez les nombres pour commencer</p>
            </div>
          ) : (
            <div className="space-y-4">
              {steps.map((step, index) => {
                const isActive = index === currentStep;
                const isCompleted = index < currentStep;
                const isLast = index === steps.length - 1;

                return (
                  <div
                    key={index}
                    className="p-4 rounded-lg transition-all duration-300"
                    style={{
                      backgroundColor: isActive ? 'rgba(5, 150, 105, 0.1)' : isCompleted ? 'rgba(37, 99, 235, 0.05)' : 'white',
                      border: `2px solid ${isActive ? 'var(--color-accent)' : 'var(--color-border)'}`,
                      opacity: index > currentStep ? 0.3 : 1
                    }}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--color-primary)', opacity: 0.6, fontFamily: 'var(--font-fira-code)' }}>
                        Étape {index + 1} {isLast && '(Terminé)'}
                      </span>
                      {isActive && (
                        <span className="text-xs font-bold uppercase px-2 py-1 rounded" style={{ backgroundColor: 'var(--color-accent)', color: 'white' }}>
                          En cours
                        </span>
                      )}
                      {isCompleted && !isLast && (
                        <span className="text-xs font-bold uppercase px-2 py-1 rounded" style={{ backgroundColor: 'var(--color-secondary)', color: 'white' }}>
                          Fait
                        </span>
                      )}
                    </div>

                    <div className="font-mono text-base space-y-2">
                      <div className="flex items-center gap-4">
                        <span style={{ color: 'var(--color-foreground)' }}>{step.a}</span>
                        <span style={{ opacity: 0.5 }}>=</span>
                        <span style={{ color: 'var(--color-secondary)' }}>{step.b}</span>
                        <span style={{ opacity: 0.5 }}>×</span>
                        <span style={{ color: 'var(--color-accent)', fontWeight: 'bold' }}>{step.quotient}</span>
                        <span style={{ opacity: 0.5 }}>+</span>
                        <span style={{ color: step.remainder === 0 ? 'var(--color-destructive)' : 'var(--color-foreground)', fontWeight: step.remainder === 0 ? 'bold' : 'normal' }}>
                          {step.remainder}
                        </span>
                      </div>

                      <div className="text-xs" style={{ color: 'var(--color-foreground)', opacity: 0.7 }}>
                        {step.a} ÷ {step.b} = {step.quotient} reste {step.remainder}
                      </div>

                      {step.remainder === 0 && (
                        <div className="mt-3 p-2 rounded" style={{ backgroundColor: 'var(--color-accent)', color: 'white' }}>
                          <div className="text-xs font-bold uppercase mb-1">Résultat trouvé !</div>
                          <div className="text-sm">PGCD = {step.b}</div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
