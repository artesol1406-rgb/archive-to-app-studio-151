import React from 'react';
import { CausalDiagnostics } from '../types/fractal';
import { AlertTriangle, Eye, GitBranch, RefreshCw, Sparkles, Zap } from 'lucide-react';

interface PhenomenaRadarPanelProps {
  diagnostics: CausalDiagnostics;
  onSelectScene: (index: number) => void;
  onAskChatAboutItem: (promptText: string) => void;
}

export const PhenomenaRadarPanel: React.FC<PhenomenaRadarPanelProps> = ({
  diagnostics,
  onSelectScene,
  onAskChatAboutItem,
}) => {
  return (
    <div className="space-y-5 text-xs">
      {/* Contraste Intención Declarada vs Flujo Manifestado */}
      <div className="p-4 rounded-xl bg-[#090b10]/80 border border-[#1d2333] space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-semibold text-slate-100 text-sm">
            <Eye className="w-4 h-4 text-indigo-400" />
            <span>Intención Declarada vs. Flujo Manifestado</span>
          </div>
          <span className="font-mono tabular-nums text-indigo-300">
            Coherencia {(diagnostics.declaredVsManifested.coherenceScore * 100).toFixed(0)}%
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-3 rounded-lg bg-[#0d111a] border border-[#1a2030] space-y-1">
            <div className="text-[11px] font-medium text-slate-400">Intención del Autor</div>
            <p className="text-slate-200 leading-relaxed">
              {diagnostics.declaredVsManifested.declared}
            </p>
          </div>
          <div className="p-3 rounded-lg bg-[#0d111a] border border-[#1a2030] space-y-1">
            <div className="text-[11px] font-medium text-slate-400">Flujo Calculado en el Grafo</div>
            <p className="text-slate-200 leading-relaxed">
              {diagnostics.declaredVsManifested.manifested}
            </p>
          </div>
        </div>
      </div>

      {/* Efecto Mariposa */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-amber-300 font-semibold text-xs">
          <Zap className="w-4 h-4" />
          <span>Efecto Mariposa (M_i→j) · {diagnostics.butterflies.length}</span>
        </div>
        {diagnostics.butterflies.length === 0 ? (
          <p className="text-slate-500 p-3 rounded-lg bg-[#090b10]/60 border border-[#1a2030]">
            No se detectan escaladas desde micro-perturbaciones (T ≤ 0.45 → valle → T ≥ 0.85).
          </p>
        ) : (
          diagnostics.butterflies.map((bf, idx) => (
            <div
              key={idx}
              className="p-3 rounded-lg bg-amber-500/5 border border-amber-500/20 space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onSelectScene(bf.fromIndex)}
                  className="font-semibold text-amber-200 hover:underline text-left"
                >
                  E{bf.fromIndex + 1} ({bf.fromTitle}) → E{bf.toIndex + 1} ({bf.toTitle})
                </button>
                <span className="font-mono tabular-nums text-amber-300 shrink-0">
                  M = +{bf.magnitude.toFixed(2)}
                </span>
              </div>
              <p className="text-slate-300 leading-relaxed">{bf.description}</p>
            </div>
          ))
        )}
      </div>

      {/* Deus ex Nihil vs Deus ex Machina */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-sky-300 font-semibold text-xs">
          <Sparkles className="w-4 h-4" />
          <span>Diagnóstico de Giros (Deus ex Nihil vs. Machina) · {diagnostics.twists.length}</span>
        </div>
        {diagnostics.twists.length === 0 ? (
          <p className="text-slate-500 p-3 rounded-lg bg-[#090b10]/60 border border-[#1a2030]">
            Los clímax y transiciones observadas mantienen continuidad causal estándar sin rupturas ni giros ocultos extremos.
          </p>
        ) : (
          diagnostics.twists.map((tw, idx) => {
            const isLegit = tw.classification === 'Deus ex Nihil Legítimo';
            return (
              <div
                key={idx}
                className={`p-3 rounded-lg border space-y-1.5 ${
                  isLegit
                    ? 'bg-emerald-500/5 border-emerald-500/25'
                    : 'bg-rose-500/5 border-rose-500/25'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectScene(tw.sceneIndex)}
                    className={`font-semibold hover:underline text-left ${
                      isLegit ? 'text-emerald-300' : 'text-rose-300'
                    }`}
                  >
                    {tw.classification} · E{tw.sceneIndex + 1}: {tw.sceneTitle}
                  </button>
                  <span className="font-mono tabular-nums text-slate-300 shrink-0">
                    InDeg={tw.inDegree} · I_twist={tw.iTwist.toFixed(2)}
                  </span>
                </div>
                <p className="text-slate-300 leading-relaxed">{tw.reason}</p>
              </div>
            );
          })
        )}
      </div>

      {/* Foreshadowing y Retrocausalidad */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-indigo-300 font-semibold">
            <GitBranch className="w-3.5 h-3.5" />
            <span>Foreshadowing ({diagnostics.foreshadowings.length})</span>
          </div>
          {diagnostics.foreshadowings.length === 0 ? (
            <p className="text-slate-500">Sin siembras a larga distancia.</p>
          ) : (
            <div className="space-y-1.5">
              {diagnostics.foreshadowings.slice(0, 4).map((f, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => onSelectScene(f.fromIndex)}
                  className="w-full text-left p-2.5 rounded-lg bg-[#0d111a] border border-[#1a2030] hover:border-indigo-500/40 transition-colors space-y-0.5"
                >
                  <div className="flex items-center justify-between text-slate-200 font-medium">
                    <span>
                      E{f.fromIndex + 1} → E{f.toIndex + 1}
                    </span>
                    <span className="font-mono tabular-nums text-indigo-300">
                      F={f.strength.toFixed(2)}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">
                    Eje compartido ({f.sharedAxis}): {f.fromTitle} / {f.toTitle}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-violet-300 font-semibold">
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retrocausalidad ({diagnostics.retrocausalities.length})</span>
          </div>
          {diagnostics.retrocausalities.length === 0 ? (
            <p className="text-slate-500">Sin resignificaciones retrocausales.</p>
          ) : (
            <div className="space-y-1.5">
              {diagnostics.retrocausalities.slice(0, 4).map((r, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => onSelectScene(r.fromFutureIndex)}
                  className="w-full text-left p-2.5 rounded-lg bg-[#0d111a] border border-[#1a2030] hover:border-violet-500/40 transition-colors space-y-0.5"
                >
                  <div className="flex items-center justify-between text-slate-200 font-medium">
                    <span>
                      E{r.fromFutureIndex + 1} → E{r.toPastIndex + 1}
                    </span>
                    <span className="font-mono tabular-nums text-violet-300">
                      R={r.magnitude.toFixed(2)}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 line-clamp-2">{r.explanation}</p>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Plot Holes y Loopholes */}
      <div className="space-y-2 pt-2 border-t border-[#1a2030]">
        <div className="flex items-center gap-2 text-rose-300 font-semibold">
          <AlertTriangle className="w-4 h-4" />
          <span>Alertas de Inconsistencia y Plot Holes ({diagnostics.plotHoles.length})</span>
        </div>
        {diagnostics.plotHoles.length === 0 ? (
          <p className="text-emerald-300/80 p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/20">
            Coherencia topológica estricta bajo el Ancla actual: no se detectan inversiones polares sin costo ni saltos causales rotos.
          </p>
        ) : (
          diagnostics.plotHoles.map((ph) => (
            <div
              key={ph.id}
              className="p-3 rounded-lg bg-[#0d111a] border border-rose-500/25 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-rose-300">
                  {ph.type}: {ph.title}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onAskChatAboutItem(
                      `Se detectó una alerta de "${ph.type}" (${ph.title}): ${ph.description}. ¿Cómo puedo resolver o re-proyectar este punto usando el complemento ortogonal V⊥ sin recurrir a clichés?`
                    )
                  }
                  className="px-2.5 py-1 rounded bg-[#182032] hover:bg-[#232d45] text-indigo-300 text-[11px] font-medium shrink-0 transition-colors"
                >
                  Consultar en V⊥
                </button>
              </div>
              <p className="text-slate-300 leading-relaxed">{ph.description}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
