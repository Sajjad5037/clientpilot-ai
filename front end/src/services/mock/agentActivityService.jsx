
import {
  mockAgents,
  mockAgentRuns,
  mockToolCalls,
} from "../../data/agentActivityData";

export const agentActivityService = {
  async getAgents() {
    return [...mockAgents];
  },

  async getAgentRuns() {
    return [...mockAgentRuns];
  },

  async getToolCalls() {
    return [...mockToolCalls];
  },

  async getOverviewStats() {
    const completed = mockAgentRuns.filter(
      (run) => run.status === "Completed"
    ).length;

    const failed = mockAgentRuns.filter(
      (run) => run.status === "Failed"
    ).length;

    return {
      totalAgents: mockAgents.length,
      totalRuns: mockAgentRuns.length,
      completedRuns: completed,
      failedRuns: failed,
      totalToolCalls: mockToolCalls.length,
    };
  },
};
