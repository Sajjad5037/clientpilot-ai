
import { useState } from "react";

import {
  BrainCircuit,
  Search,
  Target,
  Users,
  Mail,
  CheckCircle2,
  LoaderCircle,
  Clock,
  XCircle,
  ChevronDown,
  ChevronUp,
  FileText,
} from "lucide-react";

import { agentActivityService } from "../../services/api/agentActivityService";

const agentIcons = {
  "Research Agent": Search,
  "Qualification Agent": Target,
  "Contact Agent": Users,
  "Outreach Agent": Mail,
  "Company Discovery Agent": Search,
};

const AgentActivity = ({ activities = [] }) => {
  const [expandedId, setExpandedId] = useState(null);
  const [logs, setLogs] = useState({});
  const [loadingLogs, setLoadingLogs] = useState(null);
  const [logErrors, setLogErrors] = useState({});

  const hasRunningActivity = activities.some(
    (activity) => activity.status?.toLowerCase() === "running"
  );

  const getStatusDetails = (status) => {
    const normalized = status?.toLowerCase();

    if (normalized === "running") {
      return {
        label: "Running",
        className: "running",
        Icon: LoaderCircle,
      };
    }

    if (normalized === "failed") {
      return {
        label: "Failed",
        className: "failed",
        Icon: XCircle,
      };
    }

    return {
      label: "Completed",
      className: "completed",
      Icon: CheckCircle2,
    };
  };

  const handleViewLogs = async (activity) => {
    const executionId = activity.executionId;

    if (!executionId) return;

    if (expandedId === activity.id) {
      setExpandedId(null);
      return;
    }

    setExpandedId(activity.id);

    if (logs[executionId]) return;

    setLoadingLogs(executionId);
    setLogErrors((previous) => ({
      ...previous,
      [executionId]: "",
    }));

    try {
      const result =
        await agentActivityService.getExecutionLogs(executionId);

      setLogs((previous) => ({
        ...previous,
        [executionId]: result,
      }));
    } catch (error) {
      console.error("Failed to retrieve execution logs:", error);

      setLogErrors((previous) => ({
        ...previous,
        [executionId]: "Unable to load execution logs. Please try again.",
      }));
    } finally {
      setLoadingLogs(null);
    }
  };

  return (
    <div className="dashboard-panel">
      <div className="panel-heading">
        <div>
          <h3>AI Agent Activity</h3>
          <p>Monitor the work performed by your AI agents</p>
        </div>

        {hasRunningActivity && (
          <span className="live-indicator">
            <span className="live-dot" />
            Live activity
          </span>
        )}
      </div>

      {activities.length === 0 ? (
        <div className="activity-empty-state">
          No agent executions recorded for this campaign yet.
        </div>
      ) : (
        <div className="activity-list">
          {activities.map((activity) => {
            const Icon = agentIcons[activity.agent] || BrainCircuit;
            const status = getStatusDetails(activity.status);
            const StatusIcon = status.Icon;

            const isExpanded = expandedId === activity.id;
            const executionId = activity.executionId;
            const executionLogs = logs[executionId] || [];

            return (
              <div className="activity-record" key={activity.id}>
                <div className="activity-item">
                  <div className="activity-icon">
                    <Icon size={19} />
                  </div>

                  <div className="activity-details">
                    <strong>{activity.agent}</strong>
                    <span>{activity.task}</span>
                  </div>

                  <div className="activity-meta">
                    <span
                      className={`activity-status ${status.className}`}
                    >
                      <StatusIcon size={13} />
                      {status.label}
                    </span>

                    <span className="activity-time">
                      <Clock size={12} />
                      {activity.time}
                    </span>
                  </div>
                </div>

                <div style={{ padding: "0 16px 12px 58px" }}>
                  <button
                    type="button"
                    className="view-all-button"
                    onClick={() => handleViewLogs(activity)}
                    disabled={!executionId || loadingLogs === executionId}
                  >
                    <FileText size={14} />
                    {loadingLogs === executionId
                      ? "Loading logs..."
                      : isExpanded
                        ? "Hide Execution Logs"
                        : "View Execution Logs"}

                    {isExpanded
                      ? <ChevronUp size={14} />
                      : <ChevronDown size={14} />}
                  </button>
                </div>

                {isExpanded && (
                  <div className="dashboard-execution-logs">
                    {logErrors[executionId] ? (
                      <p>{logErrors[executionId]}</p>
                    ) : loadingLogs === executionId ? (
                      <p>Loading execution logs...</p>
                    ) : executionLogs.length === 0 ? (
                      <p>No logs recorded for this execution.</p>
                    ) : (
                      executionLogs.map((log) => (
                        <div
                          className="dashboard-execution-log"
                          key={log.id}
                        >
                          <div className="dashboard-execution-log-header">
                              <strong>{log.event}</strong>
                              <span>{log.level}</span>
                            </div>

                            <p>{log.message}</p>

                            {log.details && (
                              <pre>
                                {JSON.stringify(log.details, null, 2)}
                              </pre>
                            )}
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AgentActivity;
