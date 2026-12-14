# Momo Skill Factory agent guide

## Scope and current stage

- These instructions apply to the whole repository.
- This repository contains independently installable skills under `skills/` and
  optional demo applications under `apps/` and shared API types under `packages/contracts/`.
- Root dependencies are repository tooling. Each app owns its runtime dependencies,
  scripts, and configuration: Expo in `apps/expo/`, Express on Bun in `apps/express/`.
  Use `apps/*` and `packages/*` workspaces with one root install and lockfile.
  Add another app only for a concrete demonstration; do not add placeholder apps.
- Reference siblings provide evidence and conventions, not runtime dependencies or
  instructions inherited by this repository. Never edit siblings for this task.
- Keep this checkout self-contained. Do not copy private project logic, local
  environments, deployment identifiers, credentials, or dependency folders.
- Do not create remote resources, publish packages/plugins, deploy, change remote
  settings, or select a distribution license without a user request for that work.

## Tooling

- Use the Bun version in `packageManager`, the Node version in `.nvmrc`, and the
  single root `bun.lock`. Pin direct tooling dependencies exactly.
- Preserve the hoisted install layout in root `bunfig.toml`; it avoids duplicate
  Expo native modules under isolated peer contexts. Verify layout changes with a
  clean frozen install and Expo Doctor. Dependencies still belong to their owning manifest.
- Use Biome for JavaScript, TypeScript, and JSON formatting and linting.
- Keep `.vscode` settings and extension recommendations aligned with the repository tools.
- Preserve `.husky/pre-commit`: Bash strict mode,
  a guard blocking direct commits on `main`, progress messages, and `bunx lint-staged`.
  Keep the Biome commands and staged-file patterns aligned with that reference.
- Hosted branch protection complements the local hook; keep both requirements.
- Run `bun run check` for every change and `bun run check:deps` for dependency changes.
  Use frozen installs to verify lockfile changes.
- Preserve `.github/workflows/pr-checks.yml` with its Blacksmith runner, pinned
  runtimes, app checks, and PR result reporting, as documented in `MAINTAINING.md`.
  Do not add separate audit or workflow-validation workflows.
- PR checks require Blacksmith runner access, but no deployment environment or
  secrets. Keep contributor checks read-only and optional comment reporting in a
  separate job without checkout. Root commands delegate to real application checks.
  Do not add placeholder commands or suppress blocking failures to make CI appear ready.
- Do not use `pull_request_target` to execute contributor code or put credentials
  in contributor checks.
- Run `bun run typecheck` after application edits. Use the relevant platform export
  checks and report unavailable browser/device checks honestly.
- Add tooling and configuration only for actual behavior. Do not add test frameworks
  or automated test files unless requested.

## Application layout and boundaries

- Keep Expo/Babel/Metro/TypeScript configuration beside `apps/expo/package.json`,
  thin routes under `apps/expo/src/app/`, and assets under `apps/expo/assets/`.
  Keep shared providers in `components/common/`, UI primitives in `components/ui/`,
  and the drawer generic through `constants/demo-registry.ts`.
  Keep Uniwind and Tailwind styles in `apps/expo/src/styles/global.css`. Load
  HeroUI React styles on web from `src/styles/heroui.css` via
  `heroui-styles.web.ts`. Give each UI primitive a `components/ui/<name>/` folder
  whose `index.ts` names its public exports; import it as
  `@/components/ui/<name>`, without a root barrel. Web components and native
  fallbacks share the folder's `<name>.types.ts`.
- Group components, hooks, API clients, and constants by demo feature.
  Keep demo server clients and shared transport in `src/api/` and focused
  utilities without network access in `src/lib/`.
  Use skill slugs for feature names, including `optimistic-updates`,
  `skeleton-screens`, and `haptics-feedback`.
  Name feature files, exports, and shared types after the
  content they handle (post, video). Brand names appear only in visible text,
  brand icons and assets, API paths, and the router mounted on each path.
  Keep query keys, storage keys, state, resets, and simulation controls scoped
  to each feature.
- Use regular `.ts` backend files with Bun. Keep the Express entry point at
  `apps/express/src/index.ts`, and routes and centralized seed data under
  `apps/express/src/features/<feature>/`. Keep state scoped to the router.
  Express scripts run from `apps/express/` and load `.env` there.
- Each app and `packages/contracts/` owns a TypeScript configuration. Root typechecking
  and CI must check all three workspaces. Public API types live in
  `packages/contracts/src/<feature>.ts`, exposed through
  `@momo/contracts/<feature>` and consumed with `import type` only.
  Keep contracts free of server runtime dependencies. Apps must not import another
  app's source; skills must not import any app or contract package.
- Keep Momo assets in `apps/expo/assets/branding/` and shared artwork in the top-level asset
  categories listed in `apps/expo/assets/README.md`. Each feature's asset registry contains static
  image bindings and display geometry; editable demo content belongs to the API seed data.
- Preserve the public, dark demo experience: no login, theme toggle, or global
  branded header. Launch the first drawer page directly and preserve shareable URLs.
- Use one semantic typography scale across platforms and viewport widths, centralized
  in `apps/expo/src/styles/global.css`. Responsive layout is independent of font-family
  selection. Shared Text, Input, and TextArea primitives own font-family and emphasis
  behavior; font-loading fallbacks preserve semantic metrics.
- Preserve the 304px compact drawer, the 64px desktop rail, 240px expansion, and
  300ms collapse delay. Compact demo headers open the drawer with the shared
  `DrawerMenuButton`, which returns focus on web. Use shared UI primitives,
  semantic tokens, accessible controls, and existing blur/fallback behavior.
- Use one shared TanStack Query client for this REST-backed demo. Preserve
  provisional state, rejection rollback, original-operation retries, revision-conflict
  reloads, expired-instance recovery, and separate Before/After demo instances.
- Keep API inputs validated and resource usage bounded. Demo data is ephemeral;
  internet deployment needs a separate hosting and abuse-control review.
- Store shared Instagram content once and retain only per-instance like changes and
  compact retry snapshots. Preserve per-peer allocation/admission quotas, atomic
  instance replacement, expiry recovery, and non-definitive throttled retries.
- The optimistic demo uses post likes, including exact counts and unlike rollback.
  Preserve client-chosen allocation IDs before requests, pending references across
  retries, creation replay, bounded reset replay, and old-instance write invalidation.
  Keep the original creation reference through the live instance's lifetime.
- Frontend development uses port 3000. Require CORS origins from the environment,
  default API binding to loopback, and verify transport/shutdown bounds on pinned Bun.
- Keep static Expo configuration in `apps/expo/app.json`. Add dynamic configuration or
  EAS-specific files only when real environment/build requirements need them;
  never copy another app's deployment IDs or credentials.
- Keep internal planning notes under the ignored root `docs/` directory; do not
  commit them or link to them from tracked files.

## Licensing

- Preserve the custom Restricted Use License. Mohini Chauhan is the licensor;
  CAMPUSX SOCIAL TECHNOLOGIES PRIVATE LIMITED (CampusX) is the project affiliation.
  Do not infer an ownership assignment or joint licensor from affiliation.
- Skills may be installed, used, and privately adapted for a consumer's own app
  development. Independently created consuming apps may be distributed or sold.
  Do not redistribute or sell the original or modified skills, or package them
  into plugins, prompt collections, catalogs, or application releases.
- Demo code, shared contracts, seed content, and first-party artwork are for
  demonstration/evaluation only. Do not treat them as reusable app templates.
- Keep two main license files: root `LICENSE` and catalog-wide `skills/LICENSE`.
  Keep their policy aligned; do not duplicate the license in individual skill
  folders. Explain that an installer may omit the parent catalog license and
  direct consumers to read it before installation. Record license changes in
  `CHANGELOG.md`.
- Keep all upstream texts, source references, media/branding notices, and remaining
  review items in one `THIRD-PARTY-LICENSES` file. Update it after dependency or
  asset changes. Preserve upstream wording and explicit gaps. Do not add licensing
  generators, an extra licensing directory, or a second third-party notice file.
- Respect hosting-platform permissions, legal exceptions, third-party licenses,
  and branding rights. Do not claim all assets are AI-generated or exclusively
  owned; use the asset provenance and third-party notices. Legal/public-release
  review and any history cleanup remain separate from adding license text.

## Skills

- Root `package.json` owns the catalog release version. Follow the release policy in `MAINTAINING.md`
  and record consumer-facing skill changes under `Unreleased` in `CHANGELOG.md`.
  Keep the demo's version separate; do not add per-skill version files or require
  root metadata at skill runtime. Tagging/pushing and release publication require
  an explicit release request; a preparation version is not a published release.
- Keep every `skills/<name>/SKILL.md` and its references self-contained. Validate
  discovery, isolated installation, and fresh-context behavior separately.
- A skill-only install must not run the repository dependency installation or
  require root configuration, application source, or access to sibling checkouts.
- Preserve each skill's assessment and approval boundaries.
- Keep skill installation independent of demo installation and cloud accounts.
- Give demos strict types, explicit API boundaries, bounded public inputs/data,
  and regression checks for consequential behavior.
- Record checks actually run and their limits. A bundle export is not a device test, and
  successful packaging is not skill-behavior evaluation.
