import { html, nothing } from "lit";
import { icons } from "../icons";
import type { WizardStatus } from "../types";

export type OnboardingProps = {
  status: WizardStatus | null;
  onStart: (mode?: string) => void;
  onNext: (answer?: any) => void;
  onCancel: () => void;
};

export function renderOnboarding(props: OnboardingProps) {
  if (!props.status) {
    return html`
      <div class="onboarding-welcome card">
        <div class="welcome-header">
          <div class="welcome-logo">
            <img src="https://mintcdn.com/clawdhub/4rYvG-uuZrMK_URE/assets/pixel-lobster.svg?fit=max&auto=format&n=4rYvG-uuZrMK_URE&q=85&s=da2032e9eac3b5d9bfe7eb96ca6a8a26" alt="Clawdbot" />
          </div>
          <h1 class="welcome-title">Welcome to Clawdbot</h1>
          <p class="welcome-subtitle">Let's set up your personal digital workforce.</p>
        </div>

        <div class="welcome-features grid grid-cols-3 gap-6">
          <div class="feature-item">
            <div class="feature-icon">${icons.userPlus}</div>
            <h3>Hire Agents</h3>
            <p>Choose from a variety of specialized digital employees.</p>
          </div>
          <div class="feature-item">
            <div class="feature-icon">${icons.zap}</div>
            <h3>Scale Fast</h3>
            <p>Automate your business tasks with AI-driven precision.</p>
          </div>
          <div class="feature-item">
            <div class="feature-icon">${icons.shield}</div>
            <h3>Secure Control</h3>
            <p>You own your data and control every agent action.</p>
          </div>
        </div>

        <div class="welcome-actions">
          <button class="btn btn--primary btn--large" @click=${() => props.onStart("local")}>
            Get Started
          </button>
        </div>
      </div>
      ${onboardingStyles}
    `;
  }

  if (props.status.status === "error") {
    return html`
      <div class="onboarding-container card danger">
        <div class="card-title">Setup Error</div>
        <div class="card-sub">Something went wrong during onboarding.</div>
        <div class="callout danger" style="margin-top: 16px;">
          ${props.status.error}
        </div>
        <div class="row" style="margin-top: 24px;">
          <button class="btn" @click=${props.onCancel}>Cancel</button>
          <button class="btn btn--primary" @click=${() => props.onStart()}>Try Again</button>
        </div>
      </div>
      ${onboardingStyles}
    `;
  }

  if (props.status.done) {
    return html`
      <div class="onboarding-container card success">
        <div class="success-icon">${icons.checkCircle}</div>
        <div class="card-title">Setup Complete!</div>
        <div class="card-sub">Your digital workforce is ready to work.</div>
        <div class="welcome-actions" style="margin-top: 32px;">
          <button class="btn btn--primary btn--large" @click=${props.onCancel}>
            Go to Dashboard
          </button>
        </div>
      </div>
      ${onboardingStyles}
    `;
  }

  const prompt = props.status.prompt;
  if (!prompt) return nothing;

  return html`
    <div class="onboarding-container card">
      <div class="wizard-step">
        <div class="wizard-header">
           <div class="wizard-progress">
             <div class="progress-track">
               <div class="progress-bar" style="width: ${props.status.stepId === 'welcome' ? '20%' : props.status.stepId === 'llm' ? '50%' : '80%'}"></div>
             </div>
           </div>
           <h2 class="wizard-title">${prompt.message}</h2>
        </div>

        <div class="wizard-body" style="margin-top: 24px;">
          ${renderPrompt(prompt, (value) => props.onNext({ stepId: props.status?.stepId, value }))}
        </div>

        <div class="wizard-footer flex justify-between" style="margin-top: 32px;">
           <button class="btn btn--ghost" @click=${props.onCancel}>Cancel Setup</button>
        </div>
      </div>
    </div>
    ${onboardingStyles}
  `;
}

function renderPrompt(prompt: any, onSubmit: (value: any) => void) {
  if (prompt.type === "select") {
    return html`
      <div class="options-grid">
        ${(prompt.options || []).map((opt: any) => html`
          <button class="option-card" @click=${() => onSubmit(opt.value)}>
            <div class="option-label">${opt.label}</div>
          </button>
        `)}
      </div>
    `;
  }

  if (prompt.type === "input" || prompt.type === "password") {
    return html`
      <form @submit=${(e: Event) => {
        e.preventDefault();
        const input = (e.target as HTMLFormElement).querySelector('input');
        if (input) onSubmit(input.value);
      }}>
        <div class="field">
          <input 
            type="${prompt.type === 'password' ? 'password' : 'text'}" 
            placeholder="${prompt.placeholder || 'Type here...'}"
            .value="${prompt.initialValue || ''}"
            required
            autofocus
          />
        </div>
        <div style="margin-top: 24px;">
          <button type="submit" class="btn btn--primary btn--large full-width">Continue</button>
        </div>
      </form>
    `;
  }

  return html`
    <div class="muted">Unsupported prompt type: ${prompt.type}</div>
    <button class="btn btn--primary" @click=${() => onSubmit(true)}>Continue</button>
  `;
}

const onboardingStyles = html`
  <style>
    .onboarding-welcome {
      max-width: 800px;
      margin: 40px auto;
      padding: 48px;
      text-align: center;
    }
    .welcome-logo img {
      width: 80px;
      height: 80px;
      margin-bottom: 24px;
    }
    .welcome-title {
      font-size: 2.5rem;
      font-weight: 800;
      margin-bottom: 12px;
      background: linear-gradient(135deg, var(--accent) 0%, #ff8a65 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .welcome-subtitle {
      font-size: 1.2rem;
      color: var(--fg-muted);
      margin-bottom: 48px;
    }
    .feature-item {
      padding: 24px;
      background: var(--bg-card-alt, rgba(255, 255, 255, 0.03));
      border-radius: 12px;
      border: 1px solid var(--border-subtle);
    }
    .feature-icon {
      font-size: 2rem;
      color: var(--accent);
      margin-bottom: 16px;
    }
    .feature-item h3 {
      font-weight: 700;
      margin-bottom: 8px;
    }
    .welcome-actions {
      margin-top: 48px;
    }
    .btn--large {
      padding: 16px 40px;
      font-size: 1.1rem;
      font-weight: 700;
      border-radius: 12px;
    }
    .onboarding-container {
      max-width: 600px;
      margin: 60px auto;
      padding: 40px;
    }
    .wizard-progress {
      margin-bottom: 32px;
    }
    .progress-track {
      height: 6px;
      background: var(--bg-card-alt, rgba(255, 255, 255, 0.1));
      border-radius: 3px;
      overflow: hidden;
    }
    .progress-bar {
      height: 100%;
      background: var(--accent);
      transition: width 0.3s ease;
    }
    .wizard-title {
      font-size: 1.8rem;
      font-weight: 700;
    }
    .options-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 12px;
    }
    .option-card {
      padding: 16px 24px;
      text-align: left;
      background: var(--bg-card-alt, rgba(255, 255, 255, 0.03));
      border: 2px solid var(--border-subtle);
      border-radius: 12px;
      cursor: pointer;
      transition: all 0.2s ease;
      font-size: 1.1rem;
      font-weight: 600;
      color: var(--fg);
    }
    .option-card:hover {
      border-color: var(--accent);
      background: var(--accent-subtle);
    }
    .success-icon {
      font-size: 4rem;
      color: #4caf50;
      margin-bottom: 24px;
      text-align: center;
    }
    .onboarding-container.success {
      text-align: center;
    }
    .onboarding-container.danger {
      border-top: 4px solid var(--danger);
    }
    .full-width { width: 100%; }
    .flex { display: flex; }
    .justify-between { justify-content: space-between; }
    .grid { display: grid; }
    .grid-cols-3 { grid-template-columns: repeat(3, 1fr); }
    .gap-6 { gap: 24px; }
  </style>
`;
