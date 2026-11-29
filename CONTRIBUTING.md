# Contributing

Use a focused branch and a pull request with a clear problem, scope, and evidence. Keep
unrelated refactors separate. The local hook uses Bash strict mode,
blocks direct commits on `main`, prints progress messages, and runs `bunx lint-staged`
for staged JavaScript, TypeScript, and JSON formatting/linting. Review the resulting
staged diff before committing. Hosted review and CI remain required.

## Licensing and contribution scope

The [Restricted Use License](LICENSE) permits skill use in your own application
development while prohibiting redistribution/resale of original or modified skills.
The demo, shared contracts, and first-party media are for local evaluation
and demonstration. You may share credited screenshots or recordings to explain
the demo under the license. Redistributing demo files or reusing them in other
products requires written permission. Third-party rights and mandatory legal
exceptions still apply.

Keep the root `LICENSE` and the catalog-level `skills/LICENSE` aligned. The catalog
has one shared license; do not add copies inside individual skill folders. A skill
installer may omit the parent license file, so installation documentation must
point readers to the catalog terms before installation.
License changes are consumer-facing catalog changes and must be described under
`Unreleased`. Do not imply that an independently developed consuming application
inherits these restrictions solely because its developer used a skill.

Keep upstream texts, source references, media/branding notices, and open review
items together in `THIRD-PARTY-LICENSES`. Update that file when dependencies or
assets change, preserving upstream wording. Do not invent copyright holders or
fill missing notices from a guessed template. Review open items and any additional
native/binary notices before distributing the affected build. No notice collector
or additional licensing directory is required by this project.

Contributors retain their own rights unless they separately agree otherwise. Do not
assume that a pull request transfers ownership to Mohini Chauhan or CampusX. Before
accepting outside contributions, confirm the rights and maintainer permission needed
to include and distribute them under the intended terms. No contributor agreement
or company ownership assignment is created by the project-affiliation notice.

## Development

1. Use the Node and Bun versions documented in the README.
2. Run `bun install --frozen-lockfile` from the root.
3. Make the change and run `bun run check`.
4. Run `bun run check:deps` for dependency changes. Commit the manifest and root
   lockfile together; review transitive changes and lifecycle scripts.
5. Include relevant evidence and remaining limitations in the pull request.

Use `bun run check:fix` to apply formatting. Add dependencies with
`bun add --dev --exact <package>` only when repository tooling needs them. Runtime
dependencies belong to their owning manifest: `apps/expo/package.json` or
`apps/express/package.json`. Add dependencies from that app and commit the single
root lockfile. Shared API types belong in `packages/contracts/` with no runtime
server dependencies. Both apps consume its typed exports, never another app's source.
Keep application assets under `apps/expo/assets/`. Run `bun run typecheck` to check
contracts, Express, and Expo. Add features within existing apps; add another app
only when a real demonstration needs it.

## Catalog changes and releases

For consumer-facing skill changes, add an entry under `Unreleased` in
[CHANGELOG.md](CHANGELOG.md). Identify the affected skills, compatibility impact,
validation, and migration steps when required. Explain the intended patch/minor/major
impact in the PR; update the root catalog version during release preparation.
Demo-only and internal tooling changes do not require a catalog version bump.

The root `package.json` is the single catalog version source. Keep skill bundles
independently installable without per-skill manifests or version files. Identify
an installed skill by its name and exact catalog tag or full commit SHA.

Use semantic versioning across the catalog:

- Compatible fixes and clarifications receive a patch bump.
- New skills or compatible capabilities receive a minor bump.
- Breaking changes receive a minor bump while on `0.x`, explicitly marked breaking;
  from `1.0.0` onward, they receive a major bump. Breaking changes include skill
  removal/renaming, new required tools, and incompatible approval boundaries.
- Demo-only and internal tooling changes do not bump the catalog. Use the highest
  applicable bump across affected skills.

Releases are manual and require explicit release approval:

1. Confirm distribution rights, legal review of the custom license and authority to
   grant it, a monitored private security-reporting
   path, repository protections, and hosted CI results before public release.
2. Review changed bundles and verify discovery and isolated installation for the
   supported agents. Run fresh-context behavior evaluations for behavior changes
   and before the initial release; packaging checks alone are insufficient.
3. Run the relevant repository and demo checks. Record exact tools, results, and
   unresolved findings. Keep dependencies and demo code out of skill-only installs.
4. Prepare a reviewed release PR with matching root version and dated changelog
   heading `X.Y.Z - YYYY-MM-DD`. Retain an `Unreleased` section and document breaking
   changes, required actions, and validation limits.
5. After approval and merge, tag the exact reviewed commit on `main` with an annotated
   `vX.Y.Z` tag and publish matching GitHub Release notes. Verify installation from
   that tag before announcement. Mark preview versions as prereleases.

Never overwrite a published tag. Correct a bad release with a new version; consumers
can reinstall a known-good exact revision in a fresh session after reviewing local
customizations. Reinstallation does not undo application changes made by a skill.
Creating a local version record does not publish a release or authorize tagging/pushing.

## GitHub security settings

These controls require configuration in GitHub settings.
Use the existing PR workflow. No additional workflow, action, package, or secret is
needed for this checklist. Pushing, changing settings, and making the repository
public remain separate actions requiring explicit authorization.

- [ ] **Outside-contributor workflow approval:** under Settings → Actions → General,
  require approval for workflows from **all outside collaborators**, rather than
  only first-time contributors. Record the effective policy, including any
  organization override. Review contributor changes before approving a run.
- [ ] **Protect `main`:** under Settings → Rules → Rulesets (or Branches → branch
  protection), enforce an active rule targeting `main`. Require a pull request,
  at least one maintainer approval, and the existing validation job `checks` to
  succeed. Confirm that accounts eligible to satisfy the general approval rule
  are maintainers. Select the exact `checks` context from a hosted PR run in
  the release repository and choose GitHub Actions as its source where available.
  The separate `report` job posts the result comment. Confirm force pushes and
  deletion are blocked, and review bypass permissions so maintainers cannot
  routinely skip the protections.
- [ ] **Require code-owner review:**
  confirm [CODEOWNERS](.github/CODEOWNERS) exists on `main`, has no GitHub syntax
  errors, and both listed accounts still have write access or higher. Enable
  **Require review from Code Owners** in the `main` rule. Both accounts own all
  files. Verify owner requests on a ready-for-review PR changing an ordinary file
  and on one changing a workflow. Record merge status while `checks` is pending,
  after it passes with owner approval missing, and after an owner approves.
  Approval from either eligible owner suffices. The PR author cannot approve their
  own PR.
- [ ] **Secret protection:** under Settings → Advanced Security, enable repository
  secret scanning and push protection where available. Review existing alerts
  and handle exposed credentials according to [SECURITY.md](SECURITY.md). Verify
  the repository-level configuration; personal-account push protection alone is
  not evidence that repository protection is enabled. Recheck the effective
  settings after any separately authorized visibility change.
- [ ] **Private vulnerability reporting:** under Settings → Advanced Security,
  enable **Private vulnerability reporting** when the repository is public.
  Confirm **Report a vulnerability** appears in the repository's Security tab
  as described in [SECURITY.md](SECURITY.md).

Record the verifier, date, and effective value when completing each item. Never
include secret values. Do not mark an item complete based only on an intended
configuration or this document.

GitHub references: [Actions settings](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository),
[ruleset rules](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets),
[code owners](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners),
[repository security setup](https://docs.github.com/en/code-security/getting-started/quickstart-for-securing-your-repository),
and [private vulnerability reporting](https://docs.github.com/en/code-security/how-tos/report-and-fix-vulnerabilities/configure-vulnerability-reporting/configure-for-a-repository).

## Workflow validation

The PR workflow uses a Blacksmith runner for repository and app checks.
Node comes from `.nvmrc`, Bun from `packageManager` in
`package.json`, and actions are pinned to verified commit SHAs. Update action pins
deliberately, verify the upstream release, and rerun workflow validation. PR checks
need runner access but no GitHub environment or deployment secrets.

- Every PR to `main` or `release/**` runs a frozen install and Biome. Bun's downloaded
  package cache is reused by OS, architecture, runtime, and lockfile; installation is
  never skipped on a cache hit. Superseded runs are cancelled.
- Only changes under `skills/`, issue templates, the PR template, or the
  root `AGENTS.md`, `CHANGELOG.md`, `CONTRIBUTING.md`, `README.md`, and `SECURITY.md` skip app checks.
  Any other changed path runs the full app checks, including workflow, manifest,
  lockfile, runtime, and configuration changes. Both sides of renames are considered.
- App and shared-contract changes run TypeScript for all three workspaces and non-blocking Expo Doctor. Drafts skip the three
  platform exports; marking them ready for review triggers another run. A successful
  draft check therefore does not establish bundle readiness. Require review and mark
  PRs ready before merging. Exports do not verify device behavior.
- Every run has step results and a job summary, including Doctor warnings. Fork and
  Dependabot PRs use these results without attempting a write-token comment.
  Same-repository PRs update one comment from a separate job that never checks out
  contributor code. Comment failures are advisory; require the `checks` job for merges.

One check job shares one dependency install across the checks and exports. No bundle
artifacts or Metro caches are uploaded. Benchmark cold and warm runs before adding
more caching or splitting jobs. Standard GitHub-hosted runners are free for public
repositories; compare those with Blacksmith's speed and provider cost after the
first hosted runs ([GitHub billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions)).

Check YAML syntax, referenced commands, and any embedded scripts when editing
workflows. Biome does not validate YAML. Use `actionlint` with the custom runner
label declared in a temporary config, and validate the embedded Bash and JavaScript.
Check app/contract/skill/config and root documentation changes, renamed/deleted files, draft-to-ready transitions,
failed checks, cancellation, fork PRs, and comment updates. Verify the workflow on
the target GitHub repository before requiring it for merges. Merge queues need a
separate `merge_group` design before enabling them. Standalone audit and
workflow-validation workflows are not included.
Future deployment workflows remain separate from PR validation.

## Review expectations

Check correctness, consumer compatibility, recovery, accessibility where relevant, and
provenance of copied material. Provide regression evidence proportional to the change.
Report unavailable checks explicitly. No test framework, application, or placeholder
skill is required for documentation-only foundation work.

Report suspected vulnerabilities according to [SECURITY.md](SECURITY.md). Be respectful
and specific in reviews; discuss code and evidence, not personal traits.
