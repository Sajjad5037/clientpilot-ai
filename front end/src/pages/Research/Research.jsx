
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BrainCircuit,
  Search,
  Target,
  Building2,
  CheckCircle2,
  Clock,
  Play,
  LoaderCircle,
  Lightbulb,
  AlertCircle,
} from "lucide-react";

import { campaignService } from "../../services/mock/campaignService";
import { researchService } from "../../services/mock/researchService";

const Research = () => {
  const [campaigns, setCampaigns] = useState([]);
  const navigate = useNavigate();
  const [selectedCampaign, setSelectedCampaign] = useState("");
  const [runs, setRuns] = useState([]);
  const [findings, setFindings] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadResearchData = async () => {
      const campaignData = await campaignService.getCampaigns();
      const runData = await researchService.getResearchRuns();
      const findingData = await researchService.getResearchFindings();

      setCampaigns(campaignData);
      setRuns(runData);
      setFindings(findingData);

      if (campaignData.length > 0) {
        setSelectedCampaign(String(campaignData[0].id));
      }
    };

    loadResearchData();
  }, []);

    useEffect(() => {
    const activeRuns = runs.filter((run) => run.status === "Running");

    if (activeRuns.length === 0) return;

    const interval = setInterval(async () => {
        for (const run of activeRuns) {
        await researchService.advanceResearch(run.id);
        }

        const updatedRuns = await researchService.getResearchRuns();
        setRuns(updatedRuns);
    }, 1500);

    return () => clearInterval(interval);
    }, [runs]);


  const handleStartResearch = async () => {
    if (!selectedCampaign || loading) return;

    setLoading(true);

    try {
      const newRun = await researchService.startResearch(selectedCampaign);

      const campaign = campaigns.find(
        (item) => item.id === Number(selectedCampaign)
      );

      newRun.campaignName = campaign?.name || "Selected Campaign";

      setRuns((previous) => [newRun, ...previous]);
    } finally {
      setLoading(false);
    }
  };

  const selectedCampaignName = campaigns.find(
    (campaign) => campaign.id === Number(selectedCampaign)
  )?.name;

  return (
    <div className="research-page">

      <div className="page-heading">
        <div>
          <h1>AI Research</h1>
          <p>
            Investigate companies, identify opportunities and evaluate
            potential clients.
          </p>
        </div>
      </div>

      {/* Research controls */}

      <div className="research-control-panel">
        <div className="research-control-heading">
          <div className="research-main-icon">
            <BrainCircuit size={23} />
          </div>

          <div>
            <h3>Start a Research Run</h3>
            <p>
              Select a campaign to begin researching its target companies.
            </p>
          </div>
        </div>

        <div className="research-controls">
          <div className="research-select-wrapper">
            <label>Select Campaign</label>

            <select
              value={selectedCampaign}
              onChange={(event) => setSelectedCampaign(event.target.value)}
            >
              {campaigns.map((campaign) => (
                <option key={campaign.id} value={campaign.id}>
                  {campaign.name}
                </option>
              ))}
            </select>
          </div>

          <button
            className="primary-button"
            onClick={handleStartResearch}
            disabled={!selectedCampaign || loading}
          >
            {loading ? (
              <LoaderCircle size={16} />
            ) : (
              <Play size={16} />
            )}

            {loading ? "Starting..." : "Start Research"}
          </button>
        </div>

        <div className="research-selection-info">
          <Building2 size={14} />
          Selected campaign: {selectedCampaignName || "Loading..."}
        </div>
      </div>

      {/* Research summary */}

      <div className="research-summary">
        <div>
          <Search size={19} />
          <span>Research Runs</span>
          <strong>{runs.length}</strong>
        </div>

        <div>
          <Building2 size={19} />
          <span>Companies Processed</span>
          <strong>
            {runs.reduce(
              (total, run) => total + run.companiesProcessed,
              0
            )}
          </strong>
        </div>

        <div>
          <Target size={19} />
          <span>Qualified Opportunities</span>
          <strong>
            {runs.reduce((total, run) => total + run.qualified, 0)}
          </strong>
        </div>
      </div>

      {/* Research runs */}

      <div className="dashboard-panel research-runs-panel">
        <div className="panel-heading">
          <div>
            <h3>Research Activity</h3>
            <p>Previous and current research runs</p>
          </div>
        </div>

        {runs.length === 0 ? (
          <p className="empty-message">No research runs yet.</p>
        ) : (
          runs.map((run) => (
            <div
            className="research-run clickable-research-run"
            key={run.id}
            onClick={() => navigate(`/research/${run.id}`)}
            >
              <div className="research-run-header">
                <div className="research-run-icon">
                  <BrainCircuit size={19} />
                </div>

                <div className="research-run-title">
                    <button
                        className="research-run-link"
                        onClick={() => navigate(`/research/${run.id}`)}
                    >
                        {run.name}
                    </button>

                    <span>{run.campaignName}</span>
                    </div>

                <span className={
                    run.status === "Completed"
                        ? "research-completed"
                        : "research-running"
                    }>
                    {run.status === "Completed" ? (
                        <CheckCircle2 size={13} />
                    ) : (
                        <LoaderCircle size={13} />
                    )}
                    {run.status}
                </span>
              </div>

              <div className="research-progress-info">
                <span>
                  Companies processed: {run.companiesProcessed}/
                  {run.companiesTotal}
                </span>
                {run.status === "Running" && (
                <div className="research-current-stage">
                    <LoaderCircle size={13} />
                    Currently: {run.currentStage}
                </div>
                )}

                <strong>{run.progress}%</strong>
              </div>

              <div className="score-progress-track">
                <div
                  className="score-progress-fill"
                  style={{ width: `${run.progress}%` }}
                />
              </div>

              <div className="research-run-footer">
                <span>
                  <Target size={13} />
                  {run.qualified} qualified opportunities
                </span>

                <span>
                  <Clock size={13} />
                  {run.startedAt}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Agent activity */}

      <div className="dashboard-panel">
        <div className="panel-heading">
          <div>
            <h3>Research Agent Workflow</h3>
            <p>Specialised agents involved in prospect research</p>
          </div>
        </div>

        <div className="research-agent-grid">
          {[
            {
              name: "Company Discovery",
              description: "Finds businesses matching campaign criteria.",
              icon: Search,
            },
            {
              name: "Research Agent",
              description: "Collects company information and evidence.",
              icon: BrainCircuit,
            },
            {
              name: "Opportunity Analysis",
              description: "Identifies possible business opportunities.",
              icon: Lightbulb,
            },
            {
              name: "Qualification Agent",
              description: "Evaluates whether a company is a suitable prospect.",
              icon: Target,
            },
          ].map((agent) => {
            const Icon = agent.icon;

            return (
              <div className="research-agent-card" key={agent.name}>
                <div className="research-agent-icon">
                  <Icon size={19} />
                </div>

                <strong>{agent.name}</strong>
                <p>{agent.description}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Research findings */}

      <div className="dashboard-panel">
        <div className="panel-heading">
          <div>
            <h3>Research Findings</h3>
            <p>Illustrative findings from the mock research dataset</p>
          </div>
        </div>

        <div className="research-findings-list">
          {findings.map((finding) => (
            <div className="research-finding" key={finding.id}>
              <div>
                <strong>{finding.company}</strong>
                <span>{finding.location}</span>
                <p>{finding.finding}</p>
              </div>

              <div className="research-finding-meta">
                <span>{finding.category}</span>
                <small>{finding.confidence}</small>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="research-disclaimer">
        <AlertCircle size={16} />
        <span>
          All research runs, findings and qualification figures on this
          screen are simulated demonstration data. No live company
          research has been performed.
        </span>
      </div>

    </div>
  );
};

export default Research;
