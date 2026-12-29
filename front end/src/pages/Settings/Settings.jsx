import { useState, useEffect } from "react";
import {
  getGmailStatus,
  connectGmail,
  disconnectGmail,
} from "../../services/api/gmailService";
import {
  Settings as SettingsIcon,
  Building2,
  BrainCircuit,
  Plug,
  Bot,
  Search,
  Save,
  CheckCircle2,
  Eye,
  EyeOff,
} from "lucide-react";

const Settings = () => {
  const [gmailStatus, setGmailStatus] = useState({
    connected: false,
    email_address: null,
  });

  const [gmailLoading, setGmailLoading] = useState(true);
  useEffect(() => {
    const loadGmailStatus = async () => {
      try {
        const status = await getGmailStatus();
        setGmailStatus(status);
      } catch (error) {
        console.error("Failed to load Gmail status:", error);
      } finally {
        setGmailLoading(false);
      }
    };

    loadGmailStatus();
  }, []);
  const [activeTab, setActiveTab] = useState("workspace");
  const [showKey, setShowKey] = useState(false);
  const [saved, setSaved] = useState(false);

  const [workspace, setWorkspace] = useState({
    name: "ClientPilot",
    administrator: "Administrator",
    email: "admin@example.com",
    defaultCampaign: "UK Education Campaign",
  });

  const [aiSettings, setAiSettings] = useState({
    provider: "OpenAI",
    model: "gpt-4.1",
    apiKey: "",
    temperature: "0.3",
  });

  const [agents, setAgents] = useState([
    { name: "Company Discovery Agent", enabled: true },
    { name: "Research Agent", enabled: true },
    { name: "Qualification Agent", enabled: true },
    { name: "Contact Discovery Agent", enabled: true },
    { name: "Outreach Agent", enabled: true },
  ]);

  const tabs = [
    { id: "workspace", label: "Workspace", icon: Building2 },
    { id: "ai", label: "AI Providers", icon: BrainCircuit },
    { id: "integrations", label: "Integrations", icon: Plug },
    { id: "agents", label: "AI Agents", icon: Bot },
    { id: "research", label: "Research Preferences", icon: Search },
  ];

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const toggleAgent = (index) => {
    setAgents((current) =>
      current.map((agent, i) =>
        i === index
          ? { ...agent, enabled: !agent.enabled }
          : agent
      )
    );
  };

  return (
    <div className="settings-page">

      <div className="page-heading">
        <div>
          <h1>Settings</h1>
          <p>Configure your ClientPilot workspace and AI agents.</p>
        </div>

        <button className="primary-button" onClick={handleSave}>
          <Save size={15} />
          Save Changes
        </button>
      </div>

      {saved && (
        <div className="settings-success">
          <CheckCircle2 size={16} />
          Settings saved successfully (demonstration only).
        </div>
      )}

      <div className="settings-layout">

        <div className="settings-sidebar">
          {tabs.map((tab) => {
            const Icon = tab.icon;

            return (
              <button
                key={tab.id}
                className={`settings-tab ${
                  activeTab === tab.id ? "active" : ""
                }`}
                onClick={() => setActiveTab(tab.id)}
              >
                <Icon size={17} />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="settings-content">

          {activeTab === "workspace" && (
            <section className="dashboard-panel settings-panel">
              <h2>Workspace Configuration</h2>
              <p>Manage your workspace identity and preferences.</p>

              <div className="settings-form">

                <label>Workspace Name</label>
                <input
                  value={workspace.name}
                  onChange={(e) =>
                    setWorkspace({
                      ...workspace,
                      name: e.target.value,
                    })
                  }
                />

                <label>Administrator</label>
                <input
                  value={workspace.administrator}
                  onChange={(e) =>
                    setWorkspace({
                      ...workspace,
                      administrator: e.target.value,
                    })
                  }
                />

                <label>Administrator Email</label>
                <input
                  value={workspace.email}
                  onChange={(e) =>
                    setWorkspace({
                      ...workspace,
                      email: e.target.value,
                    })
                  }
                />

                <label>Default Campaign</label>
                <select
                  value={workspace.defaultCampaign}
                  onChange={(e) =>
                    setWorkspace({
                      ...workspace,
                      defaultCampaign: e.target.value,
                    })
                  }
                >
                  <option>UK Education Campaign</option>
                  <option>UK Real Estate Campaign</option>
                  <option>UK Language Schools</option>
                </select>

              </div>
            </section>
          )}

          {activeTab === "ai" && (
            <section className="dashboard-panel settings-panel">
              <h2>AI Provider Configuration</h2>
              <p>Configure the language model used by your agents.</p>

              <div className="settings-form">

                <label>AI Provider</label>
                <select
                  value={aiSettings.provider}
                  onChange={(e) =>
                    setAiSettings({
                      ...aiSettings,
                      provider: e.target.value,
                    })
                  }
                >
                  <option>OpenAI</option>
                  <option>Anthropic</option>
                  <option>Google Gemini</option>
                </select>

                <label>Model</label>
                <input
                  value={aiSettings.model}
                  onChange={(e) =>
                    setAiSettings({
                      ...aiSettings,
                      model: e.target.value,
                    })
                  }
                />

                <label>API Key (mock field)</label>
                <div className="settings-key-field">
                  <input
                    type={showKey ? "text" : "password"}
                    value={aiSettings.apiKey}
                    placeholder="API key will be configured later"
                    onChange={(e) =>
                      setAiSettings({
                        ...aiSettings,
                        apiKey: e.target.value,
                      })
                    }
                  />

                  <button
                    type="button"
                    onClick={() => setShowKey(!showKey)}
                  >
                    {showKey ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>

                <label>Temperature</label>
                <input
                  value={aiSettings.temperature}
                  onChange={(e) =>
                    setAiSettings({
                      ...aiSettings,
                      temperature: e.target.value,
                    })
                  }
                />

              </div>

              <div className="settings-info">
                API credentials will eventually be stored securely on the
                backend, not in the frontend.
              </div>
            </section>
          )}

          
          {activeTab === "integrations" && (
            <section className="dashboard-panel settings-panel">
              <h2>External Integrations</h2>
              <p>Manage the services ClientPilot will use.</p>

              {/* Gmail Integration */}
              <div className="integration-row">
                <div>
                  <strong>Gmail</strong>
                  <p>Connect your Gmail account to send emails through ClientPilot.</p>

                  {gmailStatus.connected && (
                    <p>{gmailStatus.email_address}</p>
                  )}
                </div>

                {gmailLoading ? (
                  <span className="integration-status">Checking...</span>
                ) : gmailStatus.connected ? (
                  <button
                    className="secondary-button"
                    onClick={async () => {
                      try {
                        await disconnectGmail();
                        setGmailStatus({
                          connected: false,
                          email_address: null,
                        });
                      } catch (error) {
                        console.error("Failed to disconnect Gmail:", error);
                      }
                    }}
                  >
                    Disconnect
                  </button>
                ) : (
                  <button
                    className="primary-button"
                    onClick={connectGmail}
                  >
                    Connect Gmail
                  </button>
                )}
              </div>

              {[
                ["Apollo", "Company and contact discovery"],
                ["Clay", "Contact enrichment and data research"],
                ["Google Search", "Business discovery and research"],
                ["Google Sheets", "Export prospect information"],
              ].map(([name, description]) => (
                <div className="integration-row" key={name}>
                  <div>
                    <strong>{name}</strong>
                    <p>{description}</p>
                  </div>
                  <span className="integration-status">
                    Not Connected
                  </span>
                </div>
              ))}
            </section>
          )}


          {activeTab === "agents" && (
            <section className="dashboard-panel settings-panel">
              <h2>Agent Configuration</h2>
              <p>Control which AI agents are available to your workflows.</p>

              {agents.map((agent, index) => (
                <div className="integration-row" key={agent.name}>
                  <div>
                    <strong>{agent.name}</strong>
                    <p>Control agent availability.</p>
                  </div>

                  <label className="settings-toggle">
                    <input
                      type="checkbox"
                      checked={agent.enabled}
                      onChange={() => toggleAgent(index)}
                    />
                    <span />
                  </label>
                </div>
              ))}
            </section>
          )}

          {activeTab === "research" && (
            <section className="dashboard-panel settings-panel">
              <h2>Research Preferences</h2>
              <p>Set the default scope for company discovery.</p>

              <div className="settings-form">
                <label>Default Research Country</label>
                <select defaultValue="United Kingdom">
                  <option>United Kingdom</option>
                  <option>United States</option>
                  <option>Australia</option>
                  <option>Canada</option>
                </select>

                <label>Default Industry</label>
                <select defaultValue="Education">
                  <option>Education</option>
                  <option>Real Estate</option>
                  <option>Healthcare</option>
                  <option>Professional Services</option>
                </select>

                <label>Minimum Qualification Score</label>
                <input type="number" defaultValue="70" min="0" max="100" />
              </div>
            </section>
          )}

        </div>
      </div>
    </div>
  );
};

export default Settings;
