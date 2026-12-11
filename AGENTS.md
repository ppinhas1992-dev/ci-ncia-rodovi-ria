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

## v0.7 decisions
- Filters for school/admin dashboards and sales live in the URL via services/url-filters.ts (filterSearch + oneOf); unknown values fall back to defaults. Why: shareable, reload-safe, never trusted raw.
- AppShell owns navigation: desktop sidebar (sticky inner column so the background spans long pages) and a mobile QuickNav (first four items + "Mais" opening the full menu). Why: no route is hidden on mobile.
- Production drafts live in production/ (SQL migrations, RLS, isolation tests run only on a throwaway local Postgres via run-local-tests.sh). Never apply them to real infrastructure from this project; never use supabase/migrations for them.
- RLS policies must not subquery tables the caller cannot read; use security-definer boolean helpers with fixed search_path. Why: isolation tests caught this bug.
- services/geolocation.ts is the only geolocation code and no screen imports it; tests use mocks. services/ports.ts defines server adapters; any adapter must pass src/test/ports.contract.test.ts.
- Quiz performance (services/quiz.ts, localStorage) stores only question ids/picks, separate from the question bank.
- e2e/ holds Playwright scripts against the local dev server.

## v0.8 decisions
- Pedagogical plans live in DemoState.plans; rules (suggestions, transitions, student visibility) in services/plan.ts with tests. Why: suggestions are proposals only; students see items only after instructor validation.
- COMPETENCY_CONTENTS is an illustrative demo mapping, never presented as an official programme; drafts and other categories are excluded.
- e2e/integracao_perfis.py covers lesson → validation → student → school, transfer keeping sales, and off-catalogue access.
- Evaluation templates (services/templates.ts) are append-only versions; evaluations store templateId+templateVersion and are never rewritten. Why: historical scores keep their original meaning.
- Admin changes go through appendAudit (services/audit.ts): ids and summaries only, no PII; merge only folds rapid typing. It is a local simulation, not a real audit.
- Quality reports (services/quality.ts) measure record completeness grouped by phase/category/template, never by instructor or student; flag n < 5.
- services/sync-outbox.ts: future server sync uses an idempotent outbox (key per record, exponential backoff, permanent rejections kept for review); AuthPort roles always come from the server. Not wired to any screen or service.
- Schedule import (services/schedule-import.ts): neutral CSV contract, preview never mutates, apply needs explicit confirmation, idempotent by externalId, conflicts rejected not auto-resolved; imported lessons stay in DemoState.importedLessons. No AGE connection.
- Outbox items carry a school+session scope; review items (rejected/exhausted/expired) are kept, never auto-dropped; flushes are serialised.
