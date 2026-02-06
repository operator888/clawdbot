import { html, nothing } from "lit";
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
  const activeAgents = agents.filter(a => a.enabled !== false);
  const workforceAvailability = agents.length > 0 
    ? Math.round((activeAgents.length / agents.length) * 100) 
    : 0;

  // Calculate top performing agent
  const actionCounts = props.activityLogs.reduce((acc, log) => {
    const agentId = log.data?.agentId as string | undefined;
    if (agentId) acc[agentId] = (acc[agentId] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const topAgentId = Object.entries(actionCounts).sort((a, b) => b[1] - a[1])[0]?.[0];
  const topAgent = agents.find(a => a.id === topAgentId);

  // Department breakdown
  const departments = agents.reduce((acc, a) => {
    const cat = a.metadata?.category || "General";
    acc[cat] = (acc[cat] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Calculate reliability scores
  const reliabilityScores = props.activityLogs.reduce((acc, log) => {
    const agentId = log.data?.agentId as string | undefined;
    if (!agentId) return acc;
    if (!acc[agentId]) acc[agentId] = { total: 0, success: 0 };
    acc[agentId].total++;
    if (log.data?.type === 'success') acc[agentId].success++;
    return acc;
  }, {} as Record<string, { total: number; success: number }>);

  return html`
    <div class="dashboard-view">
      <section class="grid grid-cols-4 gap-4">
        <div class="card stat-card">
          <div class="stat-label">Hired Employees</div>
          <div class="stat-value">${agents.length}</div>
          <div class="muted">Total digital workforce.</div>
        </div>
        <div class="card stat-card">
          <div class="stat-label">Workforce Capacity</div>
          <div class="stat-value">${workforceAvailability}%</div>
          <div class="muted">${activeAgents.length} agents currently online.</div>
        </div>
        <div class="card stat-card">
          <div class="stat-label">Top Performer</div>
          <div class="stat-value" style="font-size: 1.2rem; height: 2.2rem; display: flex; align-items: center;">
            ${topAgent 
              ? html`${topAgent.identity?.emoji} ${topAgent.identity?.name || topAgent.name}` 
              : html`<span class="muted">None yet</span>`}
          </div>
          <div class="muted">Agent with most business actions.</div>
        </div>
        <div class="card stat-card hired-agents-card">
           <button class="btn btn--primary full-width" @click=${props.onHireAgent}>
             ${icons.plus} Hire New Agent
           </button>
           <div class="muted" style="margin-top: 8px; text-align: center; font-size: 0.8rem;">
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
                <div class="card-title">Business Activity</div>
                <div class="card-sub">Real-time operations performed by your digital employees.</div>
              </div>
              <div class="pill">Live Workforce Stream</div>
            </div>
            
            <div class="activity-list" style="margin-top: 16px;">
              ${props.activityLogs.length === 0
                ? html`<div class="muted-empty">No operational activity recorded yet.</div>`
                : props.activityLogs.map(
                    (log) => {
                      const agentId = log.data?.agentId as string | undefined;
                      const agent = agents.find(a => a.id === agentId);
                      const type = log.data?.type as string | undefined;
                      const category = agent?.metadata?.category;
                      
                      return html`
                        <div class="activity-item">
                          <div class="activity-icon ${type || ""}">
                            ${type === 'success' ? icons.check : 
                              type === 'error' ? icons.x : 
                              type === 'warning' ? icons.alertCircle : 
                              icons.activity}
                          </div>
                          <div class="activity-content">
                            <div class="activity-message-row">
                              <span class="activity-message">${log.message}</span>
                              <div class="flex gap-1">
                                ${category ? html`<span class="pill category-pill-mini">${category}</span>` : nothing}
                                ${agent ? html`
                                  <span class="activity-agent-pill">
                                    ${agent.identity?.emoji} ${agent.identity?.name || agent.name}
                                  </span>
                                ` : nothing}
                              </div>
                            </div>
                            <div class="activity-meta">
                              <span class="activity-time">${formatAgo(log.ts)}</span>
                              <span class="activity-run-id">Run: ${log.runId.slice(0, 8)}</span>
                              ${log.data?.tool ? html`<span class="activity-tool">Tool: ${log.data.tool}</span>` : nothing}
                            </div>
                          </div>
                        </div>
                      `;
                    }
                  )}
            </div>
          </div>
        </div>

        <!-- Right: Workforce & Departments -->
        <div class="col-span-4 flex flex-direction-column gap-6">
          <div class="card">
            <div class="card-title">Workforce Departments</div>
            <div class="card-sub">Distribution by agent specialization.</div>
            <div class="department-list" style="margin-top: 12px;">
              ${Object.entries(departments).map(([name, count]) => html`
                <div class="department-item">
                  <span class="department-name">${name}</span>
                  <span class="department-count">${count} ${count === 1 ? 'Agent' : 'Agents'}</span>
                </div>
              `)}
              ${Object.keys(departments).length === 0 ? html`<div class="muted">No departments active.</div>` : nothing}
            </div>
          </div>

          <div class="card">
            <div class="card-title">Manage Workforce</div>
            <div class="card-sub">Currently hired digital employees.</div>
            
            <div class="agent-list" style="margin-top: 16px;">
              ${agents.length === 0
                ? html`<div class="muted-empty">No agents hired.</div>`
                : agents.map(
                    (agent) => {
                      const stats = reliabilityScores[agent.id];
                      const reliability = stats && stats.total > 0 
                        ? Math.round((stats.success / stats.total) * 100) 
                        : null;

                      return html`
                        <div class="agent-item-advanced">
                          <div class="agent-item-top">
                            <div class="agent-avatar">
                              ${agent.identity?.avatarUrl 
                                ? html`<img src="${agent.identity.avatarUrl}" alt="${agent.identity.name}" />`
                                : html`<div class="avatar-placeholder">${agent.identity?.emoji || agent.name?.slice(0, 1) || "?"}</div>`
                              }
                            </div>
                            <div class="agent-info">
                              <div class="agent-name">${agent.identity?.name || agent.name || agent.id}</div>
                              <div class="agent-meta-row">
                                <span class="pill category-pill-mini">${agent.metadata?.category || "Agent"}</span>
                                <div class="agent-status-mini">
                                  <span class="statusDot ${agent.enabled !== false ? "ok" : ""}"></span>
                                  <span class="muted">${agent.enabled !== false ? "Running" : "Stopped"}</span>
                                </div>
                              </div>
                            </div>
                            <div class="agent-actions">
                               ${agent.enabled !== false
                                ? html`
                                    <button class="btn btn--icon btn--ghost" title="Stop" @click=${() => props.onStopAgent(agent.id)}>
                                      ${icons.stop}
                                    </button>
                                  `
                                : html`
                                    <button class="btn btn--icon btn--ghost" title="Start" @click=${() => props.onStartAgent(agent.id)}>
                                      ${icons.play}
                                    </button>
                                  `}
                            </div>
                          </div>

                          ${agent.description ? html`
                            <div class="agent-description-mini">${agent.description}</div>
                          ` : nothing}

                          ${reliability !== null ? html`
                            <div class="reliability-row">
                              <span class="reliability-label">Reliability</span>
                              <div class="reliability-bar-bg">
                                <div class="reliability-bar-fg" style="width: ${reliability}%; background: ${reliability > 80 ? 'var(--ok)' : reliability > 50 ? 'var(--warn)' : 'var(--danger)'}"></div>
                              </div>
                              <span class="reliability-value">${reliability}%</span>
                            </div>
                          ` : nothing}

                          ${agent.metadata?.skills ? html`
                            <div class="agent-skills-mini">
                              ${agent.metadata.skills.slice(0, 3).map(skill => html`
                                <span class="skill-tag-mini">${skill}</span>
                              `)}
                            </div>
                          ` : nothing}

                          <div class="agent-item-footer">
                             <button class="btn btn--secondary btn--sm full-width" @click=${() => window.location.hash = `#config/${agent.id}`}>
                               ${icons.settings} Configure
                             </button>
                          </div>
                        </div>
                      `;
                    }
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
      .flex-direction-column { flex-direction: column; }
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
        width: 24px;
        height: 24px;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .activity-icon.success { color: var(--ok); }
      .activity-icon.error { color: var(--danger); }
      .activity-icon.warning { color: var(--warn); }
      
      .activity-message-row {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 12px;
      }
      .activity-agent-pill {
        font-size: 0.7rem;
        background: var(--bg-body);
        padding: 2px 8px;
        border-radius: 12px;
        border: 1px solid var(--border-subtle);
        white-space: nowrap;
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
      .activity-tool {
        font-weight: 600;
        color: var(--accent);
      }
      .agent-list {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .agent-item-advanced {
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 16px;
        border-radius: 12px;
        background: var(--bg-card-alt, rgba(255, 255, 255, 0.03));
        border: 1px solid var(--border-subtle);
      }
      .agent-item-top {
        display: flex;
        gap: 12px;
        align-items: center;
      }
      .agent-meta-row {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-top: 2px;
      }
      .category-pill-mini {
        font-size: 0.65rem;
        padding: 1px 6px;
        background: var(--accent-subtle);
        color: var(--accent);
      }
      .agent-status-mini {
        display: flex;
        align-items: center;
        gap: 4px;
        font-size: 0.75rem;
      }
      .department-item {
        display: flex;
        justify-content: space-between;
        padding: 8px 0;
        border-bottom: 1px solid var(--border-subtle);
      }
      .department-item:last-child { border-bottom: none; }
      .department-name { font-weight: 500; }
      .department-count { color: var(--fg-muted); font-size: 0.9rem; }
      .agent-description-mini {
        font-size: 0.85rem;
        color: var(--fg-muted);
        line-height: 1.4;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .reliability-row {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 0.75rem;
        margin-top: 4px;
      }
      .reliability-label { color: var(--fg-muted); }
      .reliability-bar-bg {
        flex-grow: 1;
        height: 4px;
        background: var(--bg-body);
        border-radius: 2px;
        overflow: hidden;
      }
      .reliability-bar-fg {
        height: 100%;
        border-radius: 2px;
      }
      .reliability-value { font-weight: 600; min-width: 30px; text-align: right; }
      .agent-skills-mini {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
      }
      .skill-tag-mini {
        font-size: 0.7rem;
        background: var(--bg-body);
        padding: 1px 6px;
        border-radius: 4px;
        border: 1px solid var(--border-subtle);
        color: var(--fg-muted);
      }
      .agent-item-footer {
        margin-top: 8px;
      }
      .btn--sm {
        padding: 4px 8px;
        font-size: 0.8rem;
      }
      .btn--ghost {
        background: transparent;
        border: none;
        opacity: 0.6;
      }
      .btn--ghost:hover {
        opacity: 1;
        background: var(--bg-body);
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
      .grid-cols-4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }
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
