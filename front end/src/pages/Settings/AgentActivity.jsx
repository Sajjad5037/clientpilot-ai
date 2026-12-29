
import { useEffect, useState } from "react";
import { useCampaign } from "../../context/CampaignContext";
import {
  Activity,
  Bot,
  CheckCircle2,
  XCircle,
  Wrench,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  FileText,
  LoaderCircle,
} from "lucide-react";

import { Link } from "react-router-dom";


import { agentActivityService } from "../../services/api/agentActivityService";

const AgentActivity = () => {
  const [agents, setAgents] = useState([]);
  const [runs, setRuns] = useState([]);
  const [toolCalls, setToolCalls] = useState([]);

  const [expandedRunId, setExpandedRunId] = useState(null);
  const [executionLogs, setExecutionLogs] = useState({});
  const [logsLoading, setLogsLoading] = useState(false);
  const [logsError, setLogsError] = useState("");
  const { selectedCampaignId } = useCampaign();

  const [stats, setStats] = useState({
    totalAgents: 0,
    totalRuns: 0,
    completedRuns: 0,
    failedRuns: 0,
    totalToolCalls: 0,
  });


useEffect(() => {
  const loadActivity = async () => {
    try {
      const results = await Promise.allSettled([
        agentActivityService.getAgentRuns(selectedCampaignId),
        agentActivityService.getToolCalls(selectedCampaignId),
        agentActivityService.getOverviewStats(selectedCampaignId),
      ]);

      const runsData =
        results[0].status === "fulfilled" ? results[0].value : [];

      const toolsData =
        results[1].status === "fulfilled" ? results[1].value : [];

      const statsData =
        results[2].status === "fulfilled"
          ? results[2].value
          : {
              totalRuns: 0,
              completedRuns: 0,
              failedRuns: 0,
              runningRuns: 0,
            };

      results.forEach((result, index) => {
        if (result.status === "rejected") {
          console.error(
            `Agent Activity request ${index + 1} failed:`,
            result.reason
          );
        }
      });

      const agentDefinitions = [
        {
          id: 1,
          name: "Company Discovery Agent",
          type: "Discovery",
          description: "Finds businesses matching campaign criteria.",
        },
        {
          id: 2,
          name: "Research Agent",
          type: "Research",
          description: "Investigates company websites and gathers evidence.",
        },
        {
          id: 3,
          name: "Gem Kids Opportunity Agent",
          type: "Opportunity Analysis",
          description:
            "Identifies potential business opportunities by matching company research with selected portfolio capabilities.",
        },
        {
          id: 4,
          name: "Qualification Agent",
          type: "Qualification",
          description: "Evaluates prospects and calculates opportunity scores.",
        },
        {
          id: 5,
          name: "Contact Discovery Agent",
          type: "Contact Discovery",
          description: "Identifies relevant decision-makers and contact details.",
        },
        {
          id: 6,
          name: "Outreach Agent",
          type: "Outreach",
          description: "Creates personalised outreach drafts for human review.",
        },
      ];

      const updatedAgents = agentDefinitions.map((agent) => {
        const agentRuns = runsData.filter(
          (run) => run.agent === agent.name
        );

        const completedRuns = agentRuns.filter(
          (run) => run.status === "Completed"
        ).length;

        return {
          ...agent,
          tasksCompleted: agentRuns.length,
          successRate:
            agentRuns.length > 0
              ? Math.round(
                  (completedRuns / agentRuns.length) * 100
                )
              : null,
          isLive: agentRuns.length > 0,
        };
      });

      setAgents(updatedAgents);
      setRuns(runsData);
      setToolCalls(toolsData);

      setStats({
        ...statsData,
        totalAgents: agentDefinitions.length,
        totalToolCalls: toolsData.length,
      });
    } catch (error) {
      console.error("Failed to load agent activity:", error);
    }
  };

  loadActivity();
}, [selectedCampaignId]);


  // Fetch logs when a user expands an execution.
  const handleViewLogs = async (run) => {
    if (expandedRunId === run.id) {
      setExpandedRunId(null);
      setLogsError("");
      return;
    }

    setExpandedRunId(run.id);
    setLogsError("");

    // Use cached logs if already fetched.
    if (executionLogs[run.id]) {
      return;
    }

    setLogsLoading(true);

    try {
      const logs = await agentActivityService.getExecutionLogs(
        run.executionId
      );

      setExecutionLogs((previous) => ({
        ...previous,
        [run.id]: logs,
      }));
    } catch (error) {
      console.error("Failed to load execution logs:", error);
      setLogsError("Unable to load execution logs. Please try again.");
    } finally {
      setLogsLoading(false);
    }
  };

  return (
    <div className="agent-activity-page">

      <div className="page-heading">
        <div>
          <h1>Agent Activity</h1>
          <p>
            Monitor AI agents, executions, tool calls and system performance.
          </p>
        </div>
      </div>

      <div className="agent-demo-notice">
        <Activity size={17} />
        <span>
          Agent execution history, statistics and performance metrics
          are calculated from backend execution records.
        </span>
      </div>

      {/* Overview statistics */}

      <div className="contacts-stats-grid">

        <div className="stat-card">
          <div className="stat-card-icon">
            <Bot size={20} />
          </div>
          <span>AI Agents</span>
          <strong>{stats.totalAgents}</strong>
        </div>

        <div className="stat-card">
          <div className="stat-card-icon">
            <Activity size={20} />
          </div>
          <span>Total Executions</span>
          <strong>{stats.totalRuns}</strong>
        </div>

        <div className="stat-card">
          <div className="stat-card-icon">
            <CheckCircle2 size={20} />
          </div>
          <span>Successful Runs</span>
          <strong>{stats.completedRuns}</strong>
        </div>

        <div className="stat-card">
          <div className="stat-card-icon">
            <XCircle size={20} />
          </div>
          <span>Failed Runs</span>
          <strong>{stats.failedRuns}</strong>
        </div>

      </div>

      {/* Agent cards */}

      <section className="dashboard-panel agent-section">

        <div className="section-heading">
          <div>
            <h2>AI Agents</h2>
            <p>Specialised agents responsible for ClientPilot workflows.</p>
          </div>
        </div>

        <div className="agent-grid">

          {agents.map((agent) => (

            <div className="agent-card" key={agent.id}>

              <div className="agent-card-header">
                <div className="agent-icon">
                  <Bot size={21} />
                </div>

                <span className="agent-online">
                  <span className="status-dot" />
                  {agent.isLive ? "Executed" : "No executions"}
                </span>
              </div>

              <span className="agent-type">{agent.type}</span>

              <h3>{agent.name}</h3>

              <p>{agent.description}</p>

              <div className="agent-card-metrics">
                <div>
                  <strong>{agent.tasksCompleted}</strong>
                  <span>Executions</span>
                </div>

                <div>
                  <strong>
                    {agent.successRate == null
                      ? "—"
                      : `${agent.successRate}%`}
                  </strong>
                  <span>Success rate</span>
                </div>
              </div>

            </div>

          ))}

        </div>

      </section>

      {/* Execution history */}

      <section className="dashboard-panel agent-section">

        <div className="section-heading">
          <div>
            <h2>Execution History</h2>
            <p>Recent tasks performed by ClientPilot agents.</p>
          </div>

          <span className="agent-section-count">
            {runs.length} runs
          </span>
        </div>

        <div className="agent-table-wrapper">

          <table className="agent-table">
            <thead>
              <tr>
                <th>RUN ID</th>
                <th>AGENT</th>
                <th>TASK</th>
                <th>STATUS</th>
                <th>DURATION</th>
                <th>ESTIMATED COST</th>
                <th>DATE</th>
                <th>LOGS</th>
              </tr>
            </thead>

            <tbody>
              {runs.map((run) => (
                <>
                  <tr key={run.id}>
                    <td>
                      <Link
                        to={`/agent-activity/${run.id}`}
                        className="agent-run-id execution-link"
                      >
                        {run.id}
                      </Link>
                    </td>

                    <td>{run.agent}</td>
                    <td>{run.task}</td>

                    <td>
                      <span className={`agent-run-status ${
                        run.status === "Completed"
                          ? "success"
                          : run.status === "Running"
                            ? "running"
                            : "failed"
                      }`}>
                        {run.status === "Completed"
                          ? <CheckCircle2 size={12} />
                          : run.status === "Running"
                            ? <Activity size={12} />
                            : <XCircle size={12} />}
                        {run.status}
                      </span>
                    </td>

                    <td>{run.duration}</td>
                    <td>{run.cost}</td>
                    <td>{run.date}</td>

                    <td>
                      <button
                        type="button"
                        className="execution-logs-button"
                        onClick={() => handleViewLogs(run)}
                      >
                        <FileText size={14} />
                        {expandedRunId === run.id
                          ? "Hide Logs"
                          : "View Logs"}

                        {expandedRunId === run.id
                          ? <ChevronUp size={14} />
                          : <ChevronDown size={14} />}
                      </button>
                    </td>
                  </tr>

                  {expandedRunId === run.id && (
                    <tr key={`${run.id}-logs`}>
                      <td colSpan="8">
                        <div className="execution-logs-panel">

                          <h3>
                            <FileText size={17} />
                            Execution Logs — {run.id}
                          </h3>

                          {logsLoading && (
                            <div className="execution-logs-message">
                              <LoaderCircle size={17} />
                              Loading execution logs...
                            </div>
                          )}

                          {logsError && (
                            <div className="execution-logs-error">
                              {logsError}
                            </div>
                          )}

                          {!logsLoading &&
                            !logsError &&
                            executionLogs[run.id]?.length === 0 && (
                              <div className="execution-logs-empty">
                                No execution logs have been recorded yet.
                              </div>
                            )}

                          {!logsLoading &&
                            !logsError &&
                            executionLogs[run.id]?.length > 0 && (

                              <div className="execution-log-list">

                                {executionLogs[run.id].map((log) => (

                                  <div
                                    className="execution-log-item"
                                    key={log.id}
                                  >

                                    <div className="execution-log-header">
                                      <span className={`execution-log-level ${
                                        log.level === "ERROR"
                                          ? "error"
                                          : "info"
                                      }`}>
                                        {log.level}
                                      </span>

                                      <strong>{log.event}</strong>

                                      <span className="execution-log-date">
                                        {log.created_at
                                          ? new Date(
                                              log.created_at
                                            ).toLocaleString()
                                          : "—"}
                                      </span>
                                    </div>

                                    <p>{log.message}</p>

                                    {log.details && (
                                      <details className="execution-log-details">
                                        <summary>
                                          View event details
                                        </summary>

                                        <pre>
                                          {JSON.stringify(
                                            log.details,
                                            null,
                                            2
                                          )}
                                        </pre>
                                      </details>
                                    )}

                                  </div>

                                ))}

                              </div>

                            )}

                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>

        </div>

      </section>

      {/* Tool calls */}

      <section className="dashboard-panel agent-section">

        <div className="section-heading">
          <div>
            <h2>Tool Calls</h2>
            <p>External tools used by agents to complete their tasks.</p>
          </div>

          <Wrench size={19} />
        </div>

        <div className="agent-tool-list">

          {toolCalls.map((tool) => (

            <div className="agent-tool-row" key={tool.id}>

              <div className="agent-tool-icon">
                <Wrench size={17} />
              </div>

              <div className="agent-tool-details">
                <strong>{tool.tool}</strong>
                <span>{tool.agent}</span>
                <small>{tool.purpose}</small>
              </div>

              <span className={`agent-run-status ${
                tool.status === "Success"
                  ? "success"
                  : tool.status === "Recorded"
                    ? "running"
                    : "failed"
              }`}>
                {tool.status === "Success"
                  ? <CheckCircle2 size={12} />
                  : tool.status === "Recorded"
                    ? <Activity size={12} />
                    : <XCircle size={12} />}
                {tool.status}
              </span>

            </div>

          ))}

        </div>

      </section>

      <div className="agent-observability-note">
        <RefreshCw size={18} />

        <div>
          <strong>Execution observability</strong>
          <p>
            Execution records and detailed event logs are retrieved
            from the backend database.
          </p>
        </div>
      </div>

    </div>
  );
};

export default AgentActivity;
