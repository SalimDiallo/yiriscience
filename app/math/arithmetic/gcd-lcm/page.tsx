'use client';

import { useState, useCallback, useEffect } from 'react';
import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import FormulaBox from '@/components/pedagogy/FormulaBox';
import { BookOpen, Calculator, Play, RotateCcw, Pause } from 'lucide-react';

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
      {/* Sidebar */}
      <aside className="w-80 flex flex-col z-20" style={{ borderRight: '1px solid var(--color-border)', backgroundColor: 'var(--color-muted)' }}>
        <div className="px-6 py-8" style={{ borderBottom: '1px solid var(--color-border)' }}>
          <h1 className="text-xl font-light tracking-tight uppercase italic mb-1" style={{ fontFamily: 'var(--font-fira-sans)' }}>PGCD & PPCM</h1>
          <p className="text-[10px] uppercase tracking-widest font-bold" style={{ color: 'var(--color-primary)', opacity: 0.6 }}>Arithmétique · Module G</p>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          <CollapsibleSection title="Algorithme d'Euclide" icon={BookOpen} defaultOpen={true}>
            <p className="mb-3">
              L'algorithme d'Euclide permet de calculer le Plus Grand Commun Diviseur (PGCD) de deux nombres par divisions euclidiennes successives.
            </p>
            <FormulaBox variant="highlight" title="Principe">
              PGCD(a, b) = PGCD(b, a mod b)
            </FormulaBox>
            <p className="text-[10px] mt-2" style={{ opacity: 0.7 }}>
              On répète jusqu'à obtenir un reste nul.
            </p>
          </CollapsibleSection>

          <section className="space-y-4">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: 'var(--color-primary)' }}>Nombres</h3>
            <div className="space-y-6">
              <div>
                <label className="text-xs font-medium flex justify-between" style={{ color: 'var(--color-foreground)' }}>
                  Nombre A <span style={{ color: 'var(--color-accent)' }}>{numberA}</span>
                </label>
                <input
                  type="range"
                  min="1"
                  max="100"
                  step="1"
                  value={numberA}
                  onChange={(e) => setNumberA(Number(e.target.value))}
                  className="w-full"
                  style={{ accentColor: 'var(--color-accent)' }}
                  disabled={isAnimating}
                />
              </div>
              <div>
                <label className="text-xs font-medium flex justify-between" style={{ color: 'var(--color-foreground)' }}>
                  Nombre B <span style={{ color: 'var(--color-accent)' }}>{numberB}</span>
                </label>
                <input
                  type="range"
                  min="1"
                  max="100"
                  step="1"
                  value={numberB}
                  onChange={(e) => setNumberB(Number(e.target.value))}
                  className="w-full"
                  style={{ accentColor: 'var(--color-accent)' }}
                  disabled={isAnimating}
                />
              </div>
              <div>
                <label className="text-xs font-medium flex justify-between" style={{ color: 'var(--color-foreground)' }}>
                  Vitesse <span style={{ color: 'var(--color-accent)' }}>{speed}ms</span>
                </label>
                <input
                  type="range"
                  min="500"
                  max="2000"
                  step="100"
                  value={speed}
                  onChange={(e) => setSpeed(Number(e.target.value))}
                  className="w-full"
                  style={{ accentColor: 'var(--color-accent)' }}
                />
              </div>
            </div>
          </section>

          <section className="space-y-3">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: 'var(--color-primary)' }}>Actions</h3>
            <div className="space-y-2">
              <button
                onClick={() => setIsAnimating(!isAnimating)}
                disabled={currentStep >= steps.length - 1}
                className="w-full py-3 rounded-lg text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer"
                style={{
                  backgroundColor: isAnimating ? 'var(--color-destructive)' : 'var(--color-accent)',
                  color: 'var(--color-on-primary)',
                  transition: 'all var(--transition-base) ease',
                  opacity: currentStep >= steps.length - 1 ? 0.5 : 1
                }}
              >
                {isAnimating ? <><Pause size={14} /> Pause</> : <><Play size={14} /> Démarrer</>}
              </button>
              <button
                onClick={runStep}
                disabled={isAnimating || currentStep >= steps.length - 1}
                className="w-full py-2 rounded-lg text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer"
                style={{
                  backgroundColor: 'var(--color-secondary)',
                  color: 'var(--color-on-primary)',
                  transition: 'all var(--transition-base) ease',
                  opacity: isAnimating || currentStep >= steps.length - 1 ? 0.5 : 1
                }}
              >
                Étape suivante
              </button>
              <button
                onClick={reset}
                className="w-full py-2 text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer"
                style={{
                  color: 'var(--color-primary)',
                  transition: 'all var(--transition-base) ease'
                }}
              >
                <RotateCcw size={14} /> Réinitialiser
              </button>
            </div>
          </section>

          <CollapsibleSection title="Résultats" icon={Calculator} defaultOpen={true}>
            <div className="space-y-2 text-xs font-mono">
              <div className="flex justify-between">
                <span>PGCD({numberA}, {numberB})</span>
                <span style={{ color: 'var(--color-accent)', fontWeight: 'bold', fontSize: '16px' }}>{gcd}</span>
              </div>
              <div className="flex justify-between pt-2" style={{ borderTop: '1px solid var(--color-border)' }}>
                <span>PPCM({numberA}, {numberB})</span>
                <span style={{ color: 'var(--color-secondary)', fontWeight: 'bold' }}>{lcm}</span>
              </div>
              <div className="flex justify-between pt-2 text-[10px]" style={{ borderTop: '1px solid var(--color-border)', opacity: 0.7 }}>
                <span>Étapes</span>
                <span>{steps.length}</span>
              </div>
            </div>
            <FormulaBox variant="subtle" title="Relation PGCD-PPCM">
              a × b = PGCD(a,b) × PPCM(a,b)
            </FormulaBox>
          </CollapsibleSection>
        </div>
      </aside>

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
