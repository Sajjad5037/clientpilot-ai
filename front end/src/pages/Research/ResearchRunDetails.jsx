
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  ArrowLeft,
  BrainCircuit,
  Building2,
  CheckCircle2,
  Clock,
  Coins,
  Cpu,
  ExternalLink,
  Target,
  FileSearch,
  Activity,
} from "lucide-react";

import { researchService } from "../../services/mock/researchService";

const ResearchRunDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [run, setRun] = useState(null);

  useEffect(() => {
    const loadRun = async () => {
      const data = await researchService.getResearchRunById(id);
      setRun(data);
    };

    loadRun();
  }, [id]);

  if (!run) {
    return (
      <div className="dashboard-panel">
        <h2>Research run not found</h2>
        <button
          className="secondary-button"
          onClick={() => navigate("/research")}
        >
          Back to Research
        </button>
      </div>
    );
  }

  return (
    <div className="research-details-page">

      <button
        className="back-button"
        onClick={() => navigate("/research")}
      >
        <ArrowLeft size={16} />
        Back to Research
      </button>

      {/* Run heading */}

      <div className="research-details-header">
        <div className="research-details-title">
          <div className="research-main-icon">
            <BrainCircuit size={24} />
          </div>

          <div>
            <h1>{run.name}</h1>
            <p>{run.campaignName}</p>
          </div>
        </div>

        <span className="research-completed">
          <CheckCircle2 size={14} />
          {run.status}
        </span>
      </div>

      <div className="simulation-notice">
        <Activity size={16} />
        This is a simulated research run. Execution metrics and
        agent logs are demonstration data, not actual API usage.
      </div>

      {/* Metrics */}

      <div className="research-detail-metrics">

        <div>
          <Building2 size={19} />
          <span>Companies Processed</span>
          <strong>{run.companiesProcessed}</strong>
        </div>

        <div>
          <Target size={19} />
          <span>Qualified Opportunities</span>
          <strong>{run.qualified}</strong>
        </div>

        <div>
          <Clock size={19} />
          <span>Execution Duration</span>
          <strong>{run.duration}</strong>
        </div>

        <div>
          <Coins size={19} />
          <span>Estimated Cost</span>
          <strong>{run.estimatedCost}</strong>
        </div>

      </div>

      {/* Agent execution */}

      <div className="dashboard-panel">
        <div className="panel-heading">
          <div>
            <h3>Agent Execution</h3>
            <p>Specialised agents involved in this research run</p>
          </div>
        </div>

        <div className="execution-agent-list">
          {run.agents.map((agent, index) => (
            <div className="execution-agent" key={agent.name}>
              <div className="execution-agent-number">
                {index + 1}
              </div>

              <div className="execution-agent-content">
                <strong>{agent.name}</strong>
                <p>{agent.description}</p>
                <span>Duration: {agent.duration}</span>
              </div>

              <span className="research-completed">
                <CheckCircle2 size={13} />
                {agent.status}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Company results */}

      <div className="dashboard-panel">
        <div className="panel-heading">
          <div>
            <h3>Processed Companies</h3>
            <p>Company-level research and qualification results</p>
          </div>
        </div>

        <div className="table-wrapper">
          <table className="companies-table">
            <thead>
              <tr>
                <th>COMPANY</th>
                <th>LOCATION</th>
                <th>RESEARCH FINDING</th>
                <th>AI SCORE</th>
                <th>STATUS</th>
              </tr>
            </thead>

            <tbody>
              {run.companies.map((company) => (
                <tr key={company.id}>
                  <td>
                    <strong>{company.name}</strong>
                  </td>

                  <td>{company.location}</td>

                  <td>{company.finding}</td>

                  <td>
                    <strong>{company.score}/100</strong>
                  </td>

                  <td>
                    <span
                      className={`status-badge ${
                        company.status === "Qualified"
                          ? "status-qualified"
                          : "status-researching"
                      }`}
                    >
                      {company.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Execution logs */}

      <div className="dashboard-panel">
        <div className="panel-heading">
          <div>
            <h3>Execution Logs</h3>
            <p>Chronological record of agent activities</p>
          </div>

          <FileSearch size={20} color="#1eaa78" />
        </div>

        <div className="execution-log-list">
          {run.executionLog.map((log, index) => (
            <div className="execution-log" key={index}>
              <div className="execution-log-time">
                {log.time}
              </div>

              <div className="execution-log-marker">
                <CheckCircle2 size={16} />
              </div>

              <div className="execution-log-content">
                <strong>{log.agent}</strong>
                <p>{log.message}</p>
              </div>

              <span className="research-completed">
                {log.status}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Technical metrics */}

      <div className="dashboard-panel research-technical-panel">
        <div className="panel-heading">
          <div>
            <h3>Execution Metrics</h3>
            <p>Technical usage information</p>
          </div>

          <Cpu size={20} color="#1eaa78" />
        </div>

        <div className="technical-metrics">
          <div>
            <span>Total tokens</span>
            <strong>{run.totalTokens.toLocaleString()}</strong>
          </div>

          <div>
            <span>Estimated API cost</span>
            <strong>{run.estimatedCost}</strong>
          </div>

          <div>
            <span>Run ID</span>
            <strong>{run.id}</strong>
          </div>
        </div>
      </div>

    </div>
  );
};

export default ResearchRunDetails;
