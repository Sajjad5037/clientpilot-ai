
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Coins,
  Bot,
  Wrench,
  FileText,
  AlertCircle,
} from "lucide-react";

const mockExecution = {
  id: "RUN-1048",
  agent: "Research Agent",
  task: "Research Bright Future Academy",
  status: "Completed",
  duration: "12.4 seconds",
  cost: "$0.012",
  input: {
    company: "Bright Future Academy",
    website: "https://example.com",
    objective: "Identify potential software opportunities",
  },
  steps: [
    {
      id: 1,
      name: "Receive research request",
      description: "Research Agent received the company research task.",
      status: "Completed",
      duration: "0.4 seconds",
    },
    {
      id: 2,
      name: "Collect company information",
      description: "Gather company information from the supplied website.",
      status: "Completed",
      duration: "3.2 seconds",
    },
    {
      id: 3,
      name: "Analyse business information",
      description: "Analyse available information to identify potential needs.",
      status: "Completed",
      duration: "5.1 seconds",
    },
    {
      id: 4,
      name: "Generate research findings",
      description: "Prepare structured findings and opportunity hypotheses.",
      status: "Completed",
      duration: "3.7 seconds",
    },
  ],
  tools: [
    {
      name: "Website Research",
      purpose: "Collect publicly available company information",
      status: "Success",
    },
    {
      name: "OpenAI API",
      purpose: "Analyse company information",
      status: "Success",
    },
  ],
  output: {
    summary:
      "Bright Future Academy is an education provider. A potential opportunity may exist for an online examination and student assessment platform.",
    opportunities: [
      "Online examination platform",
      "Student assessment and progress tracking",
    ],
    confidence: "Demonstration hypothesis",
  },
};

const ExecutionDetails = () => {
  const { id } = useParams();

  const execution = {
    ...mockExecution,
    id: id || mockExecution.id,
  };

  return (
    <div className="execution-details-page">

      <Link to="/agent-activity" className="back-link">
        <ArrowLeft size={15} />
        Back to Agent Activity
      </Link>

      <div className="page-heading">
        <div>
          <h1>Execution Details</h1>
          <p>Inspect the steps and outputs of an AI agent execution.</p>
        </div>
      </div>

      <div className="agent-demo-notice">
        <AlertCircle size={17} />
        This is a simulated execution trace. No real agent execution occurred.
      </div>

      <div className="dashboard-panel execution-header">

        <div>
          <span className="agent-type">EXECUTION ID</span>
          <h2>{execution.id}</h2>
          <p>{execution.task}</p>
        </div>

        <span className="agent-run-status success">
          <CheckCircle2 size={13} />
          {execution.status}
        </span>

      </div>

      <div className="contacts-stats-grid">

        <div className="stat-card">
          <Bot size={20} />
          <span>Agent</span>
          <strong className="execution-stat-text">
            {execution.agent}
          </strong>
        </div>

        <div className="stat-card">
          <Clock size={20} />
          <span>Duration</span>
          <strong>{execution.duration}</strong>
        </div>

        <div className="stat-card">
          <Coins size={20} />
          <span>Estimated Cost</span>
          <strong>{execution.cost}</strong>
        </div>

      </div>

      <section className="dashboard-panel execution-section">
        <div className="section-heading">
          <div>
            <h2>Execution Input</h2>
            <p>Information provided to the agent.</p>
          </div>
          <FileText size={19} />
        </div>

        <div className="execution-json">
          <pre>{JSON.stringify(execution.input, null, 2)}</pre>
        </div>
      </section>

      <section className="dashboard-panel execution-section">
        <div className="section-heading">
          <div>
            <h2>Execution Steps</h2>
            <p>Sequence of operations performed by the agent.</p>
          </div>
        </div>

        <div className="execution-steps">

          {execution.steps.map((step) => (
            <div className="execution-step" key={step.id}>

              <div className="execution-step-number">
                {step.id}
              </div>

              <div className="execution-step-content">
                <strong>{step.name}</strong>
                <p>{step.description}</p>
                <small>Duration: {step.duration}</small>
              </div>

              <span className="agent-run-status success">
                <CheckCircle2 size={12} />
                {step.status}
              </span>

            </div>
          ))}

        </div>
      </section>

      <section className="dashboard-panel execution-section">
        <div className="section-heading">
          <div>
            <h2>Tool Calls</h2>
            <p>Tools invoked during this execution.</p>
          </div>
          <Wrench size={19} />
        </div>

        {execution.tools.map((tool, index) => (
          <div className="execution-tool" key={index}>
            <div>
              <strong>{tool.name}</strong>
              <p>{tool.purpose}</p>
            </div>

            <span className="agent-run-status success">
              <CheckCircle2 size={12} />
              {tool.status}
            </span>
          </div>
        ))}
      </section>

      <section className="dashboard-panel execution-section">
        <div className="section-heading">
          <div>
            <h2>Agent Output</h2>
            <p>Structured result returned by the agent.</p>
          </div>
          <FileText size={19} />
        </div>

        <div className="execution-output">
          <strong>Research Summary</strong>
          <p>{execution.output.summary}</p>

          <strong>Potential Opportunities</strong>

          <ul>
            {execution.output.opportunities.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          <span className="agent-section-count">
            {execution.output.confidence}
          </span>
        </div>
      </section>

    </div>
  );
};

export default ExecutionDetails;
