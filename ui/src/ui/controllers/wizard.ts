import type { GatewayBrowserClient } from "../gateway";
import type { WizardStatus } from "../types";

export type WizardState = {
  client: GatewayBrowserClient | null;
  connected: boolean;
  wizardStatus: WizardStatus | null;
};

export async function startWizard(state: WizardState, mode = "local") {
  if (!state.client || !state.connected) return;
  try {
    const res = (await state.client.request("wizard.start", { mode })) as any;
    if (res) {
      state.wizardStatus = {
        sessionId: res.sessionId,
        stepId: res.stepId,
        done: res.done,
        prompt: res.prompt,
        status: "running",
      };
    }
  } catch (err) {
    state.wizardStatus = {
      sessionId: "",
      done: true,
      status: "error",
      error: String(err),
    };
  }
}

export async function nextWizard(state: WizardState, answer?: any) {
  if (!state.client || !state.connected || !state.wizardStatus) return;
  try {
    const res = (await state.client.request("wizard.next", {
      sessionId: state.wizardStatus.sessionId,
      answer,
    })) as any;
    if (res) {
      state.wizardStatus = {
        ...state.wizardStatus,
        stepId: res.stepId,
        done: res.done,
        prompt: res.prompt,
        status: res.done ? "completed" : "running",
      };
    }
  } catch (err) {
    state.wizardStatus = {
      ...state.wizardStatus,
      status: "error",
      error: String(err),
    };
  }
}

export async function cancelWizard(state: WizardState) {
  if (!state.client || !state.connected || !state.wizardStatus) return;
  try {
    await state.client.request("wizard.cancel", {
      sessionId: state.wizardStatus.sessionId,
    });
    state.wizardStatus = null;
  } catch (err) {
    console.error("Failed to cancel wizard:", err);
    state.wizardStatus = null;
  }
}
