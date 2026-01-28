import { html } from "lit";
import { formatAgo } from "../format";
import { icons } from "../icons";
import type { ActivityLogEntry, AgentsListResult } from "../types";

export type DashboardProps = {
  agentsList: AgentsListResult | null;
  activityLogs: ActivityLogEntry[];
  onHireAgent: () => void;
  onStartAgent: (agentId: string) => void;
  onStopAgent: (agentId: string) => void;
  onRestartAgent: (agentId: string) => void;
};

export function renderDashboard(props: DashboardProps) {
  const agents = props.agentsList?.agents ?? [];

  return html`
    <div class="dashboard-view">
      <section class="grid grid-cols-3 gap-4">
        <div class="card stat-card">
          <div class="stat-label">Hired Agents</div>
          <div class="stat-value">${agents.length}</div>
          <div class="muted">Active digital employees in your workforce.</div>
        </div>
        <div class="card stat-card">
          <div class="stat-label">Business Actions</div>
          <div class="stat-value">${props.activityLogs.length}</div>
          <div class="muted">Significant actions performed in this session.</div>
        </div>
        <div class="card stat-card hired-agents-card">
           <button class="btn btn--primary full-width" @click=${props.onHireAgent}>
             ${icons.plus} Hire New Agent
           </button>
           <div class="muted" style="margin-top: 8px; text-align: center;">
             Expand your workforce from the Marketplace.
           </div>
        </div>
      </section>

      <div class="grid grid-cols-12 gap-6" style="margin-top: 24px;">
        <!-- Left: Activity Stream -->
        <div class="col-span-8">
          <div class="card" style="height: 100%;">
            <div class="card-header flex justify-between items-center">
              <div>
                <div class="card-title">Activity Stream</div>
                <div class="card-sub">Real-time "Business Actions" performed by your agents.</div>
              </div>
              <div class="pill">Live Updates</div>
            </div>
            
            <div class="activity-list" style="margin-top: 16px;">
              ${props.activityLogs.length === 0
                ? html`<div class="muted-empty">No activity recorded yet.</div>`
                : props.activityLogs.map(
                    (log) => html`
                      <div class="activity-item">
                        <div class="activity-icon">${icons.activity}</div>
                        <div class="activity-content">
                          <div class="activity-message">${log.message}</div>
                          <div class="activity-meta">
                            <span class="activity-time">${formatAgo(log.ts)}</span>
                            <span class="activity-run-id">Run: ${log.runId.slice(0, 8)}</span>
                          </div>
                        </div>
                      </div>
                    `,
                  )}
            </div>
          </div>
        </div>

        <!-- Right: My Workforce -->
        <div class="col-span-4">
          <div class="card">
            <div class="card-title">Your Workforce</div>
            <div class="card-sub">Currently hired digital employees.</div>
            
            <div class="agent-list" style="margin-top: 16px;">
              ${agents.length === 0
                ? html`<div class="muted-empty">No agents hired.</div>`
                : agents.map(
                    (agent) => html`
                      <div class="agent-item">
                        <div class="agent-avatar">
                          ${agent.identity?.avatarUrl 
                            ? html`<img src="${agent.identity.avatarUrl}" alt="${agent.identity.name}" />`
                            : html`<div class="avatar-placeholder">${agent.identity?.emoji || agent.name?.slice(0, 1) || "?"}</div>`
                          }
                        </div>
                        <div class="agent-info">
                          <div class="agent-name">${agent.identity?.name || agent.name || agent.id}</div>
                          <div class="agent-status flex items-center gap-1">
                            <span class="statusDot ${agent.enabled !== false ? "ok" : ""}"></span>
                            <span class="muted">${agent.enabled !== false ? "Running" : "Stopped"}</span>
                          </div>
                        </div>
                        <div class="agent-actions flex gap-1">
                          ${agent.enabled !== false
                            ? html`
                                <button class="btn btn--icon" title="Stop" @click=${() => props.onStopAgent(agent.id)}>
                                  ${icons.stop}
                                </button>
                                <button class="btn btn--icon" title="Restart" @click=${() => props.onRestartAgent(agent.id)}>
                                  ${icons.refresh}
                                </button>
                              `
                            : html`
                                <button class="btn btn--icon" title="Start" @click=${() => props.onStartAgent(agent.id)}>
                                  ${icons.play}
                                </button>
                              `}
                        </div>
                      </div>
                    `,
                  )}
            </div>
          </div>
        </div>
      </div>
    </div>

    <style>
      .dashboard-view {
        padding-bottom: 2rem;
      }
      .activity-list {
        display: flex;
        flex-direction: column;
        gap: 12px;
        max-height: 500px;
        overflow-y: auto;
      }
      .activity-item {
        display: flex;
        gap: 12px;
        padding: 12px;
        background: var(--bg-card-alt, rgba(255, 255, 255, 0.03));
        border-radius: 8px;
        border: 1px solid var(--border-subtle);
      }
      .activity-icon {
        color: var(--accent);
        flex-shrink: 0;
      }
      .activity-message {
        font-weight: 500;
        color: var(--fg);
      }
      .activity-meta {
        font-size: 0.8rem;
        color: var(--fg-muted);
        margin-top: 4px;
        display: flex;
        gap: 12px;
      }
      .agent-list {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .agent-item {
        display: flex;
        gap: 12px;
        align-items: center;
        padding: 8px;
        border-radius: 8px;
        background: var(--bg-card-alt, rgba(255, 255, 255, 0.02));
      }
      .agent-avatar {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        overflow: hidden;
        background: var(--accent-subtle);
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .agent-avatar img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
      .avatar-placeholder {
        font-size: 1.2rem;
      }
      .agent-name {
        font-weight: 600;
      }
      .muted-empty {
        padding: 24px;
        text-align: center;
        color: var(--fg-muted);
        font-style: italic;
      }
      .full-width {
        width: 100%;
      }
      .flex { display: flex; }
      .items-center { align-items: center; }
      .justify-between { justify-content: space-between; }
      .gap-1 { gap: 4px; }
      .gap-4 { gap: 16px; }
      .gap-6 { gap: 24px; }
      .col-span-8 { grid-column: span 8 / span 8; }
      .col-span-4 { grid-column: span 4 / span 4; }
      .col-span-12 { grid-column: span 12 / span 12; }
    </style>
  `;
}
