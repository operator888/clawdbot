import type { AppViewState } from "../app-view-state";

export async function loadMarketplace(state: AppViewState) {
  if (state.marketplaceLoading) return;
  state.marketplaceLoading = true;
  state.marketplaceError = null;

  try {
    const result = await state.client?.call("agents.marketplace.list", {});
    if (result?.ok) {
      state.marketplaceAgents = result.data.agents;
    } else {
      state.marketplaceError = result?.error?.message || "Failed to load marketplace";
    }
  } catch (err) {
    state.marketplaceError = err instanceof Error ? err.message : String(err);
  } finally {
    state.marketplaceLoading = false;
  }
}

export async function hireAgent(state: AppViewState, agentId: string) {
  if (state.hiringInProgress) return;
  state.hiringInProgress = agentId;

  try {
    const result = await state.client?.call("agents.hire", { agentId });
    if (result?.ok) {
      // Refresh agents list after hiring
      const agentsResult = await state.client?.call("agents.list", {});
      if (agentsResult?.ok) {
        state.agentsList = agentsResult.data;
      }
      
      // Optionally switch to dashboard or show success
      state.setTab("dashboard");
    } else {
      state.lastError = result?.error?.message || "Failed to hire agent";
    }
  } catch (err) {
    state.lastError = err instanceof Error ? err.message : String(err);
  } finally {
    state.hiringInProgress = null;
  }
}
