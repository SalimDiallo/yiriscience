'use client';

import { useState, useCallback } from 'react';
import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import FormulaBox from '@/components/pedagogy/FormulaBox';
import { BookOpen, Dices, BarChart3, RotateCcw, Play, Calculator, Lightbulb } from 'lucide-react';

export default function DicePage() {
  const [numDice, setNumDice] = useState(1);
  const [rolls, setRolls] = useState<number[]>([]);
  const [isRolling, setIsRolling] = useState(false);
  const [currentRoll, setCurrentRoll] = useState<number | null>(null);

  const rollDice = useCallback(() => {
    setIsRolling(true);

    // Animate the roll
    let counter = 0;
    const interval = setInterval(() => {
      setCurrentRoll(Math.floor(Math.random() * 6) + 1);
      counter++;
      if (counter > 10) {
        clearInterval(interval);
        const result = Math.floor(Math.random() * 6) + 1;
        setCurrentRoll(result);
        setRolls(prev => [...prev, result].slice(-1000));
        setTimeout(() => setIsRolling(false), 100);
      }
    }, 50);
  }, []);

  const rollMultiple = useCallback((count: number) => {
    setIsRolling(true);
    const newRolls: number[] = [];
    for (let i = 0; i < count; i++) {
      newRolls.push(Math.floor(Math.random() * 6) + 1);
    }
    setCurrentRoll(newRolls[newRolls.length - 1]);
    setRolls(prev => [...prev, ...newRolls].slice(-1000));
    setTimeout(() => setIsRolling(false), 300);
  }, []);

  const reset = () => {
    setRolls([]);
    setCurrentRoll(null);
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

  // Render dice face
  const renderDiceFace = (value: number) => {
    const dots: { x: number; y: number }[] = [];

    switch (value) {
      case 1:
        dots.push({ x: 50, y: 50 });
        break;
      case 2:
        dots.push({ x: 30, y: 30 }, { x: 70, y: 70 });
        break;
      case 3:
        dots.push({ x: 30, y: 30 }, { x: 50, y: 50 }, { x: 70, y: 70 });
        break;
      case 4:
        dots.push({ x: 30, y: 30 }, { x: 70, y: 30 }, { x: 30, y: 70 }, { x: 70, y: 70 });
        break;
      case 5:
        dots.push({ x: 30, y: 30 }, { x: 70, y: 30 }, { x: 50, y: 50 }, { x: 30, y: 70 }, { x: 70, y: 70 });
        break;
      case 6:
        dots.push({ x: 30, y: 25 }, { x: 70, y: 25 }, { x: 30, y: 50 }, { x: 70, y: 50 }, { x: 30, y: 75 }, { x: 70, y: 75 });
        break;
    }

    return (
      <svg viewBox="0 0 100 100" className="w-full h-full">
        <rect x="5" y="5" width="90" height="90" rx="12" fill="white" stroke="var(--color-border)" strokeWidth="2" />
        {dots.map((dot, i) => (
          <circle key={i} cx={dot.x} cy={dot.y} r="7" fill="var(--color-foreground)" />
        ))}
      </svg>
    );
  };

  return (
    <div className="flex h-screen bg-white overflow-hidden" style={{ color: 'var(--color-foreground)' }}>
      {/* Sidebar */}
      <aside className="w-80 flex flex-col z-20" style={{ borderRight: '1px solid var(--color-border)', backgroundColor: 'var(--color-muted)' }}>
        <div className="px-6 py-8" style={{ borderBottom: '1px solid var(--color-border)' }}>
          <h1 className="text-xl font-light tracking-tight uppercase italic mb-1" style={{ fontFamily: 'var(--font-fira-sans)' }}>Dés & Probabilités</h1>
          <p className="text-[10px] uppercase tracking-widest font-bold" style={{ color: 'var(--color-primary)', opacity: 0.6 }}>Probabilités · Module D</p>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <CollapsibleSection title="Qu'est-ce qu'une probabilité ?" icon={BookOpen} defaultOpen={true}>
            <p className="mb-3 text-sm leading-relaxed">
              La <strong>probabilité</strong> mesure la chance qu'un événement se produise. Pour un dé équilibré à 6 faces, chaque face a la même chance d'apparaître.
            </p>
            <FormulaBox variant="highlight" title="Probabilité d'un événement">
              P(événement) = Cas favorables / Cas possibles
            </FormulaBox>
            <p className="text-xs mt-3 leading-relaxed" style={{ opacity: 0.8 }}>
              <strong>Exemple :</strong> Probabilité d'obtenir un 6 = 1/6 ≈ 16.67%
            </p>
          </CollapsibleSection>

          <CollapsibleSection title="Équiprobabilité" icon={Lightbulb} defaultOpen={false}>
            <p className="mb-3 text-sm leading-relaxed">
              Un dé <strong>équilibré</strong> signifie que chaque face a exactement la même probabilité d'apparaître : 1/6.
            </p>
            <div className="space-y-2 text-xs font-mono bg-gray-50 p-3 rounded">
              <div className="flex justify-between">
                <span>P(1) =</span>
                <span className="font-bold">1/6 ≈ 16.67%</span>
              </div>
              <div className="flex justify-between">
                <span>P(2) =</span>
                <span className="font-bold">1/6 ≈ 16.67%</span>
              </div>
              <div className="flex justify-between">
                <span>...</span>
                <span className="font-bold">...</span>
              </div>
              <div className="flex justify-between">
                <span>P(6) =</span>
                <span className="font-bold">1/6 ≈ 16.67%</span>
              </div>
            </div>
          </CollapsibleSection>

          <section className="space-y-3">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: 'var(--color-primary)' }}>Actions</h3>
            <div className="space-y-2">
              <button
                onClick={() => rollDice()}
                disabled={isRolling}
                className="w-full py-3 rounded-lg text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-all hover:opacity-90"
                style={{
                  backgroundColor: 'var(--color-accent)',
                  color: 'white',
                  opacity: isRolling ? 0.5 : 1,
                  cursor: isRolling ? 'not-allowed' : 'pointer'
                }}
              >
                <Dices size={14} /> Lancer 1 fois
              </button>
              <button
                onClick={() => rollMultiple(10)}
                disabled={isRolling}
                className="w-full py-2 rounded-lg text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-all hover:opacity-90"
                style={{
                  backgroundColor: 'var(--color-secondary)',
                  color: 'white',
                  opacity: isRolling ? 0.5 : 1,
                  cursor: isRolling ? 'not-allowed' : 'pointer'
                }}
              >
                <Play size={14} /> Lancer 10 fois
              </button>
              <button
                onClick={() => rollMultiple(100)}
                disabled={isRolling}
                className="w-full py-2 rounded-lg text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-all hover:opacity-90"
                style={{
                  backgroundColor: 'var(--color-secondary)',
                  color: 'white',
                  opacity: isRolling ? 0.5 : 1,
                  cursor: isRolling ? 'not-allowed' : 'pointer'
                }}
              >
                <Play size={14} /> Lancer 100 fois
              </button>
              <button
                onClick={() => rollMultiple(1000)}
                disabled={isRolling}
                className="w-full py-2 rounded-lg text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-all hover:opacity-90"
                style={{
                  backgroundColor: 'var(--color-secondary)',
                  color: 'white',
                  opacity: isRolling ? 0.5 : 1,
                  cursor: isRolling ? 'not-allowed' : 'pointer'
                }}
              >
                <Play size={14} /> Lancer 1000 fois
              </button>
              <button
                onClick={reset}
                className="w-full py-2 text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-all hover:bg-gray-100 rounded-lg"
                style={{
                  color: 'var(--color-primary)'
                }}
              >
                <RotateCcw size={14} /> Réinitialiser
              </button>
            </div>
          </section>

          <CollapsibleSection title="Loi des Grands Nombres" icon={BarChart3} defaultOpen={true}>
            <p className="mb-3 text-sm leading-relaxed">
              Plus on lance le dé, plus la <strong>moyenne observée</strong> se rapproche de la <strong>moyenne théorique</strong> (3.5).
            </p>
            <FormulaBox variant="default" title="Espérance mathématique">
              E(X) = (1+2+3+4+5+6) / 6 = 3.5
            </FormulaBox>
            <p className="text-xs mt-3 leading-relaxed" style={{ opacity: 0.8 }}>
              C'est la valeur moyenne que l'on obtiendrait après un nombre infini de lancers.
            </p>
          </CollapsibleSection>

          <CollapsibleSection title="Statistiques en temps réel" icon={Calculator} defaultOpen={true}>
            <div className="space-y-2 text-xs font-mono">
              <div className="flex justify-between">
                <span>Nombre de lancers</span>
                <span style={{ color: 'var(--color-accent)', fontWeight: 'bold' }}>{totalRolls}</span>
              </div>
              <div className="flex justify-between">
                <span>Moyenne observée</span>
                <span style={{ color: 'var(--color-secondary)', fontWeight: 'bold' }}>{average.toFixed(3)}</span>
              </div>
              <div className="flex justify-between">
                <span>Moyenne théorique</span>
                <span style={{ color: 'var(--color-accent)', fontWeight: 'bold' }}>{expected.toFixed(3)}</span>
              </div>
              <div className="flex justify-between pt-2 mt-2" style={{ borderTop: '1px solid var(--color-border)' }}>
                <span>Écart</span>
                <span style={{ color: 'var(--color-destructive)', fontWeight: 'bold' }}>
                  {totalRolls > 0 ? Math.abs(average - expected).toFixed(3) : '—'}
                </span>
              </div>
            </div>
            {totalRolls > 0 && (
              <div className="mt-3 p-2 bg-blue-50 rounded text-xs leading-relaxed">
                {totalRolls < 10 && "🎲 Lancez plus de fois pour voir converger vers 3.5"}
                {totalRolls >= 10 && totalRolls < 100 && "📊 L'écart diminue progressivement"}
                {totalRolls >= 100 && totalRolls < 500 && "✨ Convergence visible !"}
                {totalRolls >= 500 && "🎯 Excellent ! La loi des grands nombres est démontrée"}
              </div>
            )}
          </CollapsibleSection>

          <CollapsibleSection title="Exemples de probabilités" icon={Lightbulb} defaultOpen={false}>
            <div className="space-y-3 text-xs">
              <div className="p-2 bg-gray-50 rounded">
                <div className="font-bold mb-1">Obtenir un nombre pair</div>
                <div className="font-mono">P = 3/6 = 1/2 = 50%</div>
                <div className="text-[10px] mt-1" style={{ opacity: 0.7 }}>
                  Cas favorables: {'{2, 4, 6}'}
                </div>
              </div>
              <div className="p-2 bg-gray-50 rounded">
                <div className="font-bold mb-1">Obtenir un nombre &gt; 4</div>
                <div className="font-mono">P = 2/6 = 1/3 ≈ 33.3%</div>
                <div className="text-[10px] mt-1" style={{ opacity: 0.7 }}>
                  Cas favorables: {'{5, 6}'}
                </div>
              </div>
              <div className="p-2 bg-gray-50 rounded">
                <div className="font-bold mb-1">Obtenir un multiple de 3</div>
                <div className="font-mono">P = 2/6 = 1/3 ≈ 33.3%</div>
                <div className="text-[10px] mt-1" style={{ opacity: 0.7 }}>
                  Cas favorables: {'{3, 6}'}
                </div>
              </div>
            </div>
          </CollapsibleSection>
        </div>
      </aside>

      {/* Main Canvas */}
      <main className="flex-1 relative overflow-hidden p-8" style={{ backgroundColor: 'var(--color-background)' }}>
        <div className="h-full flex flex-col">
          {/* Current roll display with animated dice */}
          <div className="mb-8">
            <div className="text-[10px] font-bold uppercase tracking-widest mb-4 text-center" style={{ color: 'var(--color-primary)', opacity: 0.6 }}>
              Résultat du lancer
            </div>
            <div className="flex justify-center">
              <div
                className="relative w-32 h-32 transition-transform duration-100"
                style={{
                  transform: isRolling ? 'rotate(360deg)' : 'rotate(0deg)',
                  transition: isRolling ? 'transform 0.1s linear' : 'transform 0.3s ease'
                }}
              >
                {currentRoll !== null ? (
                  renderDiceFace(currentRoll)
                ) : (
                  <div className="w-full h-full flex items-center justify-center border-2 border-dashed rounded-xl" style={{ borderColor: 'var(--color-border)' }}>
                    <Dices size={48} style={{ color: 'var(--color-border)' }} />
                  </div>
                )}
              </div>
            </div>
            {currentRoll !== null && (
              <div className="text-center mt-4">
                <div className="text-5xl font-bold" style={{ fontFamily: 'var(--font-fira-code)', color: 'var(--color-accent)' }}>
                  {currentRoll}
                </div>
                <div className="text-xs mt-2" style={{ opacity: 0.6 }}>
                  Probabilité : 1/6 ≈ 16.67%
                </div>
              </div>
            )}
          </div>

          {/* Histogram */}
          <div className="flex-1 flex flex-col">
            <div className="text-[10px] font-bold uppercase tracking-widest mb-4" style={{ color: 'var(--color-primary)' }}>
              Distribution des résultats ({totalRolls} lancer{totalRolls > 1 ? 's' : ''})
            </div>
            <div className="flex-1 flex items-end justify-around gap-4 px-8">
              {frequency.map((count, i) => {
                const height = totalRolls > 0 ? (count / maxFreq) * 100 : 0;
                const percentage = totalRolls > 0 ? ((count / totalRolls) * 100).toFixed(1) : '0.0';
                const theoreticalPercentage = (100 / 6).toFixed(1);
                const isCurrentValue = currentRoll === i + 1;

                return (
                  <div key={i} className="flex-1 flex flex-col items-center max-w-24">
                    <div className="text-sm font-mono mb-1" style={{ color: 'var(--color-foreground)', fontWeight: 'bold' }}>
                      {count}
                    </div>
                    <div className="text-[10px] font-mono mb-2" style={{ color: 'var(--color-foreground)', opacity: 0.6 }}>
                      {percentage}%
                    </div>
                    <div className="w-full relative" style={{ height: '250px' }}>
                      <div
                        className="absolute bottom-0 w-full rounded-t-lg transition-all duration-300"
                        style={{
                          height: `${height}%`,
                          backgroundColor: isCurrentValue ? 'var(--color-primary)' : 'var(--color-accent)',
                          opacity: isCurrentValue ? 1 : 0.8,
                          boxShadow: isCurrentValue ? '0 0 20px rgba(5, 150, 105, 0.5)' : 'none'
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
                    <div className="mt-3 w-12 h-12">
                      {renderDiceFace(i + 1)}
                    </div>
                  </div>
                );
              })}
            </div>
            {totalRolls > 10 && (
              <div className="mt-6 flex items-center justify-center gap-6 text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-3 rounded" style={{ backgroundColor: 'var(--color-accent)' }}></div>
                  <span>Fréquence observée</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-0.5 border-t-2 border-dashed" style={{ borderColor: 'var(--color-destructive)' }}></div>
                  <span>Fréquence théorique (16.7%)</span>
                </div>
              </div>
            )}
          </div>

          {/* Empty state */}
          {totalRolls === 0 && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center" style={{ color: 'var(--color-foreground)', opacity: 0.4 }}>
                <Dices size={64} className="mx-auto mb-4" />
                <p className="text-sm font-bold uppercase tracking-wider">Lancez le dé pour commencer l'expérience</p>
                <p className="text-xs mt-2">Observez la loi des grands nombres en action</p>
              </div>
            </div>
          )}
        </div>

        {/* Info panel */}
        {totalRolls > 0 && (
          <div className="absolute top-8 right-8 bg-white rounded-lg p-4 max-w-xs shadow-lg" style={{ border: '1px solid var(--color-border)' }}>
            <h3 className="text-sm font-bold mb-2" style={{ color: 'var(--color-accent)', fontFamily: 'var(--font-fira-code)' }}>
              💡 Le saviez-vous ?
            </h3>
            {totalRolls < 20 && (
              <p className="text-xs leading-relaxed">
                Avec peu de lancers, les résultats peuvent être très éloignés de la théorie. C'est normal !
              </p>
            )}
            {totalRolls >= 20 && totalRolls < 100 && (
              <p className="text-xs leading-relaxed">
                La distribution commence à se stabiliser. Chaque face devrait approcher 16.7%.
              </p>
            )}
            {totalRolls >= 100 && totalRolls < 500 && (
              <p className="text-xs leading-relaxed">
                Excellent ! Vous observez la <strong>loi des grands nombres</strong> : plus on lance, plus on se rapproche de la théorie.
              </p>
            )}
            {totalRolls >= 500 && (
              <p className="text-xs leading-relaxed">
                🎯 Bravo ! Avec {totalRolls} lancers, votre moyenne ({average.toFixed(2)}) est très proche de 3.5. La probabilité fonctionne !
              </p>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
