# Product Requirements Document: Sales AI Agent

## Overview
The Sales AI Agent is an autonomous specialist designed to perform end-to-end sales activities on a host computer. It operates 24/7, utilizing goals, requirements, workflows, and knowledge instructions to achieve sales targets such as lead generation, research, and outreach.

## Goals
- **Autonomy**: Operate without constant human intervention once configured.
- **Persistence**: Maintain state across runs to track progress (e.g., lead status).
- **Efficiency**: Utilize host tools (browser, CLI, messaging) to perform tasks rapidly.
- **Customizability**: Allow users to easily define goals, workflows, and behavior.

## Target Audience
Sales professionals, small business owners, and growth hackers who want to automate their sales pipeline.

## Functional Requirements

### 1. Agent Configuration
- **ID**: `sales-specialist` (or customizable).
- **Workspace**: Dedicated directory for sales-related data, logs, and state.
- **Identity**: Pre-configured `SOUL.md` and `IDENTITY.md` tailored for professional sales representation.

### 2. Autonomous Execution
- **Continuous Loop**: Ability to run in a "daemon" mode or be triggered by a high-frequency `heartbeat`.
- **Goal-Driven**: The agent reads its `GOALS.md` to determine its current priority.
- **Adaptive Workflow**: Support for multi-step workflows defined in `WORKFLOW.md`.

### 3. Knowledge Base & Instructions
The agent's workspace will contain structured markdown files:
- `GOALS.md`: High-level objectives (e.g., "Generate 50 leads for Project X").
- `REQUIREMENTS.md`: Constraints and criteria (e.g., "Target: CTOs of Series A startups").
- `WORKFLOW.md`: Step-by-step instructions (e.g., "1. Search LinkedIn, 2. Verify with Hunter.io, 3. Draft email").
- `BEHAVIOR.md`: Tone of voice, persistence levels, and ethical guidelines.
- `KNOWLEDGE.md`: Product information, FAQs, and value propositions.

### 4. Tooling Integration
- **Web Research**: Full use of `browser-tool` for lead scraping and company research.
- **Communication**: Use of `message-tool` and channel extensions (LinkedIn, Slack, Email) for outreach.
- **Data Management**: Use of `bash-tools` to read/write CSVs or local databases (SQLite).
- **Scheduling**: Integration with `cron-tool` for follow-ups.

### 5. State & Memory
- **Lead Tracking**: A local database or CSV to track "Lead -> Status -> Last Contacted".
- **Short-term Memory**: Contextual awareness of recent interactions within the session.
- **Long-term Memory**: Integration with Clawdbot's memory system for historical context.

## Non-Functional Requirements
- **Reliability**: Should handle tool failures or rate limits gracefully.
- **Security**: Never expose credentials; utilize existing Clawdbot auth profiles.
- **Visibility**: Provide clear logs and status updates to the user via Clawdbot channels.

## Implementation Phases
1. **Phase 1: Structure**: Define the `sales-specialist` agent and its workspace templates.
2. **Phase 2: Autonomous Loop**: Implement the persistent runner or enhanced heartbeat logic.
3. **Phase 3: Sales Toolkit**: Ensure all necessary tools (browser, messaging) are optimized for sales workflows.
4. **Phase 4: User Interface**: CLI commands to manage goals and monitor progress.
