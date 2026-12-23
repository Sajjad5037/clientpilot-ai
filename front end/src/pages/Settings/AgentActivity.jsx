
import { useEffect, useState } from "react";

import {
  Activity,
  Bot,
  CheckCircle2,
  XCircle,
  Clock,
  Coins,
  Wrench,
  RefreshCw,
} from "lucide-react";
import { Link } from "react-router-dom";
import { agentActivityService } from "../../services/mock/agentActivityService";

const AgentActivity = () => {
  const [agents, setAgents] = useState([]);
  const [runs, setRuns] = useState([]);
  const [toolCalls, setToolCalls] = useState([]);
  const [stats, setStats] = useState({
    totalAgents: 0,
    totalRuns: 0,
    completedRuns: 0,
    failedRuns: 0,
    totalToolCalls: 0,
  });

  useEffect(() => {
    const loadActivity = async () => {
      const [
        agentsData,
        runsData,
        toolsData,
        statsData,
      ] = await Promise.all([
        agentActivityService.getAgents(),
        agentActivityService.getAgentRuns(),
        agentActivityService.getToolCalls(),
        agentActivityService.getOverviewStats(),
      ]);

      setAgents(agentsData);
      setRuns(runsData);
      setToolCalls(toolsData);
      setStats(statsData);
    };

    loadActivity();
  }, []);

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
          Demonstration data: agent executions and API metrics are simulated.
          No real API calls are being monitored.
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
                  {agent.status}
                </span>
              </div>

              <span className="agent-type">{agent.type}</span>

              <h3>{agent.name}</h3>

              <p>{agent.description}</p>

              <div className="agent-card-metrics">
                <div>
                  <strong>{agent.tasksCompleted}</strong>
                  <span>Tasks completed</span>
                </div>

                <div>
                  <strong>{agent.successRate}%</strong>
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
                <th>TIME</th>
              </tr>
            </thead>

            <tbody>
              {runs.map((run) => (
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
                      run.status === "Completed" ? "success" : "failed"
                    }`}>
                      {run.status === "Completed"
                        ? <CheckCircle2 size={12} />
                        : <XCircle size={12} />}
                      {run.status}
                    </span>
                  </td>

                  <td>{run.duration}</td>
                  <td>{run.cost}</td>
                  <td>{run.time}</td>
                </tr>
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
                tool.status === "Success" ? "success" : "failed"
              }`}>
                {tool.status === "Success"
                  ? <CheckCircle2 size={12} />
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
            In the live application, these records will come from
            backend execution logs, LangGraph runs and external tool
            responses.
          </p>
        </div>
      </div>

    </div>
  );
};

export default AgentActivity;
