
import { useEffect, useMemo, useState } from "react";

import {
  Search,
  Building2,
  MapPin,
  Target,
  ChevronDown,
  TrendingUp,
} from "lucide-react";

import { pipelineService } from "../../services/mock/pipelineService";
import { pipelineStages } from "../../data/pipelineData";

const Pipeline = () => {
  const [prospects, setProspects] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    won: 0,
    lost: 0,
  });

  const [search, setSearch] = useState("");
  const [industryFilter, setIndustryFilter] = useState("All");

  useEffect(() => {
    const loadPipeline = async () => {
      const [prospectData, statsData] = await Promise.all([
        pipelineService.getProspects(),
        pipelineService.getPipelineStats(),
      ]);

      setProspects(prospectData);
      setStats(statsData);
    };

    loadPipeline();
  }, []);

  const industries = useMemo(
    () => [...new Set(prospects.map((p) => p.industry))],
    [prospects]
  );

  const filteredProspects = useMemo(() => {
    return prospects.filter((prospect) => {
      const searchText = search.toLowerCase();

      const matchesSearch = [
        prospect.company,
        prospect.contact,
        prospect.opportunity,
        prospect.location,
      ]
        .join(" ")
        .toLowerCase()
        .includes(searchText);

      const matchesIndustry =
        industryFilter === "All" ||
        prospect.industry === industryFilter;

      return matchesSearch && matchesIndustry;
    });
  }, [prospects, search, industryFilter]);

  const handleStageChange = async (id, stage) => {
    const updated = await pipelineService.updateProspectStage(id, stage);

    if (!updated) return;

    setProspects((current) =>
      current.map((prospect) =>
        prospect.id === id ? updated : prospect
      )
    );

    const updatedStats = await pipelineService.getPipelineStats();
    setStats(updatedStats);
  };

  const getScoreClass = (score) => {
    if (score >= 85) return "score-high";
    if (score >= 70) return "score-medium";
    return "score-low";
  };

  return (
    <div className="pipeline-page">

      <div className="page-heading">
        <div>
          <h1>Pipeline</h1>
          <p>
            Track prospects and manage your client acquisition process.
          </p>
        </div>
      </div>

      {/* Statistics */}

      <div className="contacts-stats-grid">

        <div className="stat-card">
          <div className="stat-card-icon">
            <Building2 size={20} />
          </div>
          <span>Total Prospects</span>
          <strong>{stats.total}</strong>
        </div>

        <div className="stat-card">
          <div className="stat-card-icon">
            <TrendingUp size={20} />
          </div>
          <span>Active Opportunities</span>
          <strong>{stats.active}</strong>
        </div>

        <div className="stat-card">
          <div className="stat-card-icon">
            <Target size={20} />
          </div>
          <span>Won</span>
          <strong>{stats.won}</strong>
        </div>

        <div className="stat-card">
          <div className="stat-card-icon">
            <Building2 size={20} />
          </div>
          <span>Lost</span>
          <strong>{stats.lost}</strong>
        </div>

      </div>

      {/* Filters */}

      <div className="dashboard-panel pipeline-toolbar">

        <div className="contacts-search">
          <Search size={17} />

          <input
            type="text"
            placeholder="Search companies, contacts or opportunities..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          value={industryFilter}
          onChange={(event) => setIndustryFilter(event.target.value)}
        >
          <option value="All">All industries</option>

          {industries.map((industry) => (
            <option key={industry} value={industry}>
              {industry}
            </option>
          ))}
        </select>

      </div>

      {/* Kanban board */}

      <div className="pipeline-board">

        {pipelineStages.map((stage) => {

          const stageProspects = filteredProspects.filter(
            (prospect) => prospect.stage === stage
          );

          return (
            <div className="pipeline-column" key={stage}>

              <div className="pipeline-column-header">
                <div>
                  <strong>{stage}</strong>
                  <span>{stageProspects.length}</span>
                </div>
              </div>

              <div className="pipeline-column-content">

                {stageProspects.map((prospect) => (

                  <div className="pipeline-card" key={prospect.id}>

                    <div className="pipeline-card-top">
                      <div className="pipeline-company-icon">
                        <Building2 size={17} />
                      </div>

                      <span className={`pipeline-score ${getScoreClass(prospect.score)}`}>
                        {prospect.score}/100
                      </span>
                    </div>

                    <strong className="pipeline-company-name">
                      {prospect.company}
                    </strong>

                    <div className="pipeline-card-location">
                      <MapPin size={12} />
                      {prospect.location}
                    </div>

                    <div className="pipeline-opportunity">
                      <span>Potential opportunity</span>
                      <p>{prospect.opportunity}</p>
                    </div>

                    <div className="pipeline-contact">
                      <span>Contact</span>
                      <strong>{prospect.contact}</strong>
                      <small>{prospect.jobTitle}</small>
                    </div>

                    <div className="pipeline-next-action">
                      <span>Next action</span>
                      <p>{prospect.nextAction}</p>
                    </div>

                    <div className="pipeline-card-footer">
                      <span>{prospect.lastActivity}</span>

                      <div className="pipeline-stage-select">
                        <select
                          value={prospect.stage}
                          onChange={(event) =>
                            handleStageChange(
                              prospect.id,
                              event.target.value
                            )
                          }
                          aria-label={`Move ${prospect.company} to another stage`}
                        >
                          {pipelineStages.map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </select>

                        <ChevronDown size={12} />
                      </div>
                    </div>

                  </div>

                ))}

                {stageProspects.length === 0 && (
                  <div className="pipeline-empty-column">
                    No prospects
                  </div>
                )}

              </div>

            </div>
          );
        })}

      </div>

      <div className="pipeline-footer">
        Showing {filteredProspects.length} of {prospects.length} prospects
      </div>

    </div>
  );
};

export default Pipeline;
