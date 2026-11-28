import React from 'react';
import {
  ARCANES,
  PLANES,
  QUADRIPOLAR_META,
  STATIONS,
} from '../engine/fractalMath';
import { ProjectedSceneNode } from '../types/fractal';
import { ArrowDownLeft, ArrowUpRight, Compass, Users } from 'lucide-react';

interface SceneInspectorPanelProps {
  scenes: ProjectedSceneNode[];
  selectedSceneIndex: number | null;
  onSelectScene: (index: number) => void;
  anchorName: string | null;
  anchorThreadOnly: boolean;
}

export const SceneInspectorPanel: React.FC<SceneInspectorPanelProps> = ({
  scenes,
  selectedSceneIndex,
  onSelectScene,
  anchorName,
  anchorThreadOnly,
}) => {
  const visibleScenes = anchorThreadOnly
    ? scenes.filter((s) => s.anchorPresent)
    : scenes;

  const activeScene =
    (selectedSceneIndex !== null && scenes[selectedSceneIndex]) || visibleScenes[0] || scenes[0];

  if (!activeScene) {
    return (
      <div className="p-6 text-center text-sm text-slate-400">
        No hay escenas proyectadas todavía.
      </div>
    );
  }

  const qMeta = QUADRIPOLAR_META[activeScene.quadripolarState];
  const plane = PLANES[activeScene.c] || PLANES[0];
  const station = STATIONS[activeScene.s] || STATIONS[0];
  const arcane = ARCANES[activeScene.a] || ARCANES[0];

  return (
    <div className="space-y-5">
      {/* Cronología del Hilo */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>
            {anchorThreadOnly
              ? `Hilo de ${anchorName || 'Ancla'} (${visibleScenes.length} escenas)`
              : `Secuencia completa (${scenes.length} escenas)`}
          </span>
          <span className="font-mono tabular-nums">
            t ∈ [0, 1]
          </span>
        </div>

        <div className="max-h-52 overflow-y-auto space-y-1.5 pr-1">
          {visibleScenes.map((sc) => {
            const isSel = sc.index === activeScene.index;
            const scPlane = PLANES[sc.c] || PLANES[0];
            const scQuad = QUADRIPOLAR_META[sc.quadripolarState];
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => onSelectScene(sc.index)}
                className={`w-full text-left px-3 py-2.5 rounded-lg border transition-colors flex items-center justify-between gap-3 ${
                  isSel
                    ? 'bg-[#161d2e] border-indigo-500/60 text-white'
                    : 'bg-[#090b10]/60 border-[#1b2131] hover:border-[#2a334a] text-slate-300'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-mono tabular-nums text-slate-400 shrink-0">
                      E{sc.index + 1}
                    </span>
                    <span className="font-medium truncate">{sc.title}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mt-0.5 truncate">
                    <span style={{ color: scPlane.color }}>{scPlane.short}</span>
                    <span aria-hidden="true">·</span>
                    <span>{scQuad.title}</span>
                    {!sc.anchorPresent && anchorName && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-slate-500">Sin presencia directa del ancla</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="text-right shrink-0 font-mono tabular-nums text-[11px]">
                  <div className={sc.projectedPolarity > 0 ? 'text-amber-300' : 'text-indigo-300'}>
                    {sc.projectedPolarity > 0 ? '+1 Act' : '-1 Rec'}
                  </div>
                  <div className="text-slate-400">T={sc.tension.toFixed(2)}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Ficha de Escena con Polaridad Relativa */}
      <div className="p-4 rounded-xl bg-[#090b10]/80 border border-[#1d2333] space-y-4">
        <div className="space-y-1 pb-3 border-b border-[#1a2030]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-white">
              Escena {activeScene.index + 1}: {activeScene.title}
            </h3>
            <span className="text-xs font-mono tabular-nums text-slate-400">
              Dimensión {activeScene.dimensionD}D · τ={activeScene.tau.toFixed(2)}
            </span>
          </div>
          <div className="text-xs text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>Estación {station.id}: {station.name}</span>
            <span aria-hidden="true">·</span>
            <span style={{ color: plane.color }}>{plane.name}</span>
            <span aria-hidden="true">·</span>
            <span>Arcano {arcane.roman}: {arcane.name}</span>
          </div>
        </div>

        {/* Estado Cuadripolar del Ancla */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
            <Compass className="w-3.5 h-3.5 text-indigo-400" />
            <span>Estado del Ancla ({anchorName || 'Marco Base'}):</span>
            <span className="font-semibold" style={{ color: qMeta.color }}>
              {qMeta.title}
            </span>
          </div>
          <div className="text-[11px] font-mono text-slate-400">
            {qMeta.axesLabel} · Inercia {activeScene.inertiaClass} (Δ={activeScene.deltaInertia.toFixed(2)}) · q={activeScene.q.toFixed(2)}
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            {activeScene.quadripolarJustification}
          </p>
        </div>

        {activeScene.rhythm && (
          <div className="space-y-1 text-xs text-foreground">
            <strong>Ritmo · {activeScene.rhythm.phase === 'expansion' ? 'φe — Expansión' : activeScene.rhythm.phase === 'contraccion' ? 'φc — Contracción' : 'Ξ — Pausa'}</strong>
            <p className="text-muted-foreground">{activeScene.rhythm.explanation}</p>
          </div>
        )}

        {(activeScene.dipoles?.length ?? 0) > 0 && (
          <div className="space-y-2 text-xs text-foreground">
            <h4 className="font-semibold">Dipolos y anidamiento</h4>
            {activeScene.dipoles?.map((dipole, index) => (
              <div key={index} className="space-y-1 border-l border-border pl-3 break-words">
                <p>{dipole.emitter} → {dipole.receiver} · Profundidad {dipole.depth}</p>
                <p className="font-mono">{dipole.mode === 'contencion' ? `${dipole.receiver} ⊃ ${dipole.emitter}` : `${dipole.emitter} ↔ ${dipole.receiver}`}</p>
                <p className="text-muted-foreground">{dipole.explanation}</p>
                <blockquote className="italic text-muted-foreground">«{dipole.evidence}»</blockquote>
              </div>
            ))}
          </div>
        )}

        {activeScene.planeResolutions?.filter((link) => !link.anchorName || link.anchorName.toLocaleLowerCase('es') === anchorName?.toLocaleLowerCase('es')).map((link, index) => (
          <div key={index} className="space-y-1 text-xs text-foreground border-l border-border pl-3 break-words">
            <h4 className="font-semibold">Hipótesis de {link.kind} entre planos</h4>
            <p>E{link.fromSceneIndex + 1} · {PLANES[link.sourcePlane]?.short} → E{activeScene.index + 1} · {plane.short}</p>
            <p className="text-muted-foreground">{link.explanation}</p>
            <blockquote className="italic text-muted-foreground">«{link.evidence}»</blockquote>
          </div>
        ))}

        {/* Cita textual */}
        {activeScene.excerpt && (
          <div className="p-3 rounded-lg bg-[#0d111a] border border-[#1a2030]">
            <p className="text-xs font-serif italic text-slate-300 leading-relaxed">
              «{activeScene.excerpt}»
            </p>
          </div>
        )}

        {/* Coordenadas 7-tupla */}
        <div className="grid grid-cols-4 gap-2 pt-1 font-mono tabular-nums text-center">
          <div className="p-2 rounded bg-[#0d111a] border border-[#1a2030]">
            <div className="text-[10px] text-slate-500">Densidad δ</div>
            <div className="text-xs font-semibold text-slate-200">{activeScene.delta.toFixed(2)}</div>
          </div>
          <div className="p-2 rounded bg-[#0d111a] border border-[#1a2030]">
            <div className="text-[10px] text-slate-500">Intensidad ι</div>
            <div className="text-xs font-semibold text-slate-200">{activeScene.iota.toFixed(2)}</div>
          </div>
          <div className="p-2 rounded bg-[#0d111a] border border-[#1a2030]">
            <div className="text-[10px] text-slate-500">Tensión T</div>
            <div className="text-xs font-semibold text-indigo-300">{activeScene.tension.toFixed(2)}</div>
          </div>
          <div className="p-2 rounded bg-[#0d111a] border border-[#1a2030]">
            <div className="text-[10px] text-slate-500">I_twist</div>
            <div className="text-xs font-semibold text-amber-300">{activeScene.iTwist.toFixed(2)}</div>
          </div>
        </div>

        {/* Personajes interactuantes y polaridad relativa frente al ancla */}
        <div className="space-y-2 pt-2 border-t border-[#1a2030]">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
            <Users className="w-3.5 h-3.5 text-slate-400" />
            <span>Relación Polar con el Ancla en esta escena</span>
          </div>

          {activeScene.interactingCharacters.length === 0 ? (
            <p className="text-xs text-slate-500">
              No se registran otros personajes en interacción directa en esta escena.
            </p>
          ) : (
            <div className="space-y-1.5">
              {activeScene.interactingCharacters.map((ic, idx) => (
                <div
                  key={idx}
                  className="p-2.5 rounded-lg bg-[#0d111a] border border-[#1a2030] flex items-start justify-between gap-3 text-xs"
                >
                  <div className="space-y-0.5">
                    <div className="font-medium text-slate-200">
                      {ic.name}{' '}
                      <span className="text-slate-500 font-normal">
                        · {ARCANES[ic.archetypeId]?.name}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400">{ic.roleNote}</div>
                    {ic.quadripolarState && <div className="text-[11px] text-muted-foreground">{QUADRIPOLAR_META[ic.quadripolarState].axesLabel}</div>}
                  </div>
                  <span
                    className={`font-mono tabular-nums text-[11px] shrink-0 font-semibold ${
                      ic.polarityToAnchor > 0 ? 'text-emerald-400' : ic.polarityToAnchor < 0 ? 'text-rose-400' : 'text-muted-foreground'
                    }`}
                  >
                    {ic.polarityToAnchor > 0 ? '+1 Soporte' : ic.polarityToAnchor < 0 ? '-1 Confrontación' : 'Sin determinar'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Vectores entrantes y salientes */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#1a2030] text-xs">
          <div className="space-y-1">
            <div className="flex items-center gap-1 text-slate-400 font-medium">
              <ArrowDownLeft className="w-3.5 h-3.5 text-sky-400" />
              <span>Vectores Entrantes (Causas)</span>
            </div>
            {activeScene.causes.length > 0 ? (
              <ul className="space-y-1 text-slate-300">
                {activeScene.causes.map((c, i) => (
                  <li key={i} className="leading-relaxed">· {c}</li>
                ))}
              </ul>
            ) : (
              <p className="text-slate-500">Sin antecedentes explícitos</p>
            )}
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-1 text-slate-400 font-medium">
              <ArrowUpRight className="w-3.5 h-3.5 text-amber-400" />
              <span>Vectores Salientes (Consecuencias)</span>
            </div>
            {activeScene.effects.length > 0 ? (
              <ul className="space-y-1 text-slate-300">
                {activeScene.effects.map((ef, i) => (
                  <li key={i} className="leading-relaxed">· {ef}</li>
                ))}
              </ul>
            ) : (
              <p className="text-slate-500">Pendiente de resolución futura</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
