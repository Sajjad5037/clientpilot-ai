
import { useEffect, useState } from "react";
import {
  Plus,
  Target,
  MapPin,
  Building2,
  Users,
  ArrowUpRight,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { campaignService } from "../../services/mock/campaignService";

const initialForm = {
  name: "",
  description: "",
  industry: "",
  location: "",
  targetBusinesses: "",
  services: "",
  portfolioProjects: "",
};

const Campaigns = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState(initialForm);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const loadCampaigns = async () => {
      const data = await campaignService.getCampaigns();
      setCampaigns(data);
    };

    loadCampaigns();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (
      !formData.name.trim() ||
      !formData.industry.trim() ||
      !formData.location.trim()
    ) {
      setError("Please complete the campaign name, industry and geography.");
      return;
    }

    const newCampaign = await campaignService.createCampaign({
      ...formData,
      targetBusinesses: formData.targetBusinesses
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      services: formData.services
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      portfolioProjects: formData.portfolioProjects
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    });

    setCampaigns((previous) => [...previous, newCampaign]);
    setFormData(initialForm);
    setShowForm(false);
    setError("");
  };

  return (
    <div className="campaigns-page">

      <div className="page-heading campaign-page-heading">
        <div>
          <h1>Campaigns</h1>
          <p>Manage your prospecting campaigns and target markets.</p>
        </div>

        <button
          className="primary-button"
          onClick={() => setShowForm(true)}
        >
          <Plus size={17} />
          Create Campaign
        </button>
      </div>

      <div className="campaign-summary">
        <div>
          <span>Total Campaigns</span>
          <strong>{campaigns.length}</strong>
        </div>

        <div>
          <span>Active Campaigns</span>
          <strong>
            {campaigns.filter((c) => c.status === "Active").length}
          </strong>
        </div>

        <div>
          <span>Target Markets</span>
          <strong>
            {new Set(campaigns.map((c) => c.industry)).size}
          </strong>
        </div>
      </div>

      <div className="campaign-list">
        {campaigns.map((campaign) => (
          <div className="campaign-card" key={campaign.id}>

            <div className="campaign-card-header">
              <div className="campaign-title">
                <div className="campaign-icon">
                  <Target size={21} />
                </div>

                <div>
                  <h3>{campaign.name}</h3>
                  <p>{campaign.description}</p>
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

            <div className="campaign-metrics">
              <div>
                <strong>{campaign.companiesDiscovered}</strong>
                <span>Companies</span>
              </div>

              <div>
                <strong>{campaign.qualifiedOpportunities}</strong>
                <span>Qualified</span>
              </div>

              <div>
                <strong>{campaign.contactsIdentified}</strong>
                <span>Contacts</span>
              </div>

              <div>
                <strong>{campaign.outreachPending}</strong>
                <span>Pending outreach</span>
              </div>
            </div>

            <div className="campaign-card-footer">
              <span>
                <Users size={14} />
                {campaign.targetBusinesses.length} target business types
              </span>

              <button
                className="view-campaign-button"
                onClick={() => navigate(`/campaigns/${campaign.id}`)}
                >
                View Campaign
                <ArrowUpRight size={15} />
                </button>
            </div>

          </div>
        ))}
      </div>

      {showForm && (
        <div className="modal-overlay">
          <div className="campaign-modal">

            <div className="modal-header">
              <div>
                <h2>Create Campaign</h2>
                <p>Define the businesses you want ClientPilot to find.</p>
              </div>

              <button
                className="modal-close"
                onClick={() => setShowForm(false)}
                type="button"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-grid">

                <div className="form-field full-width">
                  <label>Campaign Name *</label>
                  <input
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. UK Education Campaign"
                  />
                </div>

                <div className="form-field">
                  <label>Industry *</label>
                  <input
                    name="industry"
                    value={formData.industry}
                    onChange={handleChange}
                    placeholder="e.g. Education"
                  />
                </div>

                <div className="form-field">
                  <label>Target Geography *</label>
                  <input
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    placeholder="e.g. United Kingdom"
                  />
                </div>

                <div className="form-field full-width">
                  <label>Description</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="What is this campaign trying to achieve?"
                    rows={2}
                  />
                </div>

                <div className="form-field full-width">
                  <label>Target Business Types</label>
                  <textarea
                    name="targetBusinesses"
                    value={formData.targetBusinesses}
                    onChange={handleChange}
                    placeholder="Private academies, Tutoring centres, Exam preparation providers"
                    rows={2}
                  />
                  <small>Separate each business type with a comma.</small>
                </div>

                <div className="form-field full-width">
                  <label>Services You Offer</label>
                  <textarea
                    name="services"
                    value={formData.services}
                    onChange={handleChange}
                    placeholder="Online examination systems, Assessment platforms, Custom software"
                    rows={2}
                  />
                  <small>Separate each service with a comma.</small>
                </div>

                <div className="form-field full-width">
                  <label>Relevant Portfolio Projects</label>
                  <textarea
                    name="portfolioProjects"
                    value={formData.portfolioProjects}
                    onChange={handleChange}
                    placeholder="Gem Kids Academy, EnglishPrep AI"
                    rows={2}
                  />
                  <small>Separate project names with commas.</small>
                </div>

              </div>

              {error && (
                <div className="form-error">{error}</div>
              )}

              <div className="modal-footer">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="primary-button">
                  <Plus size={16} />
                  Save Campaign
                </button>
              </div>
            </form>

          </div>
        </div>
      )}
    </div>
  );
};

export default Campaigns;
