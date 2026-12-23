
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

const campaignData = [
  { week: "Week 1", discovered: 32, qualified: 9 },
  { week: "Week 2", discovered: 45, qualified: 13 },
  { week: "Week 3", discovered: 51, qualified: 16 },
  { week: "Week 4", discovered: 68, qualified: 21 },
];

const CampaignPerformance = () => {
  return (
    <div className="dashboard-panel">
      <div className="panel-heading">
        <div>
          <h3>Campaign Performance</h3>
          <p>Companies discovered and qualified over time</p>
        </div>

        <span className="panel-period">Last 4 weeks</span>
      </div>

      <div className="chart-container">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={campaignData}
            margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} />

            <XAxis
              dataKey="week"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#87929c", fontSize: 11 }}
            />

            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#87929c", fontSize: 11 }}
            />

            <Tooltip />

            <Legend />

            <Bar
              dataKey="discovered"
              name="Discovered"
              fill="#1eaa78"
              radius={[5, 5, 0, 0]}
              barSize={22}
            />

            <Bar
              dataKey="qualified"
              name="Qualified"
              fill="#9bdcc3"
              radius={[5, 5, 0, 0]}
              barSize={22}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default CampaignPerformance;
