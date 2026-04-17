'use client';

import { useState, useCallback, useEffect } from 'react';
import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import FormulaBox from '@/components/pedagogy/FormulaBox';
import { BookOpen, Hash, Play, RotateCcw, Pause } from 'lucide-react';

export default function PrimeNumbersPage() {
  const [limit, setLimit] = useState(100);
  const [sieveState, setSieveState] = useState<{ [key: number]: 'unmarked' | 'prime' | 'composite' }>({});
  const [currentStep, setCurrentStep] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [speed, setSpeed] = useState(500); // ms per step

  const initializeSieve = useCallback(() => {
    const state: { [key: number]: 'unmarked' | 'prime' | 'composite' } = {};
    for (let i = 2; i <= limit; i++) {
      state[i] = 'unmarked';
    }
    setSieveState(state);
    setCurrentStep(0);
    setIsAnimating(false);
  }, [limit]);

  useEffect(() => {
    initializeSieve();
  }, [initializeSieve]);

  const runSieveStep = useCallback(() => {
    setSieveState(prev => {
      const newState = { ...prev };
      const primes = Object.keys(newState).filter(k => newState[Number(k)] === 'prime').map(Number);
      const unmarked = Object.keys(newState).filter(k => newState[Number(k)] === 'unmarked').map(Number);

      if (unmarked.length === 0) {
        setIsAnimating(false);
        return prev;
      }

      const currentPrime = unmarked[0];
      newState[currentPrime] = 'prime';

      // Mark multiples as composite
      for (let i = currentPrime * 2; i <= limit; i += currentPrime) {
        if (newState[i] === 'unmarked') {
          newState[i] = 'composite';
        }
      }

      return newState;
    });
    setCurrentStep(prev => prev + 1);
  }, [limit]);

  useEffect(() => {
    if (isAnimating) {
      const timer = setTimeout(runSieveStep, speed);
      return () => clearTimeout(timer);
    }
  }, [isAnimating, runSieveStep, speed, currentStep]);

  const primes = Object.keys(sieveState).filter(k => sieveState[Number(k)] === 'prime').map(Number);
  const composites = Object.keys(sieveState).filter(k => sieveState[Number(k)] === 'composite').map(Number);

  const gridCols = Math.ceil(Math.sqrt(limit));
  const gridRows = Math.ceil(limit / gridCols);

  return (
    <div className="flex h-full bg-white overflow-hidden" style={{ color: 'var(--color-foreground)' }}>
      {/* Sidebar */}
      <aside className="w-80 flex flex-col z-20" style={{ borderRight: '1px solid var(--color-border)', backgroundColor: 'var(--color-muted)' }}>
        <div className="px-6 py-8" style={{ borderBottom: '1px solid var(--color-border)' }}>
          <h1 className="text-xl font-light tracking-tight uppercase italic mb-1" style={{ fontFamily: 'var(--font-fira-sans)' }}>Nombres Premiers</h1>
          <p className="text-[10px] uppercase tracking-widest font-bold" style={{ color: 'var(--color-primary)', opacity: 0.6 }}>Arithmétique · Module P</p>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          <CollapsibleSection title="Crible d'Ératosthène" icon={BookOpen} defaultOpen={true}>
            <p className="mb-3">
              Algorithme antique pour trouver tous les nombres premiers jusqu'à une limite n. On élimine successivement les multiples de chaque nombre premier.
            </p>
            <FormulaBox variant="highlight" title="Principe">
              Pour chaque p premier, marquer 2p, 3p, 4p... comme composés
            </FormulaBox>
          </CollapsibleSection>

          <section className="space-y-4">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: 'var(--color-primary)' }}>Paramètres</h3>
            <div className="space-y-6">
              <div>
                <label className="text-xs font-medium flex justify-between" style={{ color: 'var(--color-foreground)' }}>
                  Limite <span style={{ color: 'var(--color-accent)' }}>{limit}</span>
                </label>
                <input
                  type="range"
                  min="20"
                  max="200"
                  step="10"
                  value={limit}
                  onChange={(e) => setLimit(Number(e.target.value))}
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
                  min="100"
                  max="1000"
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
                className="w-full py-3 rounded-lg text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer"
                style={{
                  backgroundColor: isAnimating ? 'var(--color-destructive)' : 'var(--color-accent)',
                  color: 'var(--color-on-primary)',
                  transition: 'all var(--transition-base) ease'
                }}
              >
                {isAnimating ? <><Pause size={14} /> Pause</> : <><Play size={14} /> Démarrer</>}
              </button>
              <button
                onClick={runSieveStep}
                disabled={isAnimating}
                className="w-full py-2 rounded-lg text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer"
                style={{
                  backgroundColor: 'var(--color-secondary)',
                  color: 'var(--color-on-primary)',
                  transition: 'all var(--transition-base) ease',
                  opacity: isAnimating ? 0.5 : 1
                }}
              >
                Étape suivante
              </button>
              <button
                onClick={initializeSieve}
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

          <CollapsibleSection title="Statistiques" icon={Hash} defaultOpen={true}>
            <div className="space-y-2 text-xs font-mono">
              <div className="flex justify-between">
                <span>Nombres premiers</span>
                <span style={{ color: 'var(--color-accent)', fontWeight: 'bold' }}>{primes.length}</span>
              </div>
              <div className="flex justify-between">
                <span>Nombres composés</span>
                <span style={{ color: 'var(--color-destructive)' }}>{composites.length}</span>
              </div>
              <div className="flex justify-between">
                <span>Non traités</span>
                <span style={{ color: 'var(--color-foreground)', opacity: 0.5 }}>{limit - primes.length - composites.length - 1}</span>
              </div>
              <div className="flex justify-between pt-2" style={{ borderTop: '1px solid var(--color-border)' }}>
                <span>Étape</span>
                <span style={{ color: 'var(--color-secondary)' }}>{currentStep}</span>
              </div>
            </div>
          </CollapsibleSection>
        </div>
      </aside>

      {/* Main Canvas */}
      <main className="flex-1 relative overflow-auto p-8" style={{ backgroundColor: 'var(--color-background)' }}>
        <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${gridCols}, minmax(0, 1fr))` }}>
          {Array.from({ length: limit - 1 }, (_, i) => i + 2).map(num => {
            const state = sieveState[num] || 'unmarked';
            let bgColor = 'white';
            let textColor = 'var(--color-foreground)';
            let borderColor = 'var(--color-border)';

            if (state === 'prime') {
              bgColor = 'var(--color-accent)';
              textColor = 'white';
              borderColor = 'var(--color-accent)';
            } else if (state === 'composite') {
              bgColor = 'var(--color-muted)';
              textColor = 'var(--color-foreground)';
              borderColor = 'var(--color-border)';
            }

            return (
              <div
                key={num}
                className="aspect-square flex items-center justify-center text-sm font-bold rounded transition-all duration-300"
                style={{
                  backgroundColor: bgColor,
                  color: textColor,
                  border: `1px solid ${borderColor}`,
                  fontFamily: 'var(--font-fira-code)'
                }}
              >
                {num}
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="mt-6 flex items-center justify-center gap-6 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded" style={{ backgroundColor: 'var(--color-accent)' }}></div>
            <span>Premier</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded" style={{ backgroundColor: 'var(--color-muted)', border: '1px solid var(--color-border)' }}></div>
            <span>Composé</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-white" style={{ border: '1px solid var(--color-border)' }}></div>
            <span>Non traité</span>
          </div>
        </div>
      </main>
    </div>
  );
}
