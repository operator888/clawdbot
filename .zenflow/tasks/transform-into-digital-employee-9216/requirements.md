# Product Requirements Document (PRD) - Digital Employee Enterprise Platform

## 1. Introduction
The objective is to transform Clawdbot from a personal AI assistant into a commercial-grade "Digital Employee" Enterprise Platform. This platform will cater to non-technical business users, enabling them to easily "hire", manage, and audit AI Agents.

## 2. Target Audience
Non-technical business users and enterprises who want to deploy AI agents for specific business tasks (Sales, Support, etc.) without needing technical expertise.

## 3. Key Features

### 3.1. Simplified User Interface (Business-Centric)
*   **Local Dashboard Service**: A lightweight web UI providing a "Control Panel" for non-technical users.
*   **Agent Lifecycle Management**: Simple **Start**, **Stop**, and **Restart** buttons for each agent.
*   **Audit Logs (Activity Feed)**: A user-friendly feed that translates technical JSON logs into business actions (e.g., "Sales Agent sent an email to Lead X").

### 3.2. Marketplace & Remote Loading System
*   **Agent Downloader**: Fetch Agent Presets (SOUL, WORKFLOW, TOOLS) from a remote URL.
*   **Dynamic Loading**: A new command `clawdbot hire <agent-id>` to download and configure agents automatically.
*   **Background Updates**: Automatic background sync for agent workflows and logic updates.

### 3.3. Commercial & Licensing Layer
*   **License Registration**: A new command `clawdbot register <license-key>` to activate the platform.
*   **Gatekeeping**: Validation of entitlements (ownership of specific agents), subscription status, and seat counts (max concurrent agents).
*   **Usage Reporting**: Secure heartbeat reporting to a central server for billing and status tracking.

### 3.4. Onboarding for Non-Technical Users
*   **Zero-Config Setup**: A first-run wizard to automate environment variable setup (API keys, workspace paths).
*   **One-Click Deployment**: Ensure the installation and agent-run process is terminal-free after the initial setup.

## 4. Technical Requirements

### 4.1. Language & Frameworks
*   **Runtime**: Node.js (TypeScript).
*   **Web UI**: Enhance existing Lit-based UI.

### 4.2. Security & Stability
*   **Encryption**: Securely store license keys and local credentials.
*   **Validation**: Validate SSL and checksums for downloaded agent templates.
*   **Auto-Recovery**: Implement auto-restart/recovery for crashed agents to ensure "24/7 Digital Employee" uptime.

## 5. Implementation Phases (Proposed)
1.  **Phase 1: Marketplace & Remote Loading**: Implement the downloader and `clawdbot hire` command.
2.  **Phase 2: Licensing Layer**: Implement license registration and gatekeeping.
3.  **Phase 3: Business Dashboard**: Enhance the web UI with agent controls and Activity Feed.
4.  **Phase 4: Onboarding**: Refine the onboarding wizard for zero-config setup.

## 6. Assumptions & Dependencies
*   **Remote Servers**: Assumes the existence of a Marketplace server and a Licensing/Billing server.
*   **Agent Preset Format**: Agent presets are expected to be packaged in a way that includes all necessary metadata and logic.
*   **Connectivity**: Requires internet access for initial setup, licensing, and marketplace downloads.
