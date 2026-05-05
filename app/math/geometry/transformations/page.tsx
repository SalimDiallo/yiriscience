'use client';

import CollapsibleSection from '@/components/pedagogy/CollapsibleSection';
import GuidedExample from '@/components/pedagogy/GuidedExample';
import {
    BookOpen,
    Calculator,
    FlipHorizontal,
    Lightbulb,
    Maximize2,
    Minus,
    Move,
    Plus,
    RotateCw,
    Target,
    Trash2
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

type Point = { x: number; y: number };

type TransformationType = 'translation' | 'rotation' | 'scaling' | 'reflection';

interface Transformation {
  id: string;
  type: TransformationType;
  // Translation
  dx?: number;
  dy?: number;
  // Rotation
  angle?: number;
  centerX?: number;
  centerY?: number;
  // Scaling
  scaleX?: number;
  scaleY?: number;
  // Reflection
  axis?: 'x' | 'y' | 'line';
  lineAngle?: number;
}

type ShapeType = 'triangle' | 'square' | 'pentagon';

export default function GeometricTransformationsPage() {
  const [shapeType, setShapeType] = useState<ShapeType>('triangle');
  const [transformations, setTransformations] = useState<Transformation[]>([]);
  const [selectedTransform, setSelectedTransform] = useState<TransformationType>('translation');

  // Transformation parameters
  const [translateX, setTranslateX] = useState(0);
  const [translateY, setTranslateY] = useState(0);
  const [rotationAngle, setRotationAngle] = useState(0);
  const [scaleFactorX, setScaleFactorX] = useState(1);
  const [scaleFactorY, setScaleFactorY] = useState(1);
  const [reflectionAxis, setReflectionAxis] = useState<'x' | 'y'>('x');

  // Pan and Zoom states
  const [viewState, setViewState] = useState({ x: 0, y: 0, zoom: 1 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });

  // Drag states
  const [draggedVertex, setDraggedVertex] = useState<number | null>(null);
  const [hoveredVertex, setHoveredVertex] = useState<number | null>(null);
  const [dragInfo, setDragInfo] = useState<{ x: number; y: number } | null>(null);

  // Refs
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });

  // Original shape vertices (centered at origin)
  const originalShapes: Record<ShapeType, Point[]> = useMemo(() => ({
    triangle: [
      { x: 0, y: -50 },
      { x: -43, y: 25 },
      { x: 43, y: 25 }
    ],
    square: [
      { x: -35, y: -35 },
      { x: 35, y: -35 },
      { x: 35, y: 35 },
      { x: -35, y: 35 }
    ],
    pentagon: [
      { x: 0, y: -40 },
      { x: 38, y: -12 },
      { x: 23, y: 32 },
      { x: -23, y: 32 },
      { x: -38, y: -12 }
    ]
  }), []);

  // Apply a single transformation to a point
  const applyTransformation = useCallback((point: Point, transform: Transformation): Point => {
    let { x, y } = point;

    switch (transform.type) {
      case 'translation':
        return {
          x: x + (transform.dx || 0),
          y: y + (transform.dy || 0)
        };

      case 'rotation': {
        const angle = (transform.angle || 0) * Math.PI / 180;
        const cx = transform.centerX || 0;
        const cy = transform.centerY || 0;
        const dx = x - cx;
        const dy = y - cy;
        return {
          x: cx + dx * Math.cos(angle) - dy * Math.sin(angle),
          y: cy + dx * Math.sin(angle) + dy * Math.cos(angle)
        };
      }

      case 'scaling': {
        const sx = transform.scaleX || 1;
        const sy = transform.scaleY || 1;
        return {
          x: x * sx,
          y: y * sy
        };
      }

      case 'reflection': {
        if (transform.axis === 'x') {
          return { x, y: -y };
        } else if (transform.axis === 'y') {
          return { x: -x, y };
        }
        return { x, y };
      }

      default:
        return { x, y };
    }
  }, []);

  // Apply all transformations in sequence
  const transformedShape = useMemo(() => {
    const baseShape = originalShapes[shapeType];

    return baseShape.map(point => {
      let transformed = { ...point };
      for (const transform of transformations) {
        transformed = applyTransformation(transformed, transform);
      }
      return transformed;
    });
  }, [shapeType, transformations, originalShapes, applyTransformation]);

  const addTransformation = useCallback(() => {
    const newTransform: Transformation = {
      id: `${selectedTransform}-${Date.now()}`,
      type: selectedTransform
    };

    switch (selectedTransform) {
      case 'translation':
        newTransform.dx = translateX;
        newTransform.dy = translateY;
        break;
      case 'rotation':
        newTransform.angle = rotationAngle;
        newTransform.centerX = 0;
        newTransform.centerY = 0;
        break;
      case 'scaling':
        newTransform.scaleX = scaleFactorX;
        newTransform.scaleY = scaleFactorY;
        break;
      case 'reflection':
        newTransform.axis = reflectionAxis;
        break;
    }

    setTransformations(prev => [...prev, newTransform]);
  }, [selectedTransform, translateX, translateY, rotationAngle, scaleFactorX, scaleFactorY, reflectionAxis]);

  const removeTransformation = useCallback((id: string) => {
    setTransformations(prev => prev.filter(t => t.id !== id));
  }, []);

  const clearTransformations = useCallback(() => {
    setTransformations([]);
  }, []);

  // Example transformations
  const applyRotation = useCallback(() => {
    setTransformations([{
      id: 'example-rotation',
      type: 'rotation',
      angle: 90,
      centerX: 0,
      centerY: 0
    }]);
  }, []);

  const applyReflection = useCallback(() => {
    setTransformations([{
      id: 'example-reflection',
      type: 'reflection',
      axis: 'y'
    }]);
  }, []);

  const applyComposite = useCallback(() => {
    setTransformations([
      {
        id: 'composite-1',
        type: 'rotation',
        angle: 45,
        centerX: 0,
        centerY: 0
      },
      {
        id: 'composite-2',
        type: 'scaling',
        scaleX: 1.5,
        scaleY: 1.5
      },
      {
        id: 'composite-3',
        type: 'translation',
        dx: 80,
        dy: -40
      }
    ]);
  }, []);

  // Convert points to SVG path
  const pointsToPath = (points: Point[]): string => {
    if (points.length === 0) return '';
    const first = points[0];
    let path = `M ${first.x} ${first.y}`;
    for (let i = 1; i < points.length; i++) {
      path += ` L ${points[i].x} ${points[i].y}`;
    }
    path += ' Z';
    return path;
  };

  const getTransformLabel = (transform: Transformation): string => {
    switch (transform.type) {
      case 'translation':
        return `Translation (${transform.dx}, ${transform.dy})`;
      case 'rotation':
        return `Rotation ${transform.angle}°`;
      case 'scaling':
        return `Homothétie (${transform.scaleX}, ${transform.scaleY})`;
      case 'reflection':
        return `Réflexion (axe ${transform.axis})`;
      default:
        return '';
    }
  };

  // Update dimensions on resize
  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setDimensions({ width: rect.width, height: rect.height });
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  // Pan and Zoom handlers
  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const zoomSpeed = 0.001;
    const delta = -e.deltaY * zoomSpeed;
    setViewState(prev => ({
      ...prev,
      zoom: Math.max(0.1, Math.min(10, prev.zoom * (1 + delta)))
    }));
  }, []);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (draggedVertex !== null) return;
    setIsPanning(true);
    setPanStart({ x: e.clientX - viewState.x, y: e.clientY - viewState.y });
  }, [viewState, draggedVertex]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!svgRef.current || !containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();

    if (isPanning && draggedVertex === null) {
      setViewState(prev => ({
        ...prev,
        x: e.clientX - panStart.x,
        y: e.clientY - panStart.y
      }));
    } else if (draggedVertex !== null) {
      // Convert mouse position to SVG coordinates
      const mx = (e.clientX - rect.left - dimensions.width / 2 - viewState.x) / viewState.zoom;
      const my = (dimensions.height / 2 + viewState.y - (e.clientY - rect.top)) / viewState.zoom;

      setDragInfo({ x: mx, y: my });

      // Update the vertex position by reverse-applying transformations
      // For simplicity, we'll modify the last transformation to achieve the desired position
      if (transformations.length > 0) {
        // Calculate what the vertex should be before the last transformation
        const lastTransform = transformations[transformations.length - 1];
        const originalVertex = originalShapes[shapeType][draggedVertex];

        // Apply all transformations except the last one
        let intermediatePoint = { ...originalVertex };
        for (let i = 0; i < transformations.length - 1; i++) {
          intermediatePoint = applyTransformation(intermediatePoint, transformations[i]);
        }

        // Calculate the required transformation to reach the mouse position
        if (lastTransform.type === 'translation') {
          const newDx = mx - intermediatePoint.x;
          const newDy = my - intermediatePoint.y;
          const newTransforms = [...transformations];
          newTransforms[newTransforms.length - 1] = {
            ...lastTransform,
            dx: newDx,
            dy: newDy
          };
          setTransformations(newTransforms);
        }
      }
    }
  }, [isPanning, draggedVertex, panStart, viewState, dimensions, transformations, shapeType, originalShapes, applyTransformation]);

  const handleMouseUp = useCallback(() => {
    setIsPanning(false);
    setDraggedVertex(null);
    setDragInfo(null);
  }, []);

  const handleVertexMouseDown = useCallback((e: React.MouseEvent, index: number) => {
    e.stopPropagation();
    setDraggedVertex(index);
  }, []);

  const zoomIn = useCallback(() => {
    setViewState(prev => ({ ...prev, zoom: Math.min(10, prev.zoom * 1.2) }));
  }, []);

  const zoomOut = useCallback(() => {
    setViewState(prev => ({ ...prev, zoom: Math.max(0.1, prev.zoom / 1.2) }));
  }, []);

  const resetView = useCallback(() => {
    setViewState({ x: 0, y: 0, zoom: 1 });
  }, []);

  return (
    <div className="min-h-screen" style={{
      backgroundColor: 'var(--color-background)',
      color: 'var(--color-foreground)'
    }}>

      {/* Main Content */}
      <main style={{
        display: 'flex',
        height: 'calc(100vh - 140px)',
        overflow: 'hidden'
      }}>
        <div style={{
          display: 'flex',
          width: '100%',
          gap: 'var(--space-lg)'
        }}>
          {/* Sidebar */}
          <aside style={{
            width: '320px',
            flexShrink: 0,
            overflowY: 'auto',
            padding: 'var(--space-lg)',
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--space-md)'
          }}>
            {/* Shape Selection */}
            <div style={{
              backgroundColor: 'var(--color-surface)',
              borderRadius: 'var(--radius-lg)',
              padding: 'var(--space-lg)',
              boxShadow: 'var(--shadow-sm)'
            }}>
              <h3 style={{
                fontSize: '1rem',
                fontWeight: 600,
                marginBottom: 'var(--space-md)',
                fontFamily: 'var(--font-fira-code)'
              }}>
                Forme de base
              </h3>
              <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                {(['triangle', 'square', 'pentagon'] as ShapeType[]).map(shape => (
                  <button
                    key={shape}
                    onClick={() => setShapeType(shape)}
                    style={{
                      flex: 1,
                      padding: 'var(--space-sm)',
                      backgroundColor: shapeType === shape ? 'var(--color-primary)' : 'transparent',
                      color: shapeType === shape ? 'var(--color-on-primary)' : 'var(--color-foreground)',
                      border: `1px solid ${shapeType === shape ? 'var(--color-primary)' : 'var(--color-border)'}`,
                      borderRadius: 'var(--radius-md)',
                      cursor: 'pointer',
                      fontSize: '0.85rem',
                      fontWeight: 500,
                      transition: `all var(--transition-base)`
                    }}
                  >
                    {shape === 'triangle' ? 'Triangle' : shape === 'square' ? 'Carré' : 'Pentagone'}
                  </button>
                ))}
              </div>
            </div>

            {/* Transformation Type */}
            <div style={{
              backgroundColor: 'var(--color-surface)',
              borderRadius: 'var(--radius-lg)',
              padding: 'var(--space-lg)',
              boxShadow: 'var(--shadow-sm)'
            }}>
              <h3 style={{
                fontSize: '1rem',
                fontWeight: 600,
                marginBottom: 'var(--space-md)',
                fontFamily: 'var(--font-fira-code)'
              }}>
                Type de transformation
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                {[
                  { type: 'translation' as TransformationType, label: 'Translation', icon: Move },
                  { type: 'rotation' as TransformationType, label: 'Rotation', icon: RotateCw },
                  { type: 'scaling' as TransformationType, label: 'Homothétie', icon: Maximize2 },
                  { type: 'reflection' as TransformationType, label: 'Réflexion', icon: FlipHorizontal }
                ].map(({ type, label, icon: Icon }) => (
                  <button
                    key={type}
                    onClick={() => setSelectedTransform(type)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 'var(--space-sm)',
                      padding: 'var(--space-sm) var(--space-md)',
                      backgroundColor: selectedTransform === type ? 'var(--color-accent)' : 'transparent',
                      color: selectedTransform === type ? 'white' : 'var(--color-foreground)',
                      border: `1px solid ${selectedTransform === type ? 'var(--color-accent)' : 'var(--color-border)'}`,
                      borderRadius: 'var(--radius-md)',
                      cursor: 'pointer',
                      fontSize: '0.9rem',
                      fontWeight: 500,
                      transition: `all var(--transition-base)`,
                      textAlign: 'left'
                    }}
                  >
                    <Icon size={16} />
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Transformation Parameters */}
            <div style={{
              backgroundColor: 'var(--color-surface)',
              borderRadius: 'var(--radius-lg)',
              padding: 'var(--space-lg)',
              boxShadow: 'var(--shadow-sm)'
            }}>
              <h3 style={{
                fontSize: '1rem',
                fontWeight: 600,
                marginBottom: 'var(--space-md)',
                fontFamily: 'var(--font-fira-code)'
              }}>
                Paramètres
              </h3>

              {selectedTransform === 'translation' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                  <div>
                    <label style={{
                      display: 'block',
                      fontSize: '0.85rem',
                      fontWeight: 500,
                      marginBottom: 'var(--space-xs)',
                      color: 'var(--color-muted-foreground)'
                    }}>
                      Translation X: {translateX}
                    </label>
                    <input
                      type="range"
                      min="-150"
                      max="150"
                      value={translateX}
                      onChange={(e) => setTranslateX(Number(e.target.value))}
                      style={{ width: '100%' }}
                    />
                  </div>
                  <div>
                    <label style={{
                      display: 'block',
                      fontSize: '0.85rem',
                      fontWeight: 500,
                      marginBottom: 'var(--space-xs)',
                      color: 'var(--color-muted-foreground)'
                    }}>
                      Translation Y: {translateY}
                    </label>
                    <input
                      type="range"
                      min="-150"
                      max="150"
                      value={translateY}
                      onChange={(e) => setTranslateY(Number(e.target.value))}
                      style={{ width: '100%' }}
                    />
                  </div>
                </div>
              )}

              {selectedTransform === 'rotation' && (
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '0.85rem',
                    fontWeight: 500,
                    marginBottom: 'var(--space-xs)',
                    color: 'var(--color-muted-foreground)'
                  }}>
                    Angle: {rotationAngle}°
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="360"
                    value={rotationAngle}
                    onChange={(e) => setRotationAngle(Number(e.target.value))}
                    style={{ width: '100%' }}
                  />
                </div>
              )}

              {selectedTransform === 'scaling' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                  <div>
                    <label style={{
                      display: 'block',
                      fontSize: '0.85rem',
                      fontWeight: 500,
                      marginBottom: 'var(--space-xs)',
                      color: 'var(--color-muted-foreground)'
                    }}>
                      Facteur X: {scaleFactorX.toFixed(2)}
                    </label>
                    <input
                      type="range"
                      min="0.25"
                      max="3"
                      step="0.25"
                      value={scaleFactorX}
                      onChange={(e) => setScaleFactorX(Number(e.target.value))}
                      style={{ width: '100%' }}
                    />
                  </div>
                  <div>
                    <label style={{
                      display: 'block',
                      fontSize: '0.85rem',
                      fontWeight: 500,
                      marginBottom: 'var(--space-xs)',
                      color: 'var(--color-muted-foreground)'
                    }}>
                      Facteur Y: {scaleFactorY.toFixed(2)}
                    </label>
                    <input
                      type="range"
                      min="0.25"
                      max="3"
                      step="0.25"
                      value={scaleFactorY}
                      onChange={(e) => setScaleFactorY(Number(e.target.value))}
                      style={{ width: '100%' }}
                    />
                  </div>
                </div>
              )}

              {selectedTransform === 'reflection' && (
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '0.85rem',
                    fontWeight: 500,
                    marginBottom: 'var(--space-sm)',
                    color: 'var(--color-muted-foreground)'
                  }}>
                    Axe de réflexion
                  </label>
                  <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                    {(['x', 'y'] as const).map(axis => (
                      <button
                        key={axis}
                        onClick={() => setReflectionAxis(axis)}
                        style={{
                          flex: 1,
                          padding: 'var(--space-sm)',
                          backgroundColor: reflectionAxis === axis ? 'var(--color-accent)' : 'transparent',
                          color: reflectionAxis === axis ? 'white' : 'var(--color-foreground)',
                          border: `1px solid ${reflectionAxis === axis ? 'var(--color-accent)' : 'var(--color-border)'}`,
                          borderRadius: 'var(--radius-md)',
                          cursor: 'pointer',
                          fontSize: '0.9rem',
                          fontWeight: 500,
                          transition: `all var(--transition-base)`
                        }}
                      >
                        Axe {axis.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <button
                onClick={addTransformation}
                style={{
                  marginTop: 'var(--space-md)',
                  width: '100%',
                  padding: 'var(--space-sm) var(--space-md)',
                  backgroundColor: 'var(--color-primary)',
                  color: 'var(--color-on-primary)',
                  border: 'none',
                  borderRadius: 'var(--radius-md)',
                  cursor: 'pointer',
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 'var(--space-sm)',
                  transition: `all var(--transition-base)`
                }}
              >
                <Plus size={16} />
                Ajouter la transformation
              </button>
            </div>

            {/* Applied Transformations */}
            {transformations.length > 0 && (
              <div style={{
                backgroundColor: 'var(--color-surface)',
                borderRadius: 'var(--radius-lg)',
                padding: 'var(--space-lg)',
                boxShadow: 'var(--shadow-sm)'
              }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 'var(--space-md)'
                }}>
                  <h3 style={{
                    fontSize: '1rem',
                    fontWeight: 600,
                    margin: 0,
                    fontFamily: 'var(--font-fira-code)'
                  }}>
                    Transformations appliquées
                  </h3>
                  <button
                    onClick={clearTransformations}
                    style={{
                      padding: 'var(--space-xs) var(--space-sm)',
                      backgroundColor: 'transparent',
                      color: 'var(--color-destructive)',
                      border: `1px solid var(--color-destructive)`,
                      borderRadius: 'var(--radius-sm)',
                      cursor: 'pointer',
                      fontSize: '0.8rem',
                      fontWeight: 500,
                      transition: `all var(--transition-base)`
                    }}
                  >
                    Tout effacer
                  </button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                  {transformations.map((transform, index) => (
                    <div
                      key={transform.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: 'var(--space-sm)',
                        backgroundColor: 'var(--color-muted)',
                        borderRadius: 'var(--radius-md)',
                        fontSize: '0.85rem'
                      }}
                    >
                      <span>
                        {index + 1}. {getTransformLabel(transform)}
                      </span>
                      <button
                        onClick={() => removeTransformation(transform.id)}
                        style={{
                          padding: 'var(--space-xs)',
                          backgroundColor: 'transparent',
                          color: 'var(--color-destructive)',
                          border: 'none',
                          borderRadius: 'var(--radius-sm)',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          transition: `opacity var(--transition-base)`
                        }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </aside>

          {/* Main Canvas Area */}
          <div style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            position: 'relative',
            overflow: 'hidden'
          }}>
            {/* Canvas */}
            <div
              ref={containerRef}
              style={{
                flex: 1,
                backgroundColor: 'var(--color-surface)',
                position: 'relative',
                cursor: isPanning ? 'grabbing' : 'grab',
                overflow: 'hidden',
                userSelect: 'none'
              }}
              onWheel={handleWheel}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
            >
              {/* Drag Info Display */}
              {dragInfo && draggedVertex !== null && (
                <div style={{
                  position: 'absolute',
                  top: '20px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  backgroundColor: 'rgba(0, 0, 0, 0.85)',
                  color: 'white',
                  padding: '8px 16px',
                  borderRadius: '8px',
                  fontFamily: 'var(--font-fira-code)',
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  pointerEvents: 'none',
                  zIndex: 100,
                  boxShadow: '0 4px 6px rgba(0, 0, 0, 0.3)'
                }}>
                  Point {draggedVertex + 1}: ({Math.round(dragInfo.x)}, {Math.round(dragInfo.y)})
                </div>
              )}

              {/* Zoom Controls */}
              <div style={{
                position: 'absolute',
                bottom: '20px',
                right: '20px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                zIndex: 10
              }}>
                <button
                  onClick={zoomIn}
                  style={{
                    width: '40px',
                    height: '40px',
                    backgroundColor: 'white',
                    border: '2px solid var(--color-border)',
                    borderRadius: 'var(--radius-md)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.2s',
                    boxShadow: 'var(--shadow-sm)'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'var(--color-muted)';
                    e.currentTarget.style.borderColor = 'var(--color-primary)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'white';
                    e.currentTarget.style.borderColor = 'var(--color-border)';
                  }}
                >
                  <Plus size={20} />
                </button>
                <div style={{
                  backgroundColor: 'white',
                  border: '2px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)',
                  padding: '6px 12px',
                  textAlign: 'center',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  fontFamily: 'var(--font-fira-code)',
                  boxShadow: 'var(--shadow-sm)'
                }}>
                  {viewState.zoom.toFixed(1)}×
                </div>
                <button
                  onClick={zoomOut}
                  style={{
                    width: '40px',
                    height: '40px',
                    backgroundColor: 'white',
                    border: '2px solid var(--color-border)',
                    borderRadius: 'var(--radius-md)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.2s',
                    boxShadow: 'var(--shadow-sm)'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'var(--color-muted)';
                    e.currentTarget.style.borderColor = 'var(--color-primary)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'white';
                    e.currentTarget.style.borderColor = 'var(--color-border)';
                  }}
                >
                  <Minus size={20} />
                </button>
                <button
                  onClick={resetView}
                  style={{
                    backgroundColor: 'white',
                    border: '2px solid var(--color-border)',
                    borderRadius: 'var(--radius-md)',
                    padding: '6px 12px',
                    cursor: 'pointer',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    transition: 'all 0.2s',
                    boxShadow: 'var(--shadow-sm)'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'var(--color-muted)';
                    e.currentTarget.style.borderColor = 'var(--color-primary)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'white';
                    e.currentTarget.style.borderColor = 'var(--color-border)';
                  }}
                >
                  Reset
                </button>
              </div>

              <svg
                ref={svgRef}
                style={{
                  width: '100%',
                  height: '100%',
                  backgroundColor: 'white'
                }}
                viewBox={`0 0 ${dimensions.width} ${dimensions.height}`}
              >
                {/* Definitions */}
                <defs>
                  <pattern id="grid" width={20 * viewState.zoom} height={20 * viewState.zoom} patternUnits="userSpaceOnUse" x={viewState.x % (20 * viewState.zoom)} y={viewState.y % (20 * viewState.zoom)}>
                    <path
                      d={`M ${20 * viewState.zoom} 0 L 0 0 0 ${20 * viewState.zoom}`}
                      fill="none"
                      stroke="#E5E7EB"
                      strokeWidth="0.5"
                    />
                  </pattern>
                  <marker id="arrowAxisX" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto" markerUnits="strokeWidth">
                    <path d="M0,0 L0,6 L8,3 z" fill="#6B7280" />
                  </marker>
                  <marker id="arrowAxisY" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto" markerUnits="strokeWidth">
                    <path d="M0,0 L0,6 L8,3 z" fill="#6B7280" />
                  </marker>
                </defs>

                {/* Grid background */}
                <rect x="0" y="0" width={dimensions.width} height={dimensions.height} fill="url(#grid)" />

                {/* Main group with pan/zoom transform */}
                <g transform={`translate(${dimensions.width / 2 + viewState.x}, ${dimensions.height / 2 + viewState.y}) scale(${viewState.zoom}, ${-viewState.zoom})`}>

                  {/* Axes avec flèches et labels */}
                  <line
                    x1="-1000" y1="0" x2="1000" y2="0"
                    stroke="#6B7280" strokeWidth={2 / viewState.zoom}
                    markerEnd="url(#arrowAxisX)"
                  />
                  <line
                    x1="0" y1="-1000" x2="0" y2="1000"
                    stroke="#6B7280" strokeWidth={2 / viewState.zoom}
                    markerEnd="url(#arrowAxisY)"
                  />

                  {/* Labels des axes */}
                  <text x="235" y="-15" fontSize={14 / viewState.zoom} fontWeight="bold" fill="#374151" transform="scale(1, -1)">x</text>
                  <text x="-25" y="-185" fontSize={14 / viewState.zoom} fontWeight="bold" fill="#374151" transform="scale(1, -1)">y</text>

                  {/* Marqueurs numériques sur les axes */}
                  {[-200, -100, 100, 200].map(x => (
                    <g key={`x-${x}`}>
                      <line x1={x} y1="-3" x2={x} y2="3" stroke="#6B7280" strokeWidth={1 / viewState.zoom} />
                      <text x={x} y="-18" fontSize={10 / viewState.zoom} fill="#6B7280" textAnchor="middle" fontFamily="monospace" transform="scale(1, -1)">
                        {x}
                      </text>
                    </g>
                  ))}
                  {[-150, -50, 50, 150].map(y => (
                    <g key={`y-${y}`}>
                      <line x1="-3" y1={y} x2="3" y2={y} stroke="#6B7280" strokeWidth={1 / viewState.zoom} />
                      <text x="-15" y={-y - 4} fontSize={10 / viewState.zoom} fill="#6B7280" textAnchor="end" fontFamily="monospace" transform="scale(1, -1)">
                        {y}
                      </text>
                    </g>
                  ))}

                  {/* Origin label */}
                  <circle cx="0" cy="0" r={3 / viewState.zoom} fill="#374151" />
                  <text x={8 / viewState.zoom} y={-8 / viewState.zoom} fontSize={11 / viewState.zoom} fontWeight="bold" fill="#374151" transform="scale(1, -1)">O</text>

                  {/* Original shape (light) */}
                  <path
                    d={pointsToPath(originalShapes[shapeType])}
                    fill="var(--color-muted)"
                    stroke="var(--color-border)"
                    strokeWidth={2 / viewState.zoom}
                    opacity="0.4"
                  />

                  {/* Labels des sommets de la forme originale */}
                  {transformations.length === 0 && originalShapes[shapeType].map((point, index) => (
                    <g key={`orig-vertex-${index}`}>
                      <circle cx={point.x} cy={point.y} r={3 / viewState.zoom} fill="#9CA3AF" opacity="0.6" />
                      <text
                        x={point.x + (point.x > 0 ? 12 : -12)}
                        y={-(point.y + (point.y < 0 ? -8 : 12))}
                        fontSize={9 / viewState.zoom}
                        fill="#6B7280"
                        fontFamily="monospace"
                        textAnchor={point.x > 0 ? "start" : "end"}
                        transform="scale(1, -1)"
                      >
                        ({Math.round(point.x)}, {Math.round(point.y)})
                      </text>
                    </g>
                  ))}

                  {/* Transformation axes/lines */}
                  {transformations.map((transform) => {
                    if (transform.type === 'reflection') {
                      if (transform.axis === 'x') {
                        return (
                          <line
                            key={transform.id}
                            x1="-1000"
                            y1="0"
                            x2="1000"
                            y2="0"
                            stroke="var(--color-accent)"
                            strokeWidth={2 / viewState.zoom}
                            strokeDasharray={`${5 / viewState.zoom},${5 / viewState.zoom}`}
                          />
                        );
                      } else if (transform.axis === 'y') {
                        return (
                          <line
                            key={transform.id}
                            x1="0"
                            y1="-1000"
                            x2="0"
                            y2="1000"
                            stroke="var(--color-accent)"
                            strokeWidth={2 / viewState.zoom}
                            strokeDasharray={`${5 / viewState.zoom},${5 / viewState.zoom}`}
                          />
                        );
                      }
                    }
                    return null;
                  })}

                  {/* Transformed shape */}
                  <path
                    d={pointsToPath(transformedShape)}
                    fill="var(--color-accent)"
                    fillOpacity="0.3"
                    stroke="var(--color-accent)"
                    strokeWidth={2.5 / viewState.zoom}
                  />

                  {/* Vertices of transformed shape with coordinates - draggable */}
                  {transformedShape.map((point, index) => {
                    const isHovered = hoveredVertex === index;
                    const isDragged = draggedVertex === index;
                    const isActive = isHovered || isDragged;

                    return (
                      <g key={`trans-vertex-${index}`}>
                        <circle
                          cx={point.x}
                          cy={point.y}
                          r={(isActive ? 6 : 4.5) / viewState.zoom}
                          fill="var(--color-accent)"
                          stroke="white"
                          strokeWidth={1.5 / viewState.zoom}
                          style={{ cursor: 'pointer' }}
                          onMouseDown={(e) => handleVertexMouseDown(e, index)}
                          onMouseEnter={() => setHoveredVertex(index)}
                          onMouseLeave={() => setHoveredVertex(null)}
                        />
                        {transformations.length > 0 && !isDragged && (
                          <>
                            {/* Background box for better readability */}
                            <rect
                              x={point.x + (point.x > 0 || point.x > -50 ? 8 : -68) / viewState.zoom}
                              y={-(point.y + (point.y < 0 ? -18 : 4) / viewState.zoom)}
                              width={60 / viewState.zoom}
                              height={16 / viewState.zoom}
                              rx={3 / viewState.zoom}
                              fill="white"
                              stroke="var(--color-accent)"
                              strokeWidth={1 / viewState.zoom}
                              opacity="0.95"
                              transform="scale(1, -1)"
                            />
                            <text
                              x={point.x + (point.x > 0 || point.x > -50 ? 12 : -64) / viewState.zoom}
                              y={-(point.y + (point.y < 0 ? -7 : 15) / viewState.zoom)}
                              fontSize={9 / viewState.zoom}
                              fill="var(--color-accent)"
                              fontFamily="monospace"
                              fontWeight="bold"
                              transform="scale(1, -1)"
                            >
                              ({Math.round(point.x)}, {Math.round(point.y)})
                            </text>
                          </>
                        )}
                      </g>
                    );
                  })}
                </g>

                {/* Pedagogical canvas annotations (fixed in viewport, outside pan/zoom group) */}
                {/* Top-left : current transformation formula */}
                <g>
                  <rect x="12" y="12" width="280" height="76" rx="4"
                    fill="white" stroke="var(--color-accent)" strokeWidth="1" opacity="0.95" />
                  <text x="22" y="30" fontSize="10" fontFamily="var(--font-fira-sans)"
                    fill="var(--color-accent)" fontWeight="700" letterSpacing="0.05em">
                    {selectedTransform === 'translation' && 'TRANSLATION'}
                    {selectedTransform === 'rotation' && 'ROTATION'}
                    {selectedTransform === 'scaling' && 'HOMOTHÉTIE'}
                    {selectedTransform === 'reflection' && 'RÉFLEXION'}
                  </text>
                  <text x="22" y="50" fontSize="11" fontFamily="var(--font-fira-code)"
                    fill="#1F2937" fontWeight="700">
                    {selectedTransform === 'translation' && `(x', y') = (x+${translateX}, y+${translateY})`}
                    {selectedTransform === 'rotation' && `θ = ${rotationAngle}°  (autour de O)`}
                    {selectedTransform === 'scaling' && `(x', y') = (${scaleFactorX}·x, ${scaleFactorY}·y)`}
                    {selectedTransform === 'reflection' && `axe = ${reflectionAxis === 'x' ? 'Ox  ⇒  (x, −y)' : 'Oy  ⇒  (−x, y)'}`}
                  </text>
                  <text x="22" y="68" fontSize="9" fontFamily="var(--font-fira-sans)"
                    fill="#6B7280" fontStyle="italic">
                    {selectedTransform === 'translation' && 'isométrie : conserve distances et angles'}
                    {selectedTransform === 'rotation' && 'isométrie directe : conserve l\'orientation'}
                    {selectedTransform === 'scaling' && (scaleFactorX === scaleFactorY ? 'similitude : ratio uniforme' : 'transformation affine non conforme')}
                    {selectedTransform === 'reflection' && 'isométrie indirecte : inverse l\'orientation'}
                  </text>
                  <text x="22" y="83" fontSize="9" fontFamily="var(--font-fira-code)"
                    fill="var(--color-primary)">
                    Composition : {transformations.length === 0 ? 'identité' : `${transformations.length} appliquée${transformations.length > 1 ? 's' : ''}`}
                  </text>
                </g>

                {/* Top-right : invariants (det, ratio d'aire) */}
                {transformations.length > 0 && (
                  <g>
                    <rect
                      x={dimensions.width - 220}
                      y="12" width="208" height="52" rx="4"
                      fill="#EFF6FF" stroke="#3B82F6" strokeWidth="1" opacity="0.95" />
                    <text x={dimensions.width - 210} y="30" fontSize="10"
                      fontFamily="var(--font-fira-sans)" fill="#1E40AF"
                      fontWeight="700" letterSpacing="0.05em">
                      INVARIANT
                    </text>
                    <text x={dimensions.width - 210} y="48" fontSize="10"
                      fontFamily="var(--font-fira-code)" fill="#1E3A8A">
                      {(() => {
                        const hasReflection = transformations.some(t => t.type === 'reflection');
                        const hasNonUniform = transformations.some(t => t.type === 'scaling' && t.scaleX !== t.scaleY);
                        if (hasReflection && !hasNonUniform) return 'orientation inversée';
                        if (hasNonUniform) return 'aire modifiée (≠ similitude)';
                        return 'forme préservée (similitude)';
                      })()}
                    </text>
                  </g>
                )}
              </svg>
            </div>

            {/* Theory Sections - Hidden in full screen mode */}
            <div style={{
              display: 'none'
            }}>
              <CollapsibleSection title="Théorie des transformations" icon={BookOpen}>
                <div style={{
                  lineHeight: 1.7,
                  fontSize: '0.95rem',
                  color: 'var(--color-foreground)'
                }}>
                  <p style={{ marginTop: 0 }}>
                    Les <strong>transformations géométriques</strong> sont des fonctions qui associent à chaque point du plan
                    un autre point du plan. Elles permettent de déplacer, tourner, agrandir ou refléter des figures.
                  </p>

                  <h4 style={{
                    fontSize: '1rem',
                    fontWeight: 600,
                    marginTop: 'var(--space-lg)',
                    marginBottom: 'var(--space-sm)',
                    color: 'var(--color-primary)'
                  }}>
                    Types de transformations
                  </h4>

                  <ul style={{ paddingLeft: 'var(--space-lg)' }}>
                    <li style={{ marginBottom: 'var(--space-sm)' }}>
                      <strong>Translation :</strong> Déplacement de tous les points dans la même direction et de la même distance.
                      Formule : (x, y) → (x + dx, y + dy)
                    </li>
                    <li style={{ marginBottom: 'var(--space-sm)' }}>
                      <strong>Rotation :</strong> Rotation autour d'un point (centre) d'un certain angle.
                      Préserve les distances et les angles.
                    </li>
                    <li style={{ marginBottom: 'var(--space-sm)' }}>
                      <strong>Homothétie :</strong> Agrandissement ou rétrécissement par un facteur d'échelle.
                      Peut être différent selon les axes X et Y.
                    </li>
                    <li>
                      <strong>Réflexion :</strong> Symétrie par rapport à un axe.
                      Change l'orientation de la figure.
                    </li>
                  </ul>

                  <h4 style={{
                    fontSize: '1rem',
                    fontWeight: 600,
                    marginTop: 'var(--space-lg)',
                    marginBottom: 'var(--space-sm)',
                    color: 'var(--color-primary)'
                  }}>
                    Composition de transformations
                  </h4>

                  <p>
                    On peut <strong>composer</strong> plusieurs transformations en les appliquant successivement.
                    L'ordre d'application est important : rotation puis translation ≠ translation puis rotation.
                  </p>

                  <p style={{ marginBottom: 0 }}>
                    Les transformations qui préservent les distances (translation, rotation, réflexion) sont appelées
                    <strong> isométries</strong>.
                  </p>
                </div>
              </CollapsibleSection>

              <CollapsibleSection title="Formules matricielles" icon={Calculator} defaultOpen={false}>
                <div style={{
                  lineHeight: 1.7,
                  fontSize: '0.9rem',
                  color: 'var(--color-foreground)'
                }}>
                  <p style={{ marginTop: 0, fontSize: '0.95rem' }}>
                    Chaque transformation peut être représentée par une <strong>matrice</strong> ou un système d'équations.
                  </p>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)', marginTop: 'var(--space-lg)' }}>
                    {/* Translation */}
                    <div style={{
                      padding: 'var(--space-md)',
                      backgroundColor: '#EFF6FF',
                      border: '1px solid #BFDBFE',
                      borderRadius: 'var(--radius-md)'
                    }}>
                      <h4 style={{
                        fontSize: '0.95rem',
                        fontWeight: 600,
                        marginTop: 0,
                        marginBottom: 'var(--space-sm)',
                        color: '#1E40AF',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 'var(--space-xs)'
                      }}>
                        <Move size={16} />
                        Translation
                      </h4>
                      <div style={{ fontFamily: 'var(--font-fira-code)', fontSize: '0.85rem', marginBottom: 'var(--space-xs)' }}>
                        x' = x + dx
                      </div>
                      <div style={{ fontFamily: 'var(--font-fira-code)', fontSize: '0.85rem' }}>
                        y' = y + dy
                      </div>
                      <p style={{ marginTop: 'var(--space-sm)', marginBottom: 0, fontSize: '0.85rem', color: '#1E40AF' }}>
                        (dx, dy) = vecteur de translation
                      </p>
                    </div>

                    {/* Rotation */}
                    <div style={{
                      padding: 'var(--space-md)',
                      backgroundColor: '#F0FDF4',
                      border: '1px solid #BBF7D0',
                      borderRadius: 'var(--radius-md)'
                    }}>
                      <h4 style={{
                        fontSize: '0.95rem',
                        fontWeight: 600,
                        marginTop: 0,
                        marginBottom: 'var(--space-sm)',
                        color: '#15803D',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 'var(--space-xs)'
                      }}>
                        <RotateCw size={16} />
                        Rotation (centre origine)
                      </h4>
                      <div style={{ fontFamily: 'var(--font-fira-code)', fontSize: '0.85rem', marginBottom: 'var(--space-xs)' }}>
                        x' = x·cos(θ) - y·sin(θ)
                      </div>
                      <div style={{ fontFamily: 'var(--font-fira-code)', fontSize: '0.85rem' }}>
                        y' = x·sin(θ) + y·cos(θ)
                      </div>
                      <p style={{ marginTop: 'var(--space-sm)', marginBottom: 0, fontSize: '0.85rem', color: '#15803D' }}>
                        θ = angle de rotation (en radians ou degrés)
                      </p>
                    </div>

                    {/* Homothétie */}
                    <div style={{
                      padding: 'var(--space-md)',
                      backgroundColor: '#FEF3C7',
                      border: '1px solid #FDE68A',
                      borderRadius: 'var(--radius-md)'
                    }}>
                      <h4 style={{
                        fontSize: '0.95rem',
                        fontWeight: 600,
                        marginTop: 0,
                        marginBottom: 'var(--space-sm)',
                        color: '#92400E',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 'var(--space-xs)'
                      }}>
                        <Maximize2 size={16} />
                        Homothétie (centre origine)
                      </h4>
                      <div style={{ fontFamily: 'var(--font-fira-code)', fontSize: '0.85rem', marginBottom: 'var(--space-xs)' }}>
                        x' = kx · x
                      </div>
                      <div style={{ fontFamily: 'var(--font-fira-code)', fontSize: '0.85rem' }}>
                        y' = ky · y
                      </div>
                      <p style={{ marginTop: 'var(--space-sm)', marginBottom: 0, fontSize: '0.85rem', color: '#92400E' }}>
                        kx, ky = facteurs d'échelle (si kx = ky : homothétie isotrope)
                      </p>
                    </div>

                    {/* Réflexion */}
                    <div style={{
                      padding: 'var(--space-md)',
                      backgroundColor: '#FDF2F8',
                      border: '1px solid #FBCFE8',
                      borderRadius: 'var(--radius-md)'
                    }}>
                      <h4 style={{
                        fontSize: '0.95rem',
                        fontWeight: 600,
                        marginTop: 0,
                        marginBottom: 'var(--space-sm)',
                        color: '#9F1239',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 'var(--space-xs)'
                      }}>
                        <FlipHorizontal size={16} />
                        Réflexion
                      </h4>
                      <div style={{ marginBottom: 'var(--space-sm)' }}>
                        <strong>Axe X:</strong>
                        <div style={{ fontFamily: 'var(--font-fira-code)', fontSize: '0.85rem' }}>
                          x' = x, y' = -y
                        </div>
                      </div>
                      <div>
                        <strong>Axe Y:</strong>
                        <div style={{ fontFamily: 'var(--font-fira-code)', fontSize: '0.85rem' }}>
                          x' = -x, y' = y
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CollapsibleSection>

              <CollapsibleSection title="Propriétés et invariants" icon={Lightbulb} defaultOpen={false}>
                <div style={{
                  lineHeight: 1.7,
                  fontSize: '0.9rem',
                  color: 'var(--color-foreground)'
                }}>
                  <p style={{ marginTop: 0 }}>
                    Chaque transformation préserve certaines propriétés géométriques (appelées <strong>invariants</strong>).
                  </p>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)', marginTop: 'var(--space-md)' }}>
                    <div style={{
                      padding: 'var(--space-sm)',
                      backgroundColor: '#F9FAFB',
                      borderRadius: 'var(--radius-md)',
                      borderLeft: '3px solid var(--color-primary)'
                    }}>
                      <div style={{ fontWeight: 600, marginBottom: 'var(--space-xs)' }}>Translation</div>
                      <ul style={{ margin: 0, paddingLeft: 'var(--space-lg)', fontSize: '0.85rem' }}>
                        <li>Préserve : distances, angles, parallélisme, aire</li>
                        <li>Type : isométrie directe</li>
                        <li>Inverse : translation de vecteur opposé</li>
                      </ul>
                    </div>

                    <div style={{
                      padding: 'var(--space-sm)',
                      backgroundColor: '#F9FAFB',
                      borderRadius: 'var(--radius-md)',
                      borderLeft: '3px solid var(--color-accent)'
                    }}>
                      <div style={{ fontWeight: 600, marginBottom: 'var(--space-xs)' }}>Rotation</div>
                      <ul style={{ margin: 0, paddingLeft: 'var(--space-lg)', fontSize: '0.85rem' }}>
                        <li>Préserve : distances, angles, aire, orientation</li>
                        <li>Type : isométrie directe</li>
                        <li>Point fixe : le centre de rotation</li>
                        <li>Inverse : rotation d'angle opposé</li>
                      </ul>
                    </div>

                    <div style={{
                      padding: 'var(--space-sm)',
                      backgroundColor: '#F9FAFB',
                      borderRadius: 'var(--radius-md)',
                      borderLeft: '3px solid #F59E0B'
                    }}>
                      <div style={{ fontWeight: 600, marginBottom: 'var(--space-xs)' }}>Homothétie</div>
                      <ul style={{ margin: 0, paddingLeft: 'var(--space-lg)', fontSize: '0.85rem' }}>
                        <li>Préserve : angles, parallélisme, rapports de distances</li>
                        <li>Modifie : distances (× facteur k), aire (× k²)</li>
                        <li>Point fixe : le centre d'homothétie</li>
                      </ul>
                    </div>

                    <div style={{
                      padding: 'var(--space-sm)',
                      backgroundColor: '#F9FAFB',
                      borderRadius: 'var(--radius-md)',
                      borderLeft: '3px solid #EC4899'
                    }}>
                      <div style={{ fontWeight: 600, marginBottom: 'var(--space-xs)' }}>Réflexion</div>
                      <ul style={{ margin: 0, paddingLeft: 'var(--space-lg)', fontSize: '0.85rem' }}>
                        <li>Préserve : distances, angles, aire</li>
                        <li>Inverse : l'orientation (transformation indirecte)</li>
                        <li>Type : isométrie indirecte</li>
                        <li>Points fixes : tous les points sur l'axe de réflexion</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </CollapsibleSection>

              <CollapsibleSection title="Exemples guidés" icon={Target} defaultOpen={false}>
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 'var(--space-md)'
                }}>
                  <GuidedExample
                    title="Rotation de 90°"
                    description="Appliquer une rotation de 90° autour de l'origine"
                    onActivate={applyRotation}
                    icon={RotateCw}
                  />
                  <GuidedExample
                    title="Réflexion axiale"
                    description="Réflexion par rapport à l'axe Y"
                    onActivate={applyReflection}
                    icon={FlipHorizontal}
                  />
                  <GuidedExample
                    title="Transformation composée"
                    description="Rotation + Homothétie + Translation"
                    onActivate={applyComposite}
                    icon={Plus}
                  />
                </div>
              </CollapsibleSection>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
