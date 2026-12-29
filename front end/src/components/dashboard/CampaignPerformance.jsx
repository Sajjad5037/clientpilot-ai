
const CampaignPerformance = () => {
  return (
    <div className="dashboard-panel">
      <div className="panel-heading">
        <div>
          <h3>Campaign Performance</h3>
          <p>Track company discovery and qualification progress</p>
        </div>
      </div>

      <div
        className="chart-container"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          textAlign: "center",
          minHeight: "220px",
          gap: "10px",
        }}
      >
        <p>No historical performance data available yet.</p>
        <span>
          Performance charts will appear as your campaign
          collects discovery and qualification history.
        </span>
      </div>
    </div>
  );
};

export default CampaignPerformance;
