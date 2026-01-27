# Technical Specification - Digital Employee Enterprise Platform

## 1. Technical Context
- **Runtime**: Node.js (TypeScript)
- **Frontend**: Lit (Web Components), Vite
- **Communication**: WebSocket (RPC), HTTP
- **Storage**: Local JSON files (config, licenses), encrypted credentials

## 2. Implementation Approach

### 2.1. Marketplace & Remote Loading System
- **Command**: `clawdbot hire <agent-id>`
- **Downloader**:
    - Use `undici` for HTTP requests.
    - Fetch agent metadata from `https://marketplace.clawd.bot/agents/<agent-id>`.
    - Download ZIP/TAR archive containing `SOUL.md`, `WORKFLOW.md`, and skills.
    - Extract using `jszip` or `tar`.
    - Place in `~/.clawdbot/agents/<agent-id>/`.
- **Dynamic Loading**:
    - Update `clawdbot.json` to include the new agent.
    - Ensure the gateway reloads configuration to recognize the new agent.

### 2.2. Commercial & Licensing Layer
- **Command**: `clawdbot register <license-key>`
- **Storage**: Save license in `~/.clawdbot/license.json`, encrypted using a machine-specific key.
- **Validation**:
    - Central server validation via `POST /v1/validate`.
    - Gatekeep agent execution in `src/agents/pi-embedded-runner.ts`.
    - Check for:
        - License validity.
        - Subscription status.
        - Entitlement for specific agent presets.
        - Max concurrent agent count.
- **Heartbeat**:
    - Augment `src/infra/heartbeat-runner.ts` to report active agents to the licensing server.

### 2.3. Simplified Dashboard & Activity Feed
- **Frontend**:
    - Create a new "Dashboard" view in `ui/src/ui/views/dashboard.ts`.
    - Simplify the interface: focus on Agent status, Start/Stop buttons, and Activity Feed.
    - Hide technical details (WebSocket URLs, tokens) from non-technical users unless in "Advanced" mode.
- **Agent Control RPC**:
    - Add `agents.start`, `agents.stop`, `agents.restart` to `src/gateway/server-methods/agents.ts`.
    - Implementation: Toggles `enabled: true/false` in agent config and reloads relevant services.
- **Activity Feed**:
    - Implement `ActivityLogger` in `src/logging/activity.ts`.
    - Emit `activity.log` events over WebSocket.
    - Translate technical logs (e.g., "message sent") into business actions (e.g., "Sent invoice to Lead X").

### 2.4. Zero-Config Onboarding
- **Wizard**: Enhance `clawdbot onboard` to:
    - Automatically detect/request missing API keys.
    - Register license.
    - Download a default "Digital Employee" (e.g., Sales Agent).

## 3. Data Model Changes

### 3.1. `clawdbot.json` Updates
```json
{
  "agents": {
    "instances": [
      {
        "id": "sales-pro",
        "enabled": true,
        "remoteId": "sales-specialist-v1"
      }
    ]
  },
  "license": {
    "key": "encrypted-key",
    "status": "active"
  }
}
```

## 4. Verification Approach
- **Unit Tests**: Test downloader, license validation, and activity logger.
- **Integration Tests**: Test `clawdbot hire` and `clawdbot register` commands.
- **Manual Verification**: Run the onboarding wizard and use the new Dashboard UI.
- **Lint/Type-check**: Run `pnpm lint` and `pnpm build`.
