import { html, nothing } from "lit";
import { icons } from "../icons";
import type { MarketplaceAgent } from "../types";

export type MarketplaceProps = {
  availableAgents: MarketplaceAgent[];
  onHire: (agentId: string) => void;
  hiringInProgress?: string | null;
  searchQuery: string;
  selectedCategory: string;
  onSearch: (query: string) => void;
  onCategoryChange: (category: string) => void;
  showUpgradeModal?: string | null;
  showDetailsModal?: string | null;
  onCloseUpgradeModal: () => void;
  onViewDetails: (agentId: string | null) => void;
};

export function renderMarketplace(props: MarketplaceProps) {
  const categories = ["All", ...new Set(props.availableAgents.map((a) => a.category))];

  const filteredAgents = props.availableAgents.filter((agent) => {
    const matchesSearch =
      agent.name.toLowerCase().includes(props.searchQuery.toLowerCase()) ||
      agent.description.toLowerCase().includes(props.searchQuery.toLowerCase()) ||
      agent.skills?.some((s) => s.toLowerCase().includes(props.searchQuery.toLowerCase()));

    const matchesCategory =
      props.selectedCategory === "All" || agent.category === props.selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const agentToUpgrade = props.showUpgradeModal 
    ? props.availableAgents.find(a => a.id === props.showUpgradeModal) 
    : null;

  const agentDetails = props.showDetailsModal
    ? props.availableAgents.find(a => a.id === props.showDetailsModal)
    : null;

  return html`
    <div class="marketplace-view">
      ${agentDetails
        ? html`
            <div class="modal-overlay" @click=${() => props.onViewDetails(null)}>
              <div class="modal-card details-modal" @click=${(e: Event) => e.stopPropagation()}>
                <div class="modal-close" @click=${() => props.onViewDetails(null)}>${icons.x}</div>
                <div class="details-header">
                  <div class="details-emoji">${agentDetails.emoji}</div>
                  <div class="details-title-row">
                    <h2 class="modal-title">${agentDetails.name}</h2>
                    <div class="pill category-pill">${agentDetails.category}</div>
                  </div>
                </div>
                
                <div class="details-body">
                  <p class="agent-description-long">
                    ${agentDetails.longDescription || agentDetails.description}
                  </p>
                  
                  <h3 class="section-title">Core Skills</h3>
                  <div class="skills-grid">
                    ${agentDetails.skills?.map(skill => html`
                      <div class="skill-item">
                        ${icons.check} <span>${skill}</span>
                      </div>
                    `)}
                  </div>

                  ${agentDetails.rating ? html`
                    <div class="details-stats">
                      <div class="stat">
                        <div class="stat-label">Rating</div>
                        <div class="stat-value">★ ${agentDetails.rating}</div>
                      </div>
                      <div class="stat">
                        <div class="stat-label">Reviews</div>
                        <div class="stat-value">${agentDetails.reviewsCount}</div>
                      </div>
                      <div class="stat">
                        <div class="stat-label">Provider</div>
                        <div class="stat-value">${agentDetails.author}</div>
                      </div>
                    </div>
                  ` : nothing}
                </div>

                <div class="modal-footer">
                  <div class="details-price">${agentDetails.price || "Free"}</div>
                  <button class="btn btn--primary" @click=${() => {
                    props.onViewDetails(null);
                    props.onHire(agentDetails.id);
                  }}>
                    Hire Now
                  </button>
                </div>
              </div>
            </div>
          `
        : nothing}

      ${agentToUpgrade 
        ? html`
            <div class="modal-overlay" @click=${props.onCloseUpgradeModal}>
              <div class="modal-card upgrade-modal" @click=${(e: Event) => e.stopPropagation()}>
                <div class="modal-close" @click=${props.onCloseUpgradeModal}>${icons.x}</div>
                <div class="upgrade-emoji">${agentToUpgrade.emoji}</div>
                <h2 class="modal-title">Upgrade Required</h2>
                <p class="muted">
                  The <strong>${agentToUpgrade.name}</strong> digital employee is part of our 
                  <strong>Enterprise Plan</strong>.
                </p>
                <div class="upgrade-features">
                  <div class="feature-item">
                    ${icons.check} <span>Full access to ${agentToUpgrade.name}</span>
                  </div>
                  <div class="feature-item">
                    ${icons.check} <span>Unlimited business actions</span>
                  </div>
                  <div class="feature-item">
                    ${icons.check} <span>Priority support & custom skills</span>
                  </div>
                </div>
                <div class="modal-footer">
                  <button class="btn btn--secondary" @click=${props.onCloseUpgradeModal}>Maybe Later</button>
                  <button class="btn btn--primary" @click=${() => window.open('https://clawd.bot/pricing', '_blank')}>
                    View Pricing
                  </button>
                </div>
              </div>
            </div>
          ` 
        : nothing}

      <div class="marketplace-header">
        <div class="search-box">
          ${icons.search}
          <input
            type="text"
            placeholder="Search for digital employees (e.g. Sales, Support...)"
            .value=${props.searchQuery}
            @input=${(e: InputEvent) => props.onSearch((e.target as HTMLInputElement).value)}
          />
        </div>

        <div class="category-filters">
          ${categories.map(
            (cat) => html`
              <button
                class="category-btn ${props.selectedCategory === cat ? "active" : ""}"
                @click=${() => props.onCategoryChange(cat)}
              >
                ${cat}
              </button>
            `,
          )}
        </div>
      </div>

      <div class="grid grid-cols-3 gap-6" style="margin-top: 24px;">
        ${filteredAgents.length > 0
          ? filteredAgents.map(
              (agent) => html`
                <div class="card agent-card">
                  <div class="agent-emoji">${agent.emoji}</div>
                  <div class="card-title">${agent.name}</div>
                  <div class="flex items-center gap-2" style="margin-bottom: 8px;">
                    <div class="pill category-pill">${agent.category}</div>
                    ${agent.featured ? html`<div class="pill featured-pill">Featured</div>` : nothing}
                  </div>

                  ${agent.rating
                    ? html`
                        <div class="flex items-center gap-1 rating-row">
                          <span class="star-icon">★</span>
                          <span class="rating-value">${agent.rating}</span>
                          <span class="muted reviews-count">(${agent.reviewsCount})</span>
                          <span class="muted author-name">by ${agent.author}</span>
                        </div>
                      `
                    : nothing}

                  <p class="muted agent-description">${agent.description}</p>
                  
                  <button 
                    class="btn btn--link" 
                    style="padding: 0; margin-top: 8px; font-size: 0.85rem; height: auto;"
                    @click=${() => props.onViewDetails(agent.id)}
                  >
                    View Details →
                  </button>

                  ${agent.skills && agent.skills.length > 0
                    ? html`
                        <div class="skills-list">
                          ${agent.skills
                            .slice(0, 3)
                            .map((skill) => html`<span class="skill-tag">${skill}</span>`)}
                          ${agent.skills.length > 3
                            ? html`<span class="skill-tag">+${agent.skills.length - 3}</span>`
                            : nothing}
                        </div>
                      `
                    : nothing}

                  <div class="flex justify-between items-center" style="margin-top: auto; padding-top: 16px;">
                    <div class="agent-price">${agent.price || "Free"}</div>
                    <button
                      class="btn ${agent.entitled === false ? "btn--secondary" : "btn--primary"}"
                      @click=${() => props.onHire(agent.id)}
                      ?disabled=${props.hiringInProgress === agent.id}
                    >
                      ${props.hiringInProgress === agent.id
                        ? "Hiring..."
                        : agent.entitled === false
                          ? "Upgrade Required"
                          : "Hire Now"}
                    </button>
                  </div>
                </div>
              `,
            )
          : html`
              <div class="empty-state">
                <div class="empty-icon">${icons.search}</div>
                <div class="empty-title">No agents found</div>
                <div class="muted">Try adjusting your search or filters</div>
              </div>
            `}
      </div>
    </div>

    <style>
      .marketplace-header {
        background: var(--bg-card);
        padding: 24px;
        border-radius: 12px;
        border: 1px solid var(--border-subtle);
      }
      .search-box {
        display: flex;
        align-items: center;
        gap: 12px;
        background: var(--bg-input);
        padding: 12px 16px;
        border-radius: 8px;
        border: 1px solid var(--border-subtle);
      }
      .search-box input {
        background: transparent;
        border: none;
        color: var(--fg);
        width: 100%;
        outline: none;
        font-size: 1rem;
      }
      .category-filters {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 16px;
      }
      .category-btn {
        background: var(--bg-body);
        border: 1px solid var(--border-subtle);
        color: var(--fg-muted);
        padding: 6px 16px;
        border-radius: 20px;
        font-size: 0.85rem;
        cursor: pointer;
        transition: all 0.2s;
      }
      .category-btn:hover {
        border-color: var(--accent);
        color: var(--fg);
      }
      .category-btn.active {
        background: var(--accent);
        border-color: var(--accent);
        color: white;
      }
      .empty-state {
        grid-column: span 3;
        padding: 64px;
        text-align: center;
        background: var(--bg-card);
        border-radius: 12px;
        border: 1px dashed var(--border-subtle);
      }
      .empty-icon {
        font-size: 3rem;
        margin-bottom: 16px;
        opacity: 0.3;
      }
      .empty-title {
        font-size: 1.2rem;
        font-weight: 600;
        margin-bottom: 8px;
      }
      .agent-card {
        display: flex;
        flex-direction: column;
        transition: transform 0.2s;
      }
      .agent-card:hover {
        transform: translateY(-4px);
      }
      .agent-emoji {
        font-size: 3rem;
        margin-bottom: 12px;
      }
      .category-pill {
        align-self: flex-start;
        font-size: 0.7rem;
        text-transform: uppercase;
        letter-spacing: 0.05em;
      }
      .featured-pill {
        align-self: flex-start;
        font-size: 0.7rem;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        background: var(--accent-subtle);
        color: var(--accent);
        border: 1px solid var(--accent);
      }
      .rating-row {
        font-size: 0.85rem;
        margin-bottom: 8px;
      }
      .star-icon {
        color: #ffb400;
        font-size: 1rem;
      }
      .rating-value {
        font-weight: 600;
      }
      .reviews-count {
        font-size: 0.8rem;
      }
      .author-name {
        margin-left: 4px;
        font-style: italic;
      }
      .skills-list {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-top: 12px;
      }
      .skill-tag {
        font-size: 0.75rem;
        background: var(--bg-body);
        padding: 2px 8px;
        border-radius: 4px;
        border: 1px solid var(--border-subtle);
        color: var(--fg-muted);
      }
      .agent-description {
        font-size: 0.9rem;
        line-height: 1.4;
        margin-top: 8px;
      }
      .agent-price {
        font-weight: 700;
        color: var(--accent);
        font-size: 1.1rem;
      }
      .modal-overlay {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.7);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1000;
        backdrop-filter: blur(4px);
      }
      .upgrade-modal {
        width: 100%;
        max-width: 400px;
        text-align: center;
        padding: 32px;
        position: relative;
      }
      .details-modal {
        width: 100%;
        max-width: 600px;
        padding: 32px;
        position: relative;
      }
      .details-header {
        display: flex;
        gap: 20px;
        align-items: center;
        margin-bottom: 24px;
        text-align: left;
      }
      .details-emoji {
        font-size: 4rem;
        background: var(--bg-body);
        width: 100px;
        height: 100px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 16px;
        border: 1px solid var(--border-subtle);
      }
      .details-title-row {
        flex: 1;
      }
      .details-body {
        text-align: left;
      }
      .agent-description-long {
        font-size: 1.1rem;
        line-height: 1.6;
        color: var(--fg);
        margin-bottom: 24px;
      }
      .section-title {
        font-size: 0.9rem;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: var(--fg-muted);
        margin-bottom: 12px;
        border-bottom: 1px solid var(--border-subtle);
        padding-bottom: 8px;
      }
      .skills-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
        margin-bottom: 24px;
      }
      .skill-item {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 0.9rem;
      }
      .skill-item svg {
        color: var(--accent);
        width: 16px;
        height: 16px;
      }
      .details-stats {
        display: flex;
        gap: 32px;
        background: var(--bg-body);
        padding: 16px;
        border-radius: 12px;
        border: 1px solid var(--border-subtle);
      }
      .details-stats .stat-label {
        font-size: 0.75rem;
        color: var(--fg-muted);
        text-transform: uppercase;
      }
      .details-stats .stat-value {
        font-weight: 600;
        font-size: 1rem;
      }
      .details-price {
        font-size: 1.5rem;
        font-weight: 700;
        color: var(--accent);
      }
      .modal-close {
        position: absolute;
        top: 16px;
        right: 16px;
        cursor: pointer;
        opacity: 0.5;
      }
      .modal-close:hover { opacity: 1; }
      .upgrade-emoji {
        font-size: 4rem;
        margin-bottom: 16px;
      }
      .upgrade-features {
        margin: 24px 0;
        text-align: left;
        background: var(--bg-body);
        padding: 16px;
        border-radius: 8px;
        border: 1px solid var(--border-subtle);
      }
      .feature-item {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 12px;
        font-size: 0.9rem;
      }
      .feature-item:last-child { margin-bottom: 0; }
      .feature-item svg {
        color: var(--accent);
        width: 18px;
        height: 18px;
      }
      .modal-footer {
        display: flex;
        gap: 12px;
        justify-content: center;
        margin-top: 24px;
      }
      .flex { display: flex; }
      .justify-between { justify-content: space-between; }
      .items-center { align-items: center; }
      .grid { display: grid; }
      .grid-cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
      .gap-6 { gap: 24px; }
    </style>
  `;
}
