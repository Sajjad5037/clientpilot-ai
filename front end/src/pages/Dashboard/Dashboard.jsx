
import { useEffect, useState } from "react";

import CampaignPerformance from "../../components/dashboard/CampaignPerformance";
import RecentCompanies from "../../components/dashboard/RecentCompanies";
import StatCard from "../../components/dashboard/StatCard";
import AgentActivity from "../../components/dashboard/AgentActivity";

import { useCampaign } from "../../context/CampaignContext";
import { companyService } from "../../services/api/companyService";
import { agentActivityService } from "../../services/api/agentActivityService";

const Dashboard = () => {
  const { selectedCampaignId, selectedCampaign } = useCampaign();

  const [stats, setStats] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [activities, setActivities] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (
      !selectedCampaignId ||
      selectedCampaignId === "all"
    ) {
      setStats([]);
      setCompanies([]);
      setActivities([]);
      setError("");
      return;
    }

    let cancelled = false;

    const loadDashboard = async () => {
      setLoading(true);
      setError("");

      try {
        const [companiesData, runsData] = await Promise.all([
          companyService.getCompaniesByCampaign(selectedCampaignId),
          agentActivityService.getAgentRuns(),
        ]);

        if (cancelled) return;

        const discoveredCount = companiesData.length;

        const qualifiedCount = companiesData.filter(
          (company) => company.qualificationStatus === "Qualified"
        ).length;

        const statData = [
          {
            title: "Companies Discovered",
            value: discoveredCount,
            description: "Companies linked to this campaign",
            icon: "business",
          },
          {
            title: "Qualified Opportunities",
            value: qualifiedCount,
            description: "Companies marked as qualified",
            icon: "target",
          },
          {
            title: "Decision Makers",
            value: 0,
            description: "Contact discovery not yet implemented",
            icon: "people",
          },
          {
            title: "Pending Outreach",
            value: 0,
            description: "Outreach workflow not yet implemented",
            icon: "mail",
          },
        ];

        const recentCompanies = companiesData.map((company) => ({
          ...company,
          score: company.score ?? null,
        }));

        const campaignRuns = runsData.filter(
          (run) =>
            Number(run.campaignId) === Number(selectedCampaignId)
        );

        const recentActivities = campaignRuns.map((run) => ({
          id: run.id,
          executionId: run.executionId,
          agent: run.agent,
          task: run.task,
          status: run.status,
          time: run.date,
        }));

        setStats(statData);
        setCompanies(recentCompanies);
        setActivities(recentActivities);
      } catch (err) {
        console.error("Failed to load dashboard:", err);

        if (!cancelled) {
          setError(
            "Unable to load campaign dashboard data. Please try again."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadDashboard();

    return () => {
      cancelled = true;
    };
  }, [selectedCampaignId]);

  if (!selectedCampaignId || selectedCampaignId === "all") {
    return (
      <div className="dashboard-page">
        <div className="page-heading">
          <div>
            <h1>Dashboard</h1>
            <p>Monitor your campaign performance and AI activity.</p>
          </div>
        </div>

        <div className="dashboard-panel">
          <h3>Select a campaign</h3>
          <p>
            Please select a campaign from the top navigation
            to view its companies, opportunities and agent activity.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page">

      <div className="page-heading">
        <div>
          <h1>Dashboard</h1>
          <p>
            Campaign overview: {selectedCampaign?.name || "Selected campaign"}
          </p>
        </div>
      </div>

      {loading && (
        <div className="dashboard-panel">
          Loading campaign dashboard...
        </div>
      )}

      {error && (
        <div className="dashboard-panel">
          <p>{error}</p>
        </div>
      )}

      {!loading && !error && (
        <>
          <div className="stats-grid">
            {stats.map((stat) => (
              <StatCard
                key={stat.title}
                title={stat.title}
                value={stat.value}
                description={stat.description}
                icon={stat.icon}
              />
            ))}
          </div>

          <CampaignPerformance />




        </>
      )}

    </div>
  );
};

export default Dashboard;
