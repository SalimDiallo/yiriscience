'use client';

import ExperimentSidebar from '@/components/ExperimentSidebar';
import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import FormulaBox from '@/components/pedagogy/FormulaBox';
import { BookOpen, Pause, Play, RotateCcw } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';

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
      {/* Sidebar sobre, redimensionnable et masquable */}
      <ExperimentSidebar title="Nombres premiers" storageKey="prime-numbers" defaultWidth={340} minWidth={280} maxWidth={520}>
        <ExperimentSidebar.Section title="Crible d'Ératosthène">
          <CollapsibleSection title="Principe" icon={BookOpen} defaultOpen={true}>
            <p className="mb-2 text-xs">
              Algorithme antique pour trouver tous les nombres premiers jusqu'à une limite n. On élimine successivement les multiples de chaque nombre premier.
            </p>
            <FormulaBox variant="highlight" title="Principe">
              Pour chaque p premier, marquer 2p, 3p, 4p… comme composés
            </FormulaBox>
          </CollapsibleSection>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Paramètres">
          <div className="space-y-4">
            <div>
              <label className="text-xs flex justify-between mb-1">Limite <span className="font-mono">{limit}</span></label>
              <input type="range" min="20" max="200" step="10" value={limit}
                onChange={(e) => setLimit(Number(e.target.value))}
                className="w-full accent-[var(--color-primary)]" disabled={isAnimating} />
            </div>
            <div>
              <label className="text-xs flex justify-between mb-1">Vitesse <span className="font-mono">{speed} ms</span></label>
              <input type="range" min="100" max="1000" step="100" value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className="w-full accent-[var(--color-primary)]" />
            </div>
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Actions">
          <div className="space-y-1.5">
            <button
              onClick={() => setIsAnimating(!isAnimating)}
              className={`w-full py-2 text-xs flex items-center justify-center gap-1.5 border transition-colors ${isAnimating ? 'border-red-600 text-red-700 hover:bg-red-50' : 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white hover:opacity-90'}`}
              style={{ fontFamily: 'var(--font-pencil)', fontWeight: 700 }}
            >
              {isAnimating ? <><Pause size={12} /> Pause</> : <><Play size={12} /> Démarrer</>}
            </button>
            <button
              onClick={runSieveStep}
              disabled={isAnimating}
              className="w-full py-1.5 text-xs border border-[rgba(30,58,95,0.25)] hover:bg-[rgba(30,58,95,0.06)] transition-colors disabled:opacity-40"
              style={{ fontFamily: 'var(--font-pencil)' }}
            >
              Étape suivante
            </button>
            <button
              onClick={initializeSieve}
              className="w-full py-1.5 text-xs border border-[rgba(30,58,95,0.25)] hover:bg-[rgba(30,58,95,0.06)] transition-colors flex items-center justify-center gap-1.5"
              style={{ fontFamily: 'var(--font-pencil)' }}
            >
              <RotateCcw size={12} /> Réinitialiser
            </button>
          </div>
        </ExperimentSidebar.Section>

        <ExperimentSidebar.Section title="Statistiques" noDivider>
          <div className="space-y-1 text-xs font-mono">
            <div className="flex justify-between"><span className="opacity-70">Premiers</span><span className="text-green-700" style={{ fontWeight: 700 }}>{primes.length}</span></div>
            <div className="flex justify-between"><span className="opacity-70">Composés</span><span className="text-red-700">{composites.length}</span></div>
            <div className="flex justify-between"><span className="opacity-70">Non traités</span><span className="opacity-60">{limit - primes.length - composites.length - 1}</span></div>
            <div className="flex justify-between pt-1.5 mt-1 border-t border-dashed border-[rgba(30,58,95,0.25)]"><span className="opacity-70">Étape</span><span>{currentStep}</span></div>
          </div>
        </ExperimentSidebar.Section>
      </ExperimentSidebar>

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
