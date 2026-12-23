
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Building2,
  MapPin,
  ArrowUpRight,
  Users,
  Target,
} from "lucide-react";

import { companyService } from "../../services/mock/companyService";

const Companies = () => {
  const navigate = useNavigate();

  const [companies, setCompanies] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  useEffect(() => {
    const loadCompanies = async () => {
      const data = await companyService.getCompanies();
      setCompanies(data);
    };

    loadCompanies();
  }, []);

  const filteredCompanies = useMemo(() => {
    return companies.filter((company) => {
      const matchesSearch =
        company.name.toLowerCase().includes(search.toLowerCase()) ||
        company.location.toLowerCase().includes(search.toLowerCase()) ||
        company.industry.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" || company.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [companies, search, statusFilter]);

  const qualifiedCount = companies.filter(
    (company) => company.status === "Qualified"
  ).length;

  const researchingCount = companies.filter(
    (company) => company.status === "Researching"
  ).length;

  return (
    <div className="companies-page">

      <div className="page-heading">
        <div>
          <h1>Companies</h1>
          <p>
            Discover, research and manage your potential clients.
          </p>
        </div>
      </div>

      <div className="company-summary">
        <div>
          <span>Total Companies</span>
          <strong>{companies.length}</strong>
        </div>

        <div>
          <span>Qualified</span>
          <strong>{qualifiedCount}</strong>
        </div>

        <div>
          <span>Under Research</span>
          <strong>{researchingCount}</strong>
        </div>
      </div>

      <div className="dashboard-panel">

        <div className="company-toolbar">
          <div className="company-search">
            <Search size={17} />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search companies, locations or industries..."
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="company-filter"
          >
            <option value="All">All statuses</option>
            <option value="Qualified">Qualified</option>
            <option value="Researching">Researching</option>
            <option value="New">New</option>
          </select>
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
                <th></th>
              </tr>
            </thead>

            <tbody>
              {filteredCompanies.map((company) => (
                <tr key={company.id}>
                  <td>
                    <div className="company-name">
                      <div className="company-icon">
                        <Building2 size={17} />
                      </div>

                      <strong>{company.name}</strong>
                    </div>
                  </td>

                  <td>
                    <span className="company-location">
                      <MapPin size={13} />
                      {company.location}
                    </span>
                  </td>

                  <td>{company.industry}</td>

                  <td>
                    <div className="score-cell">
                      <strong>{company.score}</strong>
                      <span>/100</span>
                    </div>
                  </td>

                  <td>
                    <span
                      className={`status-badge ${
                        company.status === "Qualified"
                          ? "status-qualified"
                          : company.status === "Researching"
                          ? "status-researching"
                          : "status-new"
                      }`}
                    >
                      {company.status}
                    </span>
                  </td>

                  <td>
                    <button
                      className="company-open-button"
                      onClick={() => navigate(`/companies/${company.id}`)}
                    >
                      View <ArrowUpRight size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredCompanies.length === 0 && (
            <div className="company-empty-state">
              <Building2 size={28} />
              <strong>No companies found</strong>
              <span>Try changing your search or status filter.</span>
            </div>
          )}
        </div>

        <div className="company-table-footer">
          Showing {filteredCompanies.length} of {companies.length} companies
        </div>
      </div>
    </div>
  );
};

export default Companies;
