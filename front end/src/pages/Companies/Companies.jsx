
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Companies.css";
import {
  Search,
  Building2,
  MapPin,
  ArrowUpRight,
  Users,
  Target,
} from "lucide-react";
import { discoveryService } from "../../services/api/discoveryService";
import { companyService } from "../../services/api/companyService";
import { useCampaign } from "../../context/CampaignContext";

const Companies = () => {
  const navigate = useNavigate();
  const { selectedCampaignId } = useCampaign();
  const [isDiscovering, setIsDiscovering] = useState(false);
  const [discoveryMessage, setDiscoveryMessage] = useState("");
  const [discoveryError, setDiscoveryError] = useState("");

  const [companies, setCompanies] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  useEffect(() => {
    const loadCompanies = async () => {
      if (!selectedCampaignId || selectedCampaignId === "all") {
        setCompanies([]);
        return;
      }

      try {
        const data = await companyService.getCompaniesByCampaign(
          selectedCampaignId
        );
        setCompanies(data);
      } catch (error) {
        console.error("Failed to load campaign companies:", error);
        setCompanies([]);
      }
    };

    loadCompanies();
  }, [selectedCampaignId]);
  const handleDiscoverCompanies = async () => {
  if (!selectedCampaignId || selectedCampaignId === "all") {
    setDiscoveryError("Please select a campaign first.");
    return;
  }

  const confirmed = window.confirm(
    "This will perform a live Prospeo search and may consume API credits. Do you want to continue?"
  );

  if (!confirmed) return;

  setIsDiscovering(true);
  setDiscoveryMessage("");
  setDiscoveryError("");

  try {
    const result = await discoveryService.discoverCompanies(
      selectedCampaignId
    );

    const updatedCompanies =
      await companyService.getCompaniesByCampaign(selectedCampaignId);

    setCompanies(updatedCompanies);

    const storage = result.storage_result;

    setDiscoveryMessage(
      `Discovery completed! Received ${storage.total_received} companies, saved ${storage.new_companies_saved} new companies, and created ${storage.new_campaign_links} campaign associations.`
    );
  } catch (error) {
    console.error("Company discovery failed:", error);

    setDiscoveryError(
      error.response?.data?.detail ||
      "Company discovery failed. Please try again."
    );
  } finally {
    setIsDiscovering(false);
  }
};

  const filteredCompanies = useMemo(() => {
    return companies.filter((company) => {
      const matchesSearch =
        company.name.toLowerCase().includes(search.toLowerCase()) ||
        company.location.toLowerCase().includes(search.toLowerCase()) ||
        company.industry.toLowerCase().includes(search.toLowerCase());

        const displayedStatus =
          company.eligibilityStatus === "Ineligible"
            ? "Ineligible"
            : company.status;

        const matchesStatus =
          statusFilter === "All" || displayedStatus === statusFilter;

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

        <button
          className="discover-companies-button"
          onClick={handleDiscoverCompanies}
          disabled={isDiscovering || !selectedCampaignId || selectedCampaignId === "all"}
        >
          {isDiscovering ? "Discovering..." : "Discover Companies"}
        </button>
      </div>
      {discoveryMessage && (
        <div className="discovery-success">
          {discoveryMessage}
        </div>
      )}

      {discoveryError && (
        <div className="discovery-error">
          {discoveryError}
        </div>
      )}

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
            <option value="Discovered">Discovered</option>
            <option value="Ineligible">Ineligible</option>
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
                      <strong>{company.score ?? "—"}</strong>
                      <span>/100</span>
                    </div>
                  </td>

                  <td>
                    <span
                      className={`status-badge ${
                        company.eligibilityStatus === "Ineligible"
                          ? "status-ineligible"
                          : company.status === "Qualified"
                          ? "status-qualified"
                          : company.status === "Researching"
                          ? "status-researching"
                          : "status-new"
                      }`}
                    >
                      {company.eligibilityStatus === "Ineligible"
                        ? "Ineligible"
                        : company.status}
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
