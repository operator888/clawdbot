# Technical Specification: Sales AI Agent

## 1. Technical Context
- **Base Project**: Clawdbot (personal AI assistant).
- **Environment**: Node.js 22+, Bun, TypeScript.
- **Key Dependencies**: Zod (schema), Vitest (testing), TypeBox (tool schemas).

## 2. Implementation Approach
The Sales AI Agent will be implemented as a specialized agent configuration with a dedicated workspace structure. It will leverage existing Clawdbot capabilities for host interaction and autonomous execution.

### 2.1 Sales Workspace Templates
We will introduce a new set of workspace templates specifically for the Sales Agent. These will guide the LLM's behavior and provide a structured way to manage sales goals and data.

### 2.2 Workspace Bootstrapping
`src/agents/workspace.ts` will be updated to handle these new templates. When a sales agent is initialized, it will receive:
- `SOUL.md`: Sales-specific personality (professional, persistent, goal-oriented).
- `IDENTITY.md`: Role as a Sales Specialist.
- `GOALS.md`: Current sales objectives.
- `WORKFLOW.md`: Multi-step sales process.
- `REQUIREMENTS.md`: Target criteria and constraints.
- `LEADS.csv`: Initial empty structured data file for lead tracking.

### 2.3 Agent Configuration Preset
We will provide a preset for the `sales-specialist` agent in the CLI `agents add` command. This preset will include:
- **Tools**: `full` profile (browser, bash, messaging).
- **Heartbeat**: Pre-configured to run frequently (e.g., every 30 minutes) to perform autonomous tasks.
- **Model**: Recommended high-reasoning model (e.g., Claude 3.5 Sonnet).

## 3. Source Code Structure Changes

### 3.1 New Files
- `src/agents/templates/sales/SOUL.md`
- `src/agents/templates/sales/IDENTITY.md`
- `src/agents/templates/sales/GOALS.md`
- `src/agents/templates/sales/WORKFLOW.md`
- `src/agents/templates/sales/REQUIREMENTS.md`
- `src/agents/templates/sales/LEADS.csv`

### 3.2 Modified Files
- `src/agents/workspace.ts`: Add logic to detect and apply sales templates.
- `src/commands/agents/commands/add.ts`: Add `--preset sales` flag.
- `src/routing/session-key.ts`: (Optional) add a reserved ID for sales if needed.

## 4. Data Model Changes
- Existing `ClawdbotConfig` (via `AgentEntrySchema`) supports custom tool configurations and heartbeat settings. No schema changes required.

## 5. Delivery Phases

### Phase 1: Workspace & Templates
- Create the sales templates.
- Update `ensureAgentWorkspace` to support sales-specific initialization.

### Phase 2: CLI Integration
- Implement the `--preset sales` in `clawdbot agents add`.
- Ensure it sets up the correct tools and heartbeat defaults.

### Phase 3: Autonomous Run Loop
- Verify that `heartbeat` correctly triggers the agent with the new instructions.
- Ensure the agent can read/write to `LEADS.csv` using `bash-tools`.

### Phase 4: Verification
- Add vitest tests for workspace initialization.
- Perform a manual end-to-end run.

## 6. Verification Approach
- **Lint**: `pnpm lint`
- **Type-check**: `pnpm build`
- **Tests**: `pnpm test src/agents/workspace.test.ts` (new tests added).
- **E2E**: `clawdbot agents add --id sales-agent --preset sales` followed by checking the created workspace.
