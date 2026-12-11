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

## Instructor practical prototype
- Keep simulated practical sessions in DemoState.practices, keyed by lessonId with original instructorId; this preserves history without changing commercial attribution.
- Keep cycle transitions and human-rating validation in services/practice.ts with tests; SVG diagrams are static schematics, never geographic tracking.
- Real GPS requires a separately reviewed provider, lesson-scoped consent, privacy/retention validation and native offline/background tests; no geolocation calls in this prototype.

- School area: metrics derive only from demo data/local state, show sample size and "sem dados"; no rankings or performance judgments. CSV export is aggregated by competency, no personal or location data.
- Admin area: schools/users/contents are editable copies in DemoState read through the repository; repo.contents() hides drafts from students, repo.allContents() is admin-only. Validation and commission transitions live in services/admin.ts with tests; never delete history or revoke accessRights when deactivating.
