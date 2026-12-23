
import { useEffect, useState } from "react";

import CampaignPerformance from "../../components/dashboard/CampaignPerformance";
import RecentCompanies from "../../components/dashboard/RecentCompanies";
import StatCard from "../../components/dashboard/StatCard";
import AgentActivity from "../../components/dashboard/AgentActivity";

import { dashboardService } from "../../services/mock/dashboardService";

const Dashboard = () => {
  const [stats, setStats] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [activities, setActivities] = useState([]);

  useEffect(() => {
    const loadDashboard = async () => {
      const statsData = await dashboardService.getStats();
      const companiesData = await dashboardService.getRecentCompanies();
      const activitiesData = await dashboardService.getAgentActivities();

      setStats(statsData);
      setCompanies(companiesData);
      setActivities(activitiesData);
    };

    loadDashboard();
  }, []);

  return (
    <div className="dashboard-page">
      <div className="page-heading">
        <div>
          <h1>Dashboard</h1>
          <p>
            Welcome back. Here's what's happening with your campaigns.
          </p>
        </div>
      </div>

      <div className="stats-grid">
        {stats.map((stat) => (
          <StatCard
            key={stat.title}
            title={stat.title}
            value={stat.value}
            change={stat.change}
            description={stat.description}
            icon={stat.icon}
          />
        ))}
      </div>

      <CampaignPerformance />

      <RecentCompanies companies={companies} />

      <AgentActivity activities={activities} />
    </div>
  );
};

export default Dashboard;
