
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  ArrowLeft,
  Building2,
  MapPin,
  Globe,
  BriefcaseBusiness,
  Target,
  ExternalLink,
  Lightbulb,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";

import { companyService } from "../../services/mock/companyService";

const CompanyDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [company, setCompany] = useState(null);

  useEffect(() => {
    const loadCompany = async () => {
      const data = await companyService.getCompanyById(id);
      setCompany(data || null);
    };

    loadCompany();
  }, [id]);

  if (!company) {
    return (
      <div className="dashboard-panel">
        <h2>Company not found</h2>
        <button
          className="secondary-button"
          onClick={() => navigate("/companies")}
        >
          Back to Companies
        </button>
      </div>
    );
  }

  return (
    <div className="company-details-page">

      <button
        className="back-button"
        onClick={() => navigate("/companies")}
      >
        <ArrowLeft size={16} />
        Back to Companies
      </button>

      {/* Company header */}

      <div className="company-profile-header">
        <div className="company-profile-main">
          <div className="company-profile-icon">
            <Building2 size={27} />
          </div>

          <div>
            <h1>{company.name}</h1>

            <div className="company-profile-meta">
              <span><MapPin size={14} />{company.location}</span>
              <span><BriefcaseBusiness size={14} />{company.industry}</span>
              {company.website && (
                <span><Globe size={14} />Website listed</span>
              )}
            </div>
          </div>
        </div>

        <span className={`status-badge ${
          company.status === "Qualified"
            ? "status-qualified"
            : company.status === "Researching"
            ? "status-researching"
            : "status-new"
        }`}>
          {company.status}
        </span>
      </div>

      {/* Information notice */}

      <div className="simulation-notice">
        <AlertCircle size={17} />
        <span>
          Demonstration profile: company information and research
          below are simulated and have not been independently verified.
        </span>
      </div>

      {/* Qualification score */}

      <div className="company-profile-grid">

        <div className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <h3>AI Qualification Score</h3>
              <p>Illustrative score breakdown</p>
            </div>

            <Target size={20} color="#1eaa78" />
          </div>

          <div className="company-score">
            <strong>{company.score}</strong>
            <span>/100</span>
          </div>

          <div className="score-breakdown">
            {company.scoreBreakdown.map((item) => (
              <div className="score-breakdown-item" key={item.criterion}>
                <div className="score-breakdown-label">
                  <span>{item.criterion}</span>
                  <strong>{item.score}/{item.maximum}</strong>
                </div>

                <div className="score-progress-track">
                  <div
                    className="score-progress-fill"
                    style={{
                      width: `${(item.score / item.maximum) * 100}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Company information */}

        <div className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <h3>Company Information</h3>
              <p>Available company details</p>
            </div>
          </div>

          <div className="company-information-list">
            <div>
              <span>Industry</span>
              <strong>{company.industry}</strong>
            </div>

            <div>
              <span>Location</span>
              <strong>{company.location}</strong>
            </div>

            <div>
              <span>Company size</span>
              <strong>{company.companySize}</strong>
            </div>

            <div>
              <span>Campaign</span>
              <strong>{company.campaign}</strong>
            </div>

            <div>
              <span>Website</span>
              {company.website ? (
                <a href={company.website} target="_blank" rel="noreferrer">
                  View website <ExternalLink size={12} />
                </a>
              ) : (
                <strong>Not available</strong>
              )}
            </div>
          </div>
        </div>

        {/* Research evidence */}

        <div className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <h3>Research Evidence</h3>
              <p>Sources and supporting information</p>
            </div>

            <ShieldCheck size={20} color="#1eaa78" />
          </div>

          {company.evidence.length > 0 ? (
            company.evidence.map((item) => (
              <div className="evidence-item" key={item.id}>
                <div className="evidence-item-header">
                  <strong>{item.title}</strong>

                  <span className="evidence-type">
                    {item.type}
                  </span>
                </div>

                <p>{item.detail}</p>

                {item.source && (
                  <a
                    href={item.source}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Source reference <ExternalLink size={12} />
                  </a>
                )}
              </div>
            ))
          ) : (
            <p className="empty-message">
              No research evidence has been added yet.
            </p>
          )}
        </div>

        {/* Opportunity analysis */}

        <div className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <h3>Potential Opportunities</h3>
              <p>AI-generated hypotheses requiring verification</p>
            </div>

            <Lightbulb size={20} color="#1eaa78" />
          </div>

          {company.opportunities.length > 0 ? (
            company.opportunities.map((item, index) => (
              <div className="opportunity-item" key={index}>
                <div>
                  <strong>{item.title}</strong>
                  <span>{item.confidence}</span>
                </div>

                <p>{item.description}</p>
              </div>
            ))
          ) : (
            <p className="empty-message">
              No opportunity hypotheses have been generated yet.
            </p>
          )}
        </div>

        {/* Portfolio matching */}

        <div className="dashboard-panel portfolio-match-panel">
          <div className="panel-heading">
            <div>
              <h3>Relevant Portfolio Experience</h3>
              <p>Suggested project to demonstrate your capabilities</p>
            </div>
          </div>

          <div className="portfolio-match">
            <div className="portfolio-project-icon">
              <ShieldCheck size={20} />
            </div>

            <div>
              <strong>{company.recommendedProject}</strong>
              <p>Relevant education software experience</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default CompanyDetails;
