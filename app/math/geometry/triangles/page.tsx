'use client';

import { useState } from 'react';
import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import FormulaBox from '@/components/pedagogy/FormulaBox';
import { BookOpen, Triangle, Compass } from 'lucide-react';

type Point = { x: number; y: number };

export default function TrianglesPage() {
  const [vertexA, setVertexA] = useState<Point>({ x: 200, y: 100 });
  const [vertexB, setVertexB] = useState<Point>({ x: 100, y: 300 });
  const [vertexC, setVertexC] = useState<Point>({ x: 400, y: 280 });
  const [showCentroid, setShowCentroid] = useState(true);
  const [showCircumcircle, setShowCircumcircle] = useState(true);
  const [showMedians, setShowMedians] = useState(false);
  const [showAltitudes, setShowAltitudes] = useState(false);

  // Calculate triangle properties
  const sideA = Math.sqrt((vertexB.x - vertexC.x) ** 2 + (vertexB.y - vertexC.y) ** 2);
  const sideB = Math.sqrt((vertexA.x - vertexC.x) ** 2 + (vertexA.y - vertexC.y) ** 2);
  const sideC = Math.sqrt((vertexA.x - vertexB.x) ** 2 + (vertexA.y - vertexB.y) ** 2);

  const perimeter = sideA + sideB + sideC;
  const s = perimeter / 2; // semi-perimeter
  const area = Math.sqrt(s * (s - sideA) * (s - sideB) * (s - sideC)); // Heron's formula

  // Angles (in degrees)
  const angleA = Math.acos((sideB ** 2 + sideC ** 2 - sideA ** 2) / (2 * sideB * sideC)) * (180 / Math.PI);
  const angleB = Math.acos((sideA ** 2 + sideC ** 2 - sideB ** 2) / (2 * sideA * sideC)) * (180 / Math.PI);
  const angleC = 180 - angleA - angleB;

  // Centroid (center of gravity)
  const centroid: Point = {
    x: (vertexA.x + vertexB.x + vertexC.x) / 3,
    y: (vertexA.y + vertexB.y + vertexC.y) / 3,
  };

  // Circumcenter and circumradius
  const D = 2 * (vertexA.x * (vertexB.y - vertexC.y) + vertexB.x * (vertexC.y - vertexA.y) + vertexC.x * (vertexA.y - vertexB.y));
  const circumcenter: Point = {
    x: ((vertexA.x ** 2 + vertexA.y ** 2) * (vertexB.y - vertexC.y) +
        (vertexB.x ** 2 + vertexB.y ** 2) * (vertexC.y - vertexA.y) +
        (vertexC.x ** 2 + vertexC.y ** 2) * (vertexA.y - vertexB.y)) / D,
    y: ((vertexA.x ** 2 + vertexA.y ** 2) * (vertexC.x - vertexB.x) +
        (vertexB.x ** 2 + vertexB.y ** 2) * (vertexA.x - vertexC.x) +
        (vertexC.x ** 2 + vertexC.y ** 2) * (vertexB.x - vertexA.x)) / D,
  };
  const circumradius = Math.sqrt((circumcenter.x - vertexA.x) ** 2 + (circumcenter.y - vertexA.y) ** 2);

  // Midpoints for medians
  const midAB: Point = { x: (vertexA.x + vertexB.x) / 2, y: (vertexA.y + vertexB.y) / 2 };
  const midBC: Point = { x: (vertexB.x + vertexC.x) / 2, y: (vertexB.y + vertexC.y) / 2 };
  const midCA: Point = { x: (vertexC.x + vertexA.x) / 2, y: (vertexC.y + vertexA.y) / 2 };

  return (
    <div className="flex h-full bg-white overflow-hidden" style={{ color: 'var(--color-foreground)' }}>
      {/* Sidebar */}
      <aside className="w-80 flex flex-col z-20" style={{ borderRight: '1px solid var(--color-border)', backgroundColor: 'var(--color-muted)' }}>
        <div className="px-6 py-8" style={{ borderBottom: '1px solid var(--color-border)' }}>
          <h1 className="text-xl font-light tracking-tight uppercase italic mb-1" style={{ fontFamily: 'var(--font-fira-sans)' }}>Triangles</h1>
          <p className="text-[10px] uppercase tracking-widest font-bold" style={{ color: 'var(--color-primary)', opacity: 0.6 }}>Géométrie · Module T</p>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          <CollapsibleSection title="Propriétés" icon={BookOpen} defaultOpen={true}>
            <p className="mb-3">
              Le triangle est un polygone à trois côtés. La somme de ses angles intérieurs vaut toujours 180°.
            </p>
            <FormulaBox variant="highlight" title="Aire (Héron)">
              A = √(s(s-a)(s-b)(s-c))
            </FormulaBox>
            <p className="text-[10px] mt-2" style={{ opacity: 0.7 }}>
              où s = (a+b+c)/2 est le demi-périmètre
            </p>
          </CollapsibleSection>

          <section className="space-y-4">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: 'var(--color-primary)' }}>Affichage</h3>
            <div className="space-y-2">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input type="checkbox" checked={showCentroid} onChange={(e) => setShowCentroid(e.target.checked)} className="rounded" />
                <span className="text-xs">Centre de gravité</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input type="checkbox" checked={showCircumcircle} onChange={(e) => setShowCircumcircle(e.target.checked)} className="rounded" />
                <span className="text-xs">Cercle circonscrit</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input type="checkbox" checked={showMedians} onChange={(e) => setShowMedians(e.target.checked)} className="rounded" />
                <span className="text-xs">Médianes</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input type="checkbox" checked={showAltitudes} onChange={(e) => setShowAltitudes(e.target.checked)} className="rounded" />
                <span className="text-xs">Hauteurs</span>
              </label>
            </div>
          </section>

          <CollapsibleSection title="Mesures" icon={Triangle} defaultOpen={true}>
            <div className="space-y-2 text-xs font-mono">
              <div className="font-bold mb-2" style={{ color: 'var(--color-primary)' }}>Côtés</div>
              <div className="flex justify-between">
                <span>a (BC)</span>
                <span style={{ color: 'var(--color-secondary)' }}>{sideA.toFixed(1)} px</span>
              </div>
              <div className="flex justify-between">
                <span>b (AC)</span>
                <span style={{ color: 'var(--color-secondary)' }}>{sideB.toFixed(1)} px</span>
              </div>
              <div className="flex justify-between">
                <span>c (AB)</span>
                <span style={{ color: 'var(--color-secondary)' }}>{sideC.toFixed(1)} px</span>
              </div>

              <div className="font-bold mb-2 mt-3" style={{ color: 'var(--color-primary)' }}>Angles</div>
              <div className="flex justify-between">
                <span>∠A</span>
                <span style={{ color: 'var(--color-accent)' }}>{angleA.toFixed(1)}°</span>
              </div>
              <div className="flex justify-between">
                <span>∠B</span>
                <span style={{ color: 'var(--color-accent)' }}>{angleB.toFixed(1)}°</span>
              </div>
              <div className="flex justify-between">
                <span>∠C</span>
                <span style={{ color: 'var(--color-accent)' }}>{angleC.toFixed(1)}°</span>
              </div>
              <div className="flex justify-between pt-2" style={{ borderTop: '1px solid var(--color-border)' }}>
                <span>Somme</span>
                <span style={{ color: 'var(--color-accent)' }}>{(angleA + angleB + angleC).toFixed(1)}°</span>
              </div>
            </div>
          </CollapsibleSection>

          <CollapsibleSection title="Calculs" icon={Compass} defaultOpen={false}>
            <div className="space-y-2 text-xs font-mono">
              <div className="flex justify-between">
                <span>Périmètre</span>
                <span style={{ color: 'var(--color-secondary)' }}>{perimeter.toFixed(1)} px</span>
              </div>
              <div className="flex justify-between">
                <span>Aire</span>
                <span style={{ color: 'var(--color-accent)' }}>{area.toFixed(1)} px²</span>
              </div>
              <div className="flex justify-between">
                <span>Rayon circonscrit</span>
                <span style={{ color: 'var(--color-secondary)' }}>{circumradius.toFixed(1)} px</span>
              </div>
            </div>
          </CollapsibleSection>
        </div>
      </aside>

      {/* Main Canvas */}
      <main className="flex-1 relative overflow-hidden flex items-center justify-center" style={{ backgroundColor: 'var(--color-background)' }}>
        <svg width="600" height="600" viewBox="0 0 600 600">
          {/* Grid background */}
          <defs>
            <pattern id="grid-triangles" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(0,0,0,0.05)" strokeWidth="0.5"/>
            </pattern>
          </defs>
          <rect width="600" height="600" fill="url(#grid-triangles)" />

          {/* Circumcircle */}
          {showCircumcircle && (
            <>
              <circle
                cx={circumcenter.x}
                cy={circumcenter.y}
                r={circumradius}
                fill="none"
                stroke="var(--color-secondary)"
                strokeWidth="2"
                strokeDasharray="5,5"
                opacity="0.5"
              />
              <circle cx={circumcenter.x} cy={circumcenter.y} r="4" fill="var(--color-secondary)" />
              <text x={circumcenter.x + 10} y={circumcenter.y - 10} style={{ fill: 'var(--color-secondary)', fontSize: '12px', fontWeight: 'bold' }}>O</text>
            </>
          )}

          {/* Medians */}
          {showMedians && (
            <>
              <line x1={vertexA.x} y1={vertexA.y} x2={midBC.x} y2={midBC.y} stroke="var(--color-accent)" strokeWidth="1" opacity="0.6" strokeDasharray="3,3" />
              <line x1={vertexB.x} y1={vertexB.y} x2={midCA.x} y2={midCA.y} stroke="var(--color-accent)" strokeWidth="1" opacity="0.6" strokeDasharray="3,3" />
              <line x1={vertexC.x} y1={vertexC.y} x2={midAB.x} y2={midAB.y} stroke="var(--color-accent)" strokeWidth="1" opacity="0.6" strokeDasharray="3,3" />
            </>
          )}

          {/* Triangle */}
          <polygon
            points={`${vertexA.x},${vertexA.y} ${vertexB.x},${vertexB.y} ${vertexC.x},${vertexC.y}`}
            fill="rgba(5, 150, 105, 0.1)"
            stroke="var(--color-accent)"
            strokeWidth="3"
          />

          {/* Vertices */}
          <circle
            cx={vertexA.x}
            cy={vertexA.y}
            r="8"
            fill="var(--color-accent)"
            className="cursor-move"
            onMouseDown={(e) => {
              const svg = e.currentTarget.ownerSVGElement;
              if (!svg) return;
              const handleMove = (me: MouseEvent) => {
                const rect = svg.getBoundingClientRect();
                const x = me.clientX - rect.left;
                const y = me.clientY - rect.top;
                setVertexA({ x: Math.max(50, Math.min(550, x)), y: Math.max(50, Math.min(550, y)) });
              };
              window.addEventListener('mousemove', handleMove);
              window.addEventListener('mouseup', () => window.removeEventListener('mousemove', handleMove), { once: true });
            }}
          />
          <text x={vertexA.x} y={vertexA.y - 15} textAnchor="middle" style={{ fill: 'var(--color-foreground)', fontSize: '14px', fontWeight: 'bold' }}>A</text>

          <circle
            cx={vertexB.x}
            cy={vertexB.y}
            r="8"
            fill="var(--color-accent)"
            className="cursor-move"
            onMouseDown={(e) => {
              const svg = e.currentTarget.ownerSVGElement;
              if (!svg) return;
              const handleMove = (me: MouseEvent) => {
                const rect = svg.getBoundingClientRect();
                const x = me.clientX - rect.left;
                const y = me.clientY - rect.top;
                setVertexB({ x: Math.max(50, Math.min(550, x)), y: Math.max(50, Math.min(550, y)) });
              };
              window.addEventListener('mousemove', handleMove);
              window.addEventListener('mouseup', () => window.removeEventListener('mousemove', handleMove), { once: true });
            }}
          />
          <text x={vertexB.x} y={vertexB.y + 25} textAnchor="middle" style={{ fill: 'var(--color-foreground)', fontSize: '14px', fontWeight: 'bold' }}>B</text>

          <circle
            cx={vertexC.x}
            cy={vertexC.y}
            r="8"
            fill="var(--color-accent)"
            className="cursor-move"
            onMouseDown={(e) => {
              const svg = e.currentTarget.ownerSVGElement;
              if (!svg) return;
              const handleMove = (me: MouseEvent) => {
                const rect = svg.getBoundingClientRect();
                const x = me.clientX - rect.left;
                const y = me.clientY - rect.top;
                setVertexC({ x: Math.max(50, Math.min(550, x)), y: Math.max(50, Math.min(550, y)) });
              };
              window.addEventListener('mousemove', handleMove);
              window.addEventListener('mouseup', () => window.removeEventListener('mousemove', handleMove), { once: true });
            }}
          />
          <text x={vertexC.x} y={vertexC.y + 25} textAnchor="middle" style={{ fill: 'var(--color-foreground)', fontSize: '14px', fontWeight: 'bold' }}>C</text>

          {/* Centroid */}
          {showCentroid && (
            <>
              <circle cx={centroid.x} cy={centroid.y} r="6" fill="var(--color-destructive)" />
              <text x={centroid.x + 12} y={centroid.y + 5} style={{ fill: 'var(--color-destructive)', fontSize: '12px', fontWeight: 'bold' }}>G</text>
            </>
          )}
        </svg>

        {/* Info panel */}
        <div className="absolute top-6 right-6 bg-white rounded-lg p-4 max-w-xs" style={{ border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-md)' }}>
          <h3 className="text-sm font-bold mb-2" style={{ color: 'var(--color-accent)', fontFamily: 'var(--font-fira-code)' }}>Triangle Interactif</h3>
          <p className="text-xs mb-3" style={{ color: 'var(--color-foreground)', opacity: 0.8 }}>
            Déplacez les sommets A, B, C pour modifier le triangle.
          </p>
          <div className="text-xs space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full" style={{ backgroundColor: 'var(--color-accent)' }}></div>
              <span>Sommets (déplaçables)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full" style={{ backgroundColor: 'var(--color-destructive)' }}></div>
              <span>Centre de gravité G</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full" style={{ backgroundColor: 'var(--color-secondary)' }}></div>
              <span>Centre du cercle O</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
