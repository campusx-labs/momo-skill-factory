# Skill catalog

Skills for coding agents working on React and React Native apps, including Expo.
Each skill installs on its own. See the [installation instructions](../README.md#install-a-skill).

| Skill | What it does for you | Ask your agent | Before you start |
| --- | --- | --- | --- |
| [optimistic-updates](optimistic-updates/SKILL.md) | Makes actions such as likes, saves, and edits show their result immediately, then rolls back cleanly if the server rejects them. Assesses, implements, repairs, and tests. | "Use optimistic-updates to assess the like button on the post screen." | Non-Convex API data must use TanStack Query. If it uses another client, the skill proposes a migration and stops if you decline. Existing Convex data stays on Convex. |
| [skeleton-screens](skeleton-screens/SKILL.md) | Replaces spinners and blank areas with placeholders shaped like the real content, so the screen doesn't jump when data arrives. Fixes skeletons that flicker, get stuck, or don't match. | "Use skeleton-screens to assess the loading state of the product page." | No setup. It works with your existing data client and UI kit. |
| [haptics-feedback](haptics-feedback/SKILL.md) | Plans, adds, and reviews haptic feedback for selections, gestures, and action outcomes. | "Use haptics-feedback to plan feedback for snapping this slider into place." | Specify the interaction and target platforms. Ask for a plan if you want to review it before edits. |

To call a skill by name, type `$skill-name` in Codex or `/skill-name` in Claude
Code. In other agents, name the skill in your request. Agents may also pick a
skill on their own when a request matches its description.

## How a skill works

1. **Assess.** When planning is needed, the agent reads the code you point it at
   and proposes concrete changes. It may recommend no change.
2. **Get approval.** `optimistic-updates` and `skeleton-screens` ask for approval
   before editing. A direct request to implement with `haptics-feedback`
   supplies that approval.
3. **Implement and verify.** The agent makes the approved changes, reviews them,
   and runs your project's checks. It reports what it verified and what it could
   not check, such as a test on a real device.

`optimistic-updates` and `skeleton-screens` ask before committing and never push.

## What is in a skill folder

- `SKILL.md` holds the rules the agent follows on every run.
- `references/` holds detailed guidance. The agent opens only the files it needs.
- `agents/` holds display metadata for agent hosts.

## License

Read the [Restricted Use License](LICENSE) before installing. You can privately
adapt these skills for your own app development. Installers may omit this
license file when they copy a skill.
