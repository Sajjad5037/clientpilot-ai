
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  MapPin,
  Target,
  Users,
  Mail,
  BriefcaseBusiness,
  CheckCircle2,
} from "lucide-react";

import { campaignService } from "../../services/mock/campaignService";

const CampaignDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [campaign, setCampaign] = useState(null);

  useEffect(() => {
    const loadCampaign = async () => {
      const data = await campaignService.getCampaignById(id);
      setCampaign(data || null);
    };

    loadCampaign();
  }, [id]);

  if (!campaign) {
    return (
      <div className="dashboard-panel">
        <h2>Campaign not found</h2>
        <button
          className="secondary-button"
          onClick={() => navigate("/campaigns")}
        >
          Back to Campaigns
        </button>
      </div>
    );
  }

  const metrics = [
    {
      label: "Companies Discovered",
      value: campaign.companiesDiscovered,
      icon: Building2,
    },
    {
      label: "Qualified Opportunities",
      value: campaign.qualifiedOpportunities,
      icon: Target,
    },
    {
      label: "Contacts Identified",
      value: campaign.contactsIdentified,
      icon: Users,
    },
    {
      label: "Pending Outreach",
      value: campaign.outreachPending,
      icon: Mail,
    },
  ];

  return (
    <div className="campaign-details-page">

      <button
        className="back-button"
        onClick={() => navigate("/campaigns")}
      >
        <ArrowLeft size={16} />
        Back to Campaigns
      </button>

      <div className="campaign-detail-header">
        <div>
          <div className="campaign-detail-title">
            <div className="campaign-icon">
              <Target size={23} />
            </div>

            <div>
              <h1>{campaign.name}</h1>
              <p>{campaign.description}</p>
            </div>
          </div>

          <div className="campaign-metadata">
            <span>
              <Building2 size={15} />
              {campaign.industry}
            </span>

            <span>
              <MapPin size={15} />
              {campaign.location}
            </span>
          </div>
        </div>

        <span
          className={`campaign-status ${
            campaign.status === "Active" ? "active" : "draft"
          }`}
        >
          {campaign.status}
        </span>
      </div>

      <div className="campaign-detail-metrics">
        {metrics.map((metric) => {
          const Icon = metric.icon;

          return (
            <div className="campaign-detail-metric" key={metric.label}>
              <div className="stat-icon">
                <Icon size={20} />
              </div>

              <div>
                <span>{metric.label}</span>
                <strong>{metric.value}</strong>
              </div>
            </div>
          );
        })}
      </div>

      <div className="campaign-detail-grid">

        <div className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <h3>Target Business Types</h3>
              <p>Organisations this campaign is looking for</p>
            </div>
          </div>

          <div className="detail-tag-list">
            {campaign.targetBusinesses.map((business, index) => (
              <div className="detail-tag" key={index}>
                <Building2 size={15} />
                {business}
              </div>
            ))}
          </div>
        </div>

        <div className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <h3>Services Offered</h3>
              <p>Solutions we can offer potential clients</p>
            </div>
          </div>

          <div className="detail-tag-list">
            {campaign.services.map((service, index) => (
              <div className="detail-tag" key={index}>
                <BriefcaseBusiness size={15} />
                {service}
              </div>
            ))}
          </div>
        </div>

        <div className="dashboard-panel portfolio-panel">
          <div className="panel-heading">
            <div>
              <h3>Portfolio Projects</h3>
              <p>Relevant experience for this target market</p>
            </div>
          </div>

          {campaign.portfolioProjects.map((project, index) => (
            <div className="portfolio-project" key={index}>
              <div className="portfolio-project-icon">
                <CheckCircle2 size={18} />
              </div>

              <strong>{project}</strong>
            </div>
          ))}
        </div>

        <div className="dashboard-panel workflow-panel">
          <div className="panel-heading">
            <div>
              <h3>Prospecting Workflow</h3>
              <p>How ClientPilot will process potential clients</p>
            </div>
          </div>

          {[
            "Discover companies",
            "Research business opportunities",
            "Qualify potential clients",
            "Identify decision-makers",
            "Prepare personalised outreach",
          ].map((step, index) => (
            <div className="workflow-step" key={step}>
              <div className="workflow-number">{index + 1}</div>
              <span>{step}</span>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
};

export default CampaignDetails;
