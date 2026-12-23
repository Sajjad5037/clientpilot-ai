import {
  LayoutDashboard,
  Target,
  Building2,
  BrainCircuit,
  Users,
  Mail,
  KanbanSquare,
  Activity,
  Settings,
  Bot,
} from "lucide-react";

import { NavLink } from "react-router-dom";



const navigation = [
  { label: "Dashboard", path: "/", icon: LayoutDashboard },
  { label: "Campaigns", path: "/campaigns", icon: Target },
  { label: "Companies", path: "/companies", icon: Building2 },
  { label: "AI Research", path: "/research", icon: BrainCircuit },
  { label: "Agent Activity", path: "/agent-activity", icon: Activity },
  { label: "Contacts", path: "/contacts", icon: Users },
  { label: "Outreach", path: "/outreach", icon: Mail },
  { label: "Pipeline", path: "/pipeline", icon: KanbanSquare },
];

const Sidebar = () => {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">
          <Bot size={23} />
        </div>
        <div>
          <h2>ClientPilot</h2>
          <span>AI CLIENT ACQUISITION</span>
        </div>
      </div>

      <div className="workspace-label">WORKSPACE</div>

      <nav className="navigation">
        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `nav-item ${isActive ? "active" : ""}`
              }
            >
              <Icon size={19} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <NavLink to="/settings" className="nav-item">
          <Settings size={19} />
          <span>Settings</span>
        </NavLink>

        <div className="agent-status">
          <div className="status-dot" />
          <div>
            <strong>AI Agents Online</strong>
            <span>System operational</span>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
