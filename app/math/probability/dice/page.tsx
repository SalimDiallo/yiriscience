'use client';

import { useState, useCallback } from 'react';
import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import FormulaBox from '@/components/pedagogy/FormulaBox';
import { BookOpen, Dices, BarChart3, RotateCcw, Play } from 'lucide-react';

export default function DicePage() {
  const [numDice, setNumDice] = useState(1);
  const [rolls, setRolls] = useState<number[]>([]);
  const [isRolling, setIsRolling] = useState(false);

  const rollDice = useCallback(() => {
    const result = Math.floor(Math.random() * 6) + 1;
    setRolls(prev => [...prev, result].slice(-1000)); // Keep last 1000 rolls
  }, []);

  const rollMultiple = useCallback((count: number) => {
    setIsRolling(true);
    const newRolls: number[] = [];
    for (let i = 0; i < count; i++) {
      newRolls.push(Math.floor(Math.random() * 6) + 1);
    }
    setRolls(prev => [...prev, ...newRolls].slice(-1000));
    setTimeout(() => setIsRolling(false), 300);
  }, []);

  const reset = () => {
    setRolls([]);
  };

  // Calculate statistics
  const frequency = [0, 0, 0, 0, 0, 0];
  rolls.forEach(roll => {
    frequency[roll - 1]++;
  });

  const totalRolls = rolls.length;
  const average = totalRolls > 0 ? rolls.reduce((a, b) => a + b, 0) / totalRolls : 0;
  const expected = 3.5;
  const maxFreq = Math.max(...frequency, 1);

  return (
    <div className="flex h-full bg-white overflow-hidden" style={{ color: 'var(--color-foreground)' }}>
      {/* Sidebar */}
      <aside className="w-80 flex flex-col z-20" style={{ borderRight: '1px solid var(--color-border)', backgroundColor: 'var(--color-muted)' }}>
        <div className="px-6 py-8" style={{ borderBottom: '1px solid var(--color-border)' }}>
          <h1 className="text-xl font-light tracking-tight uppercase italic mb-1" style={{ fontFamily: 'var(--font-fira-sans)' }}>Dés & Probabilités</h1>
          <p className="text-[10px] uppercase tracking-widest font-bold" style={{ color: 'var(--color-primary)', opacity: 0.6 }}>Probabilités · Module D</p>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          <CollapsibleSection title="Loi des Grands Nombres" icon={BookOpen} defaultOpen={true}>
            <p className="mb-3">
              Plus on lance le dé, plus la moyenne des résultats s'approche de la valeur attendue théorique : 3.5
            </p>
            <FormulaBox variant="highlight" title="Espérance">
              E(X) = (1+2+3+4+5+6) / 6 = 3.5
            </FormulaBox>
          </CollapsibleSection>

          <section className="space-y-4">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: 'var(--color-primary)' }}>Actions</h3>
            <div className="space-y-3">
              <button
                onClick={() => rollDice()}
                disabled={isRolling}
                className="w-full py-3 rounded-lg text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer"
                style={{
                  backgroundColor: 'var(--color-accent)',
                  color: 'var(--color-on-primary)',
                  transition: 'all var(--transition-base) ease',
                  opacity: isRolling ? 0.5 : 1
                }}
              >
                <Dices size={14} /> Lancer 1 fois
              </button>
              <button
                onClick={() => rollMultiple(10)}
                disabled={isRolling}
                className="w-full py-2 rounded-lg text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer"
                style={{
                  backgroundColor: 'var(--color-secondary)',
                  color: 'var(--color-on-primary)',
                  transition: 'all var(--transition-base) ease',
                  opacity: isRolling ? 0.5 : 1
                }}
              >
                <Play size={14} /> Lancer 10 fois
              </button>
              <button
                onClick={() => rollMultiple(100)}
                disabled={isRolling}
                className="w-full py-2 rounded-lg text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer"
                style={{
                  backgroundColor: 'var(--color-secondary)',
                  color: 'var(--color-on-primary)',
                  transition: 'all var(--transition-base) ease',
                  opacity: isRolling ? 0.5 : 1
                }}
              >
                <Play size={14} /> Lancer 100 fois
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

          <CollapsibleSection title="Statistiques" icon={BarChart3} defaultOpen={true}>
            <div className="space-y-2 text-xs font-mono">
              <div className="flex justify-between">
                <span>Nombre de lancers</span>
                <span style={{ color: 'var(--color-accent)', fontWeight: 'bold' }}>{totalRolls}</span>
              </div>
              <div className="flex justify-between">
                <span>Moyenne observée</span>
                <span style={{ color: 'var(--color-secondary)' }}>{average.toFixed(3)}</span>
              </div>
              <div className="flex justify-between">
                <span>Moyenne théorique</span>
                <span style={{ color: 'var(--color-accent)' }}>{expected.toFixed(3)}</span>
              </div>
              <div className="flex justify-between pt-2" style={{ borderTop: '1px solid var(--color-border)' }}>
                <span>Écart</span>
                <span style={{ color: 'var(--color-destructive)' }}>{Math.abs(average - expected).toFixed(3)}</span>
              </div>
            </div>
            <p className="text-[10px] mt-3" style={{ color: 'var(--color-foreground)', opacity: 0.7 }}>
              L'écart diminue avec le nombre de lancers.
            </p>
          </CollapsibleSection>
        </div>
      </aside>

      {/* Main Canvas */}
      <main className="flex-1 relative overflow-hidden p-8" style={{ backgroundColor: 'var(--color-background)' }}>
        <div className="h-full flex flex-col">
          {/* Current roll display */}
          {rolls.length > 0 && (
            <div className="mb-8 text-center">
              <div className="text-[10px] font-bold uppercase tracking-widest mb-3" style={{ color: 'var(--color-primary)', opacity: 0.6 }}>
                Dernier résultat
              </div>
              <div className="inline-flex items-center justify-center w-24 h-24 rounded-lg" style={{ backgroundColor: 'var(--color-accent)', color: 'white', fontSize: '48px', fontWeight: 'bold', fontFamily: 'var(--font-fira-code)' }}>
                {rolls[rolls.length - 1]}
              </div>
            </div>
          )}

          {/* Histogram */}
          <div className="flex-1 flex flex-col">
            <div className="text-[10px] font-bold uppercase tracking-widest mb-4" style={{ color: 'var(--color-primary)' }}>
              Distribution des résultats
            </div>
            <div className="flex-1 flex items-end justify-around gap-4 px-8">
              {frequency.map((count, i) => {
                const height = totalRolls > 0 ? (count / maxFreq) * 100 : 0;
                const percentage = totalRolls > 0 ? ((count / totalRolls) * 100).toFixed(1) : '0.0';
                const expected = (100 / 6).toFixed(1);

                return (
                  <div key={i} className="flex-1 flex flex-col items-center">
                    <div className="text-xs font-mono mb-1" style={{ color: 'var(--color-foreground)', fontWeight: 'bold' }}>
                      {count}
                    </div>
                    <div className="text-[9px] font-mono mb-1" style={{ color: 'var(--color-foreground)', opacity: 0.6 }}>
                      {percentage}%
                    </div>
                    <div className="w-full relative" style={{ height: '300px' }}>
                      <div
                        className="absolute bottom-0 w-full rounded-t-lg"
                        style={{
                          height: `${height}%`,
                          backgroundColor: 'var(--color-accent)',
                          transition: 'height 300ms ease'
                        }}
                      />
                      {/* Expected line */}
                      {totalRolls > 10 && (
                        <div
                          className="absolute w-full border-t-2 border-dashed"
                          style={{
                            bottom: `${(1 / 6) * 100}%`,
                            borderColor: 'var(--color-destructive)',
                            opacity: 0.5
                          }}
                        />
                      )}
                    </div>
                    <div className="mt-2 text-sm font-bold" style={{ color: 'var(--color-foreground)' }}>
                      {i + 1}
                    </div>
                  </div>
                );
              })}
            </div>
            {totalRolls > 10 && (
              <div className="mt-4 flex items-center justify-center gap-4 text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-3 rounded" style={{ backgroundColor: 'var(--color-accent)' }}></div>
                  <span>Observé</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-0.5 border-t-2 border-dashed" style={{ borderColor: 'var(--color-destructive)' }}></div>
                  <span>Attendu (16.7%)</span>
                </div>
              </div>
            )}
          </div>

          {/* Empty state */}
          {totalRolls === 0 && (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center" style={{ color: 'var(--color-foreground)', opacity: 0.4 }}>
                <Dices size={64} className="mx-auto mb-4" />
                <p className="text-sm font-bold uppercase tracking-wider">Lancez le dé pour commencer</p>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
