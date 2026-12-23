
import { ArrowUpRight, Building2 } from "lucide-react";

const RecentCompanies = ({ companies }) => {
  const getStatusClass = (status) => {
    switch (status) {
      case "Qualified":
        return "status-qualified";
      case "Researching":
        return "status-researching";
      default:
        return "status-new";
    }
  };

  return (
    <div className="dashboard-panel">
      <div className="panel-heading">
        <div>
          <h3>Recently Discovered Companies</h3>
          <p>Review your latest potential clients</p>
        </div>

        <button className="view-all-button">
          View all <ArrowUpRight size={14} />
        </button>
      </div>

      <div className="table-wrapper">
        <table className="companies-table">
          <thead>
            <tr>
              <th>COMPANY</th>
              <th>LOCATION</th>
              <th>INDUSTRY</th>
              <th>AI SCORE</th>
              <th>STATUS</th>
            </tr>
          </thead>

          <tbody>
            {companies.map((company) => (
              <tr key={company.id}>
                <td>
                  <div className="company-name">
                    <div className="company-icon">
                      <Building2 size={17} />
                    </div>
                    <strong>{company.name}</strong>
                  </div>
                </td>

                <td>{company.location}</td>
                <td>{company.industry}</td>

                <td>
                  <div className="score-cell">
                    <strong>{company.score}</strong>
                    <span>/100</span>
                  </div>
                </td>

                <td>
                  <span className={`status-badge ${getStatusClass(company.status)}`}>
                    {company.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RecentCompanies;
