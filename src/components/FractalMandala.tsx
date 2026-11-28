// @ts-nocheck -- ported verbatim from the original project, which compiled without strict index checks.
import React, { useState } from 'react';
import {
  ARCANES,
  PLANES,
  QUADRIPOLAR_META,
  STATIONS,
} from '../engine/fractalMath';
import {
  CausalDiagnostics,
  OrthogonalComplementNode,
  ProjectedSceneNode,
} from '../types/fractal';

interface FractalMandalaProps {
  scenes: ProjectedSceneNode[];
  diagnostics: CausalDiagnostics | null;
  selectedSceneIndex: number | null;
  onSelectScene: (index: number) => void;
  anchorName: string | null;
  anchorThreadOnly: boolean;
  showComplementNodes: boolean;
  onSelectComplementNode: (node: OrthogonalComplementNode) => void;
  isScanning?: boolean;
}

export const FractalMandala: React.FC<FractalMandalaProps> = ({
  scenes,
  diagnostics,
  selectedSceneIndex,
  onSelectScene,
  anchorName,
  anchorThreadOnly,
  showComplementNodes,
  onSelectComplementNode,
  isScanning = false,
}) => {
  const [hoveredCoord, setHoveredCoord] = useState<{
    s: number;
    c: number;
    scene?: ProjectedSceneNode;
    complement?: OrthogonalComplementNode;
  } | null>(null);

  const size = 600;
  const cx = size / 2;
  const cy = size / 2;
  const innerR = 46;
  const maxR = 248;
  const ringStep = (maxR - innerR) / 7;

  const getCoords = (s: number, c: number) => {
    // s = 0 arriba (-90 deg), avanzando en sentido horario 30 deg por estación
    const angleRad = ((s * 30 - 90) * Math.PI) / 180;
    const radius = innerR + (c + 0.5) * ringStep;
    return {
      x: cx + Math.cos(angleRad) * radius,
      y: cy + Math.sin(angleRad) * radius,
      angleRad,
      radius,
    };
  };

  // Agrupar escenas por coordenada (s, c); si varias comparten (s, c), conservar la más reciente o seleccionada
  const activeNodeMap = new Map<string, ProjectedSceneNode[]>();
  scenes.forEach((sc) => {
    const key = `${sc.s}-${sc.c}`;
    if (!activeNodeMap.has(key)) activeNodeMap.set(key, []);
    activeNodeMap.get(key)!.push(sc);
  });

  const complementMap = new Map<string, OrthogonalComplementNode>();
  (diagnostics?.complementNodes || []).forEach((cn) => {
    complementMap.set(`${cn.s}-${cn.c}`, cn);
  });

  const isEmpty = scenes.length === 0;

  return (
    <div className="flex flex-col">
      <div className="relative w-full aspect-square max-w-[580px] mx-auto select-none">
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="w-full h-full overflow-visible"
          role="img"
          aria-label="Mándala Fractal de Estaciones y Planos Dramatúrgicos"
        >
          <defs>
            <radialGradient id="mandalaVoid" cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="#131826" stopOpacity={isEmpty ? '0.45' : '0.85'} />
              <stop offset="65%" stopColor="#0b0e16" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#090b10" stopOpacity="1" />
            </radialGradient>
            <filter id="nodeGlow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Fondo del vacío cuántico */}
          <circle
            cx={cx}
            cy={cy}
            r={maxR + 18}
            fill="url(#mandalaVoid)"
            stroke="#1b2131"
            strokeWidth="1"
          />

          {/* 7 Anillos concéntricos de los Planos Dramatúrgicos */}
          {PLANES.map((plane) => {
            const r = innerR + (plane.id + 1) * ringStep;
            return (
              <circle
                key={plane.id}
                cx={cx}
                cy={cy}
                r={r}
                fill="none"
                stroke={isEmpty ? '#171c29' : '#1f2638'}
                strokeWidth="0.9"
                strokeDasharray={plane.id === 3 ? '3 3' : undefined}
              />
            );
          })}

          {/* Anillo núcleo (Vacío / Punto Cero) */}
          <circle
            cx={cx}
            cy={cy}
            r={innerR}
            fill="#0a0d14"
            stroke={isEmpty ? '#22293b' : '#313b54'}
            strokeWidth="1"
          />

          {/* 12 Radios de las Estaciones del Viaje del Héroe */}
          {STATIONS.map((st) => {
            const angleRad = ((st.id * 30 - 90) * Math.PI) / 180;
            const x1 = cx + Math.cos(angleRad) * innerR;
            const y1 = cy + Math.sin(angleRad) * innerR;
            const x2 = cx + Math.cos(angleRad) * maxR;
            const y2 = cy + Math.sin(angleRad) * maxR;
            const lx = cx + Math.cos(angleRad) * (maxR + 22);
            const ly = cy + Math.sin(angleRad) * (maxR + 22);

            const hasStationScene = scenes.some((sc) => sc.s === st.id);

            return (
              <g key={st.id}>
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={hasStationScene ? '#29324a' : '#161b28'}
                  strokeWidth={hasStationScene ? '1' : '0.75'}
                />
                <text
                  x={lx}
                  y={ly + 3}
                  textAnchor="middle"
                  fill={hasStationScene ? '#cbd5e1' : '#4b5568'}
                  fontSize="10"
                  fontWeight={hasStationScene ? '600' : '400'}
                  className="font-mono tabular-nums"
                >
                  {st.id}·{st.short}
                </text>
              </g>
            );
          })}

          {/* Aristas del Hilo del Ancla o Flujo Cronológico */}
          {!isEmpty &&
            scenes.length > 1 &&
            scenes.slice(0, -1).map((sc, i) => {
              const next = scenes[i + 1];
              const p1 = getCoords(sc.s, sc.c);
              const p2 = getCoords(next.s, next.c);

              const isAnchorPair = sc.anchorPresent && next.anchorPresent;
              if (anchorThreadOnly && !isAnchorPair) {
                return null;
              }

              return (
                <line
                  key={`seq-${sc.id}-${next.id}`}
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke={anchorThreadOnly ? '#818cf8' : '#475569'}
                  strokeOpacity={anchorThreadOnly ? 0.75 : 0.45}
                  strokeWidth={anchorThreadOnly ? 1.8 : 1.2}
                />
              );
            })}

          {/* Conexiones del Hilo del Ancla (Resonancias no contiguas) */}
          {!isEmpty &&
            anchorThreadOnly &&
            (diagnostics?.anchorThreadEdges || [])
              .filter((e) => e.type === 'resonancia')
              .map((edge, idx) => {
                const n1 = scenes[edge.fromIndex];
                const n2 = scenes[edge.toIndex];
                if (!n1 || !n2) return null;
                const p1 = getCoords(n1.s, n1.c);
                const p2 = getCoords(n2.s, n2.c);
                return (
                  <path
                    key={`res-${idx}`}
                    d={`M ${p1.x} ${p1.y} Q ${cx} ${cy} ${p2.x} ${p2.y}`}
                    fill="none"
                    stroke="#f59e0b"
                    strokeOpacity="0.45"
                    strokeWidth="1.2"
                    strokeDasharray="4 4"
                  />
                );
              })}

          {/* Arcos de Efecto Mariposa y Foreshadowing */}
          {!isEmpty &&
            !anchorThreadOnly &&
            (diagnostics?.butterflies || []).map((bf, idx) => {
              const n1 = scenes[bf.fromIndex];
              const n2 = scenes[bf.toIndex];
              if (!n1 || !n2) return null;
              const p1 = getCoords(n1.s, n1.c);
              const p2 = getCoords(n2.s, n2.c);
              return (
                <path
                  key={`bf-${idx}`}
                  d={`M ${p1.x} ${p1.y} Q ${cx} ${cy} ${p2.x} ${p2.y}`}
                  fill="none"
                  stroke="#f59e0b"
                  strokeOpacity="0.65"
                  strokeWidth="1.5"
                  strokeDasharray="5 3"
                />
              );
            })}

          {/* Nodos Apagados (Complemento Ortogonal V^\perp) */}
          {STATIONS.map((st) =>
            PLANES.map((pl) => {
              const key = `${st.id}-${pl.id}`;
              if (activeNodeMap.has(key)) return null;

              const { x, y } = getCoords(st.id, pl.id);
              const comp = complementMap.get(key);
              const isHighPotential = comp && comp.potentialEnergy >= 0.72;

              return (
                <g
                  key={`void-${key}`}
                  className={isEmpty ? '' : 'cursor-pointer'}
                  onMouseEnter={() => {
                    if (!isEmpty) setHoveredCoord({ s: st.id, c: pl.id, complement: comp });
                  }}
                  onMouseLeave={() => setHoveredCoord(null)}
                  onClick={() => {
                    if (!isEmpty && comp) onSelectComplementNode(comp);
                  }}
                >
                  <circle cx={x} cy={y} r={9} fill="transparent" />
                  <circle
                    cx={x}
                    cy={y}
                    r={showComplementNodes && !isEmpty && isHighPotential ? 3.2 : 1.9}
                    fill={
                      isEmpty
                        ? '#1a2030'
                        : showComplementNodes && isHighPotential
                        ? '#38bdf8'
                        : '#252c40'
                    }
                    fillOpacity={
                      isEmpty
                        ? 0.55
                        : showComplementNodes && isHighPotential
                        ? 0.5
                        : 0.35
                    }
                    stroke={
                      showComplementNodes && !isEmpty && isHighPotential
                        ? '#38bdf8'
                        : 'none'
                    }
                    strokeWidth="0.8"
                  />
                </g>
              );
            })
          )}

          {/* Nodos Encendidos por el Manuscrito */}
          {Array.from(activeNodeMap.entries()).map(([key, group]) => {
            // Si hay varias escenas en la misma coordenada, priorizar la seleccionada o la última
            const activeScene =
              group.find((g) => g.index === selectedSceneIndex) || group[group.length - 1];
            const { x, y } = getCoords(activeScene.s, activeScene.c);
            const plane = PLANES[activeScene.c] || PLANES[0];
            const isSelected = group.some((g) => g.index === selectedSceneIndex);

            const dimmed = anchorThreadOnly && !activeScene.anchorPresent;
            const nodeRadius = 5.5 + activeScene.delta * 6.5;
            const glowOpacity = 0.25 + activeScene.iota * 0.75;

            return (
              <g
                key={`active-${key}`}
                className="cursor-pointer transition-opacity duration-200"
                style={{ opacity: dimmed ? 0.16 : 1 }}
                onClick={() => onSelectScene(activeScene.index)}
                onMouseEnter={() =>
                  setHoveredCoord({
                    s: activeScene.s,
                    c: activeScene.c,
                    scene: activeScene,
                  })
                }
                onMouseLeave={() => setHoveredCoord(null)}
              >
                {/* Halo de intensidad */}
                <circle
                  cx={x}
                  cy={y}
                  r={nodeRadius + (isSelected ? 7 : 4)}
                  fill={plane.color}
                  fillOpacity={isSelected ? 0.32 : glowOpacity * 0.18}
                  filter="url(#nodeGlow)"
                />

                {/* Anillo polar: sólido si Activo (+1), punteado si Receptivo (-1) */}
                <circle
                  cx={x}
                  cy={y}
                  r={nodeRadius + 3}
                  fill="none"
                  stroke={
                    isSelected
                      ? '#ffffff'
                      : activeScene.projectedPolarity > 0
                      ? '#fbbf24'
                      : '#818cf8'
                  }
                  strokeWidth={isSelected ? 1.8 : 1.1}
                  strokeDasharray={activeScene.projectedPolarity < 0 ? '2.5 2' : undefined}
                />

                {/* Núcleo del nodo */}
                <circle
                  cx={x}
                  cy={y}
                  r={nodeRadius}
                  fill={plane.color}
                  stroke="#090b10"
                  strokeWidth="1.5"
                />

                {/* Número de escena */}
                <text
                  x={x}
                  y={y + 3}
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="8.5"
                  fontWeight="700"
                  className="font-mono tabular-nums pointer-events-none"
                >
                  {activeScene.index + 1}
                </text>
              </g>
            );
          })}

          {/* Núcleo Central: Estado del Ancla o Vacío Cuántico */}
          <g>
            <text
              x={cx}
              y={cy - 6}
              textAnchor="middle"
              fill={isEmpty ? '#64748b' : '#e2e8f0'}
              fontSize="10"
              fontWeight="600"
              className="font-mono"
            >
              {isEmpty
                ? isScanning
                  ? 'IGNICIÓN'
                  : 'VACÍO ℋ'
                : anchorName
                ? anchorName.slice(0, 12)
                : 'PROYECCIÓN'}
            </text>
            <text
              x={cx}
              y={cy + 9}
              textAnchor="middle"
              fill="#64748b"
              fontSize="8.5"
              className="font-mono tabular-nums"
            >
              {isEmpty
                ? 'V_act = ∅'
                : `${scenes.length} esc · ${new Set(scenes.map((n) => `${n.s}-${n.c}`)).size}/84`}
            </text>
          </g>
        </svg>
      </div>

      {/* Pie de lectura contextual bajo el mándala */}
      <div className="mt-3 min-h-[44px] px-3 py-2 rounded-lg bg-[#0d111a] border border-[#1d2333] flex items-center justify-between gap-4 text-xs">
        {hoveredCoord ? (
          hoveredCoord.scene ? (
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-slate-300">
              <span className="font-semibold text-white">
                Escena {hoveredCoord.scene.index + 1}: {hoveredCoord.scene.title}
              </span>
              <span className="text-slate-500">·</span>
              <span>{STATIONS[hoveredCoord.s]?.name}</span>
              <span className="text-slate-500">·</span>
              <span style={{ color: PLANES[hoveredCoord.c]?.color }}>
                {PLANES[hoveredCoord.c]?.short}
              </span>
              <span className="text-slate-500">·</span>
              <span className="font-mono tabular-nums text-slate-300">
                {QUADRIPOLAR_META[hoveredCoord.scene.quadripolarState].title} (T={hoveredCoord.scene.tension.toFixed(2)})
              </span>
            </div>
          ) : (
            <div className="flex items-center justify-between w-full text-slate-400">
              <span>
                Nodo apagado V⊥: <strong className="text-sky-300">{STATIONS[hoveredCoord.s]?.name}</strong> ·{' '}
                {PLANES[hoveredCoord.c]?.name}
              </span>
              <span className="text-sky-400 font-medium">Clic para consultar camino inédito</span>
            </div>
          )
        ) : isEmpty ? (
          <div className="text-slate-400">
            Mándala en reposo espectral (V_activos = ∅). Al procesar el texto, cada escena encenderá sus coordenadas (s, c, a).
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between w-full gap-2 text-slate-400">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full border border-amber-400 bg-transparent" />
                <span>Activo (+1)</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full border border-dashed border-indigo-400 bg-transparent" />
                <span>Receptivo (-1)</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-sky-400/60" />
                <span>V⊥ apagado</span>
              </span>
            </div>
            <span className="font-mono tabular-nums text-slate-300">
              Arcano activo: {selectedSceneIndex !== null && scenes[selectedSceneIndex] ? ARCANES[scenes[selectedSceneIndex].a]?.name : '—'}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
