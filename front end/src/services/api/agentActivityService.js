
import apiClient from "./apiClient";

// Convert backend execution records into the format
// currently expected by the Agent Activity page.
const mapAgentRun = (run) => ({
  id: `RUN-${String(run.id).padStart(4, "0")}`,
  executionId: run.id,
  campaignId: run.campaign_id,
  agent: run.agent,
  task: run.task,
  status: run.status,
  duration: run.duration_seconds != null
    ? `${run.duration_seconds.toFixed(2)}s`
    : "—",
  cost: "—",
  date: run.started_at
    ? new Date(run.started_at).toLocaleDateString()
    : "—",
  resultSummary: run.result_summary,
  errorMessage: run.error_message,
  toolCalls: run.tool_calls || [],
});

// Convert backend statistics into frontend-friendly fields.
const mapOverview = (data) => ({
  totalRuns: data.total_runs,
  completedRuns: data.completed_runs,
  failedRuns: data.failed_runs,
  runningRuns: data.running_runs,
});

export const agentActivityService = {
  async getAgentRuns(campaignId = "all") {
    const response = await apiClient.get("/api/agent-activity/runs", {
      params: campaignId !== "all"
        ? { campaign_id: campaignId }
        : {},
    });

    return response.data.map(mapAgentRun);
  },

  async getOverviewStats(campaignId = "all") {
    const response = await apiClient.get(
      "/api/agent-activity/overview",
      {
        params: campaignId !== "all"
          ? { campaign_id: campaignId }
          : {},
      }
    );

    return mapOverview(response.data);
  },

    async getToolCalls(campaignId = "all") {
      const runs = await this.getAgentRuns(campaignId);

      return runs.flatMap((run) => {
        const calls = run.toolCalls;

        if (!calls) return [];

        // Handle legacy array-based tool calls.
        if (Array.isArray(calls)) {
          return calls.map((tool, index) => ({
            id: `${run.id}-${index}`,
            tool: tool.tool,
            agent: run.agent,
            purpose: tool.purpose,
            status: tool.status,
          }));
        }

        // Handle structured object-based tool calls.
        return Object.entries(calls).map(([key, value]) => ({
          id: `${run.id}-${key}`,
          tool: key,
          agent: run.agent,
          purpose: key.replace(/_/g, " "),
          status: "Success",
          details: value,
        }));
      });
    },

  // Retrieve detailed logs for a specific agent execution.
  async getExecutionLogs(executionId) {
    const response = await apiClient.get(
      `/api/agent-activity/runs/${executionId}/logs`
    );

    return response.data;
  },
};
