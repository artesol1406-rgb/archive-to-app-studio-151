<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Analyzer
- AI endpoints live in `src/lib/analyzer.server.ts` and are served by the `/api/$` server route; the client keeps `fetch('/api/...')` calls so the ported UI stays unchanged.
- Model calls go through the Lovable AI Gateway with a primary + fallback Gemini model list (`MODELS`), mirroring the original app's fallback behavior.
- Count and partition manuscripts deterministically in the shared chunking module; preserve text exactly so AI inference cannot lose residual content.
- Keep operational reference extracts in the shared manual context and original sources in docs/reference; all narrative AI prompts use that context for consistent interpretation.
- Store pairwise anchor observations, dipoles, rhythm and indexed textual plane resolutions in raw scenes; reproject without mutating the raw analysis, and treat cross-plane findings as narrative hypotheses rather than computed Hilbert-space proofs.
