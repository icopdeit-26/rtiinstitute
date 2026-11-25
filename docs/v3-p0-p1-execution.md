# RTI Institute V3 — P0/P1 initial increment (2026-11-25)

Baseline commit: dbac38a01412fc90bb439880229ec204ff42b227. Existing architecture: Next.js 16.4.6, React 19, Prisma 6.19.3, PostgreSQL, Node 24/26. Existing production verification workflow covers lint, typecheck, tests, build, migrations, restore and smoke tests.

## Changes
- Replace dense homepage carousels and repeated lead panels with concise server-rendered sections; keep existing CMS block activation/order and detail routes.
- Use published catalog counts, limit visible academy and flagship previews to six and hot topics to three. Keep FAQ in native details and links to full catalog.
- Remove homepage pricing; correct flagship carousel base price label to Option A. Existing pricing detail and gating remain unchanged.
- Remove stale 306 count in header and planner metadata; use actual catalog length in planner.
- Preserve existing publication controls, authentication, forms, database schema, and deployment configuration.

## Validation and limits
This increment requires the repository CI and review before merging. No local dependency installation or browser execution was available to this connector, and live endpoints were not independently verified. The repository AGENTS.md asks for installed Next.js documentation; no new framework APIs were introduced. Existing hero slide editor now only supplies the first published badge on the streamlined homepage; full slideshow is intentionally no longer rendered. Validate CMS ordering/activation, mobile layout, accessible links, homepage hero, metadata/JSON-LD consistency, pricing and inquiry paths. Remaining P0 work: runtime environment and indexability, Search Console, real lead delivery and Hostinger deployment. Remaining P1/P2–P4 scope: design system/navigation, verified content, comprehensive catalog SEO, planner/calculator/proposal, CRM/analytics, TrainLive/LMS. Do not infer completion from this commit.

Rollback: revert the PR merge commit or revert this increment; no database changes.
