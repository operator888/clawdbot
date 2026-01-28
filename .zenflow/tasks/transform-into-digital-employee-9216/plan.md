# Full SDD workflow

## Configuration
- **Artifacts Path**: {@artifacts_path} → `.zenflow/tasks/{task_id}`

---

## Workflow Steps

### [x] Step: Requirements
<!-- chat-id: db3e8076-4439-458c-bed7-88ef28e8da2a -->

Create a Product Requirements Document (PRD) based on the feature description.

1. Review existing codebase to understand current architecture and patterns
2. Analyze the feature definition and identify unclear aspects
3. Ask the user for clarifications on aspects that significantly impact scope or user experience
4. Make reasonable decisions for minor details based on context and conventions
5. If user can't clarify, make a decision, state the assumption, and continue

Save the PRD to `{@artifacts_path}/requirements.md`.

### [x] Step: Technical Specification

Create a technical specification based on the PRD in `{@artifacts_path}/requirements.md`.

1. Review existing codebase architecture and identify reusable components
2. Define the implementation approach

Save to `{@artifacts_path}/spec.md` with:
- Technical context (language, dependencies)
- Implementation approach referencing existing code patterns
- Source code structure changes
- Data model / API / interface changes
- Delivery phases (incremental, testable milestones)
- Verification approach using project lint/test commands

### [x] Step: Planning

Create a detailed implementation plan based on `{@artifacts_path}/spec.md`.

1. Break down the work into concrete tasks
2. Each task should reference relevant contracts and include verification steps
3. Replace the Implementation step below with the planned tasks

Save to `{@artifacts_path}/plan.md`.

## Implementation Tasks

### [x] Task: Marketplace - Implement `clawdbot hire <agent-id>`
<!-- chat-id: 5b38cc6c-4a3c-4c5d-b212-60a3361707ff -->
- Create `src/commands/agents.commands.hire.ts`
- Implement downloader and extractor (ZIP/TAR)
- Add command to `src/entry.ts`
- Verification: `clawdbot hire sales-pro` should download a preset.

### [x] Task: Licensing - Implement `clawdbot register <license-key>`
<!-- chat-id: e120c798-c51c-40b8-90af-4c672be06d08 -->
- Create `src/commands/agents.commands.register.ts` (following project conventions)
- Implement license storage and basic validation logic
- Add command to `src/cli/program/register.agent.ts`
- Verification: `clawdbot register TEST-KEY` should store the key.

### [x] Task: Licensing - Implement Gatekeeping
<!-- chat-id: 87786fb0-7e34-4606-aae6-701d408aae4f -->
- Update `src/agents/pi-embedded-runner.ts` (or relevant runner) to check license status before execution.
- Verification: Agent should fail to run without a valid license.

### [x] Task: Dashboard - Add Agent Control RPC Methods
<!-- chat-id: e7693a61-af8e-42c9-bfb1-4f5bac7036bf -->
- Update `src/gateway/server-methods/agents.ts` with `agents.start`, `agents.stop`, `agents.restart`.
- Verification: Test via WebSocket or `clawdbot-rpc`.

### [x] Task: Activity Feed - Implement Activity Logger
<!-- chat-id: 690aeedf-45da-485d-9880-d886d41e694c -->
- Create `src/logging/activity.ts`
- Intercept key agent events and log as "Business Actions".
- Verification: Verify activity logs are generated during agent runs.

### [x] Task: UI - Create Digital Employee Dashboard
<!-- chat-id: 8e8d9d2a-72c8-4890-b47c-aeb920fe8a33 -->
- Create `ui/src/ui/views/dashboard.ts`
- Implement simplified UI with agent controls and activity feed.
- Update `ui/src/ui/app.ts` to include the new view.
- Verification: Open dashboard in browser and verify UI.

### [x] Task: Onboarding - Update Wizard
<!-- chat-id: 8575cec2-daef-4a55-9d6f-968de80aa044 -->
- Update `src/wizard/onboarding.ts` to include license registration and initial agent hiring.
- Verification: Run `clawdbot onboard` and verify flow.

### [x] Task: Final Verification & Lint
- Run `pnpm lint`, `pnpm build`, and tests.
- Verification: All checks should pass.

