
import {
  BrainCircuit,
  Search,
  Target,
  Users,
  Mail,
  CheckCircle2,
  LoaderCircle,
  Clock,
} from "lucide-react";

const agentIcons = {
  "Research Agent": Search,
  "Qualification Agent": Target,
  "Contact Agent": Users,
  "Outreach Agent": Mail,
};

const AgentActivity = ({ activities }) => {
  return (
    <div className="dashboard-panel">
      <div className="panel-heading">
        <div>
          <h3>AI Agent Activity</h3>
          <p>Monitor the work performed by your AI agents</p>
        </div>

        <span className="live-indicator">
          <span className="live-dot" />
          Live activity
        </span>
      </div>

      <div className="activity-list">
        {activities.map((activity) => {
          const Icon = agentIcons[activity.agent] || BrainCircuit;
          const isRunning = activity.status === "Running";

          return (
            <div className="activity-item" key={activity.id}>
              <div className="activity-icon">
                <Icon size={19} />
              </div>

              <div className="activity-details">
                <strong>{activity.agent}</strong>
                <span>{activity.task}</span>
              </div>

              <div className="activity-meta">
                <span className={`activity-status ${isRunning ? "running" : "completed"}`}>
                  {isRunning ? (
                    <LoaderCircle size={13} />
                  ) : (
                    <CheckCircle2 size={13} />
                  )}
                  {activity.status}
                </span>

                <span className="activity-time">
                  <Clock size={12} />
                  {activity.time}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AgentActivity;
