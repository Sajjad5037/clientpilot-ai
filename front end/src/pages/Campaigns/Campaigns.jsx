
import { useEffect, useState } from "react";
import {
  Plus,
  Target,
  MapPin,
  Building2,
  Users,
  ArrowUpRight,
  X,
  Pencil,
  Trash2,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { campaignService } from "../../services/api/campaignService";
import { companyService } from "../../services/api/companyService";
import { useCampaign } from "../../context/CampaignContext";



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
  const [editingCampaignId, setEditingCampaignId] = useState(null);
  const [formData, setFormData] = useState(initialForm);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [portfolioProjects, setPortfolioProjects] = useState([]);

  const navigate = useNavigate();
  const { selectedCampaignId } = useCampaign();

const visibleCampaigns =
  selectedCampaignId === "all"
    ? campaigns
    : campaigns.filter(
        (campaign) =>
          campaign.id === Number(selectedCampaignId)
      );

  const loadCampaigns = async () => {
    try {
      setLoading(true);

      const campaignData = await campaignService.getCampaigns();

      const campaignsWithMetrics = await Promise.all(
        campaignData.map(async (campaign) => {
          const companies = await companyService.getCompaniesByCampaign(
            campaign.id
          );

          return {
            ...campaign,
            companiesDiscovered: companies.length,

            qualifiedOpportunities: companies.filter(
              (company) =>
                company.qualificationStatus === "Qualified"
            ).length,

            contactsIdentified: 0,
            outreachPending: 0,
          };
        })
      );

      setCampaigns(campaignsWithMetrics);

    } catch (err) {
      setError("Unable to load campaigns. Please try again.");
      console.error("Error loading campaigns:", err);

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCampaigns();
  }, []);
  useEffect(() => {
    const loadPortfolioProjects = async () => {
      try {
        const projects = await campaignService.getPortfolioProjects();
        setPortfolioProjects(projects);
      } catch (err) {
        console.error("Failed to load portfolio projects:", err);
      }
    };

    loadPortfolioProjects();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const resetForm = () => {
    setFormData(initialForm);
    setEditingCampaignId(null);
    setShowForm(false);
    setError("");
  };

  const handleCreate = () => {
    setEditingCampaignId(null);
    setFormData(initialForm);
    setError("");
    setShowForm(true);
  };

  const handleEdit = (campaign) => {
    setEditingCampaignId(campaign.id);

    setFormData({
      name: campaign.name || "",
      description: campaign.description || "",
      industry: campaign.industry || "",
      location: campaign.location || "",
      targetBusinesses: (campaign.targetBusinesses || []).join(", "),
      services: (campaign.services || []).join(", "),
      portfolioProjects: campaign.portfolioProjects?.[0] || "",
    });

    setError("");
    setShowForm(true);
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

    const payload = {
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
        ? [formData.portfolioProjects]
        : [],
    };

    try {
      setLoading(true);

      if (editingCampaignId !== null) {
        await campaignService.updateCampaign(editingCampaignId, payload);
      } else {
        await campaignService.createCampaign(payload);
      }

      await loadCampaigns();
      resetForm();
    } catch (err) {
      console.error("Error saving campaign:", err);
      setError("Unable to save the campaign. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (campaign) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${campaign.name}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      await campaignService.deleteCampaign(campaign.id);

      setCampaigns((previous) =>
        previous.filter((item) => item.id !== campaign.id)
      );
    } catch (err) {
      console.error("Error deleting campaign:", err);
      setError(`Unable to delete "${campaign.name}". Please try again.`);
    }
  };

  return (
    <div className="campaigns-page">

      <div className="page-heading campaign-page-heading">
        <div>
          <h1>Campaigns</h1>
          <p>Manage your prospecting campaigns and target markets.</p>
        </div>

        <button className="primary-button" onClick={handleCreate}>
          <Plus size={17} />
          Create Campaign
        </button>
      </div>

      <div className="campaign-summary">
        <div>
          <span>Total Campaigns</span>
          <strong>{visibleCampaigns.length}</strong>
        </div>

        <div>
          <span>Active Campaigns</span>
          <strong>
            {visibleCampaigns.filter((c) => c.status === "Active").length}
          </strong>
        </div>

        <div>
          <span>Target Markets</span>
          <strong>
            {new Set(visibleCampaigns.map((c) => c.industry)).size}
          </strong>
        </div>
      </div>

      {error && !showForm && (
        <div className="form-error">{error}</div>
      )}

      {campaigns.length === 0 ? (
        <div className="campaign-empty-state">
          <Target size={36} />
          <h3>No campaigns yet</h3>
          <p>
            Create your first campaign to start discovering potential clients.
          </p>
          <button className="primary-button" onClick={handleCreate}>
            <Plus size={17} />
            Create Your First Campaign
          </button>
        </div>
      ) : (
        <div className="campaign-list">
          {visibleCampaigns.map((campaign) => (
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

                <div className="campaign-actions">
                  <button
                    className="secondary-button"
                    type="button"
                    onClick={() => handleEdit(campaign)}
                  >
                    <Pencil size={14} />
                    Edit
                  </button>

                  <button
                    className="secondary-button"
                    type="button"
                    onClick={() => handleDelete(campaign)}
                  >
                    <Trash2 size={14} />
                    Delete
                  </button>

                  <button
                    className="view-campaign-button"
                    onClick={() => navigate(`/campaigns/${campaign.id}`)}
                  >
                    View Campaign
                    <ArrowUpRight size={15} />
                  </button>
                </div>
              </div>

            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div className="modal-overlay">
          <div className="campaign-modal">

            <div className="modal-header">
              <div>
                <h2>
                  {editingCampaignId !== null
                    ? "Edit Campaign"
                    : "Create Campaign"}
                </h2>

                <p>
                  {editingCampaignId !== null
                    ? "Update your campaign information."
                    : "Define the businesses you want ClientPilot to find."}
                </p>
              </div>

              <button
                className="modal-close"
                onClick={resetForm}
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
                  <label>Relevant Portfolio Project</label>

                  <select
                    name="portfolioProjects"
                    value={formData.portfolioProjects}
                    onChange={handleChange}
                  >
                    <option value="">Select a portfolio project</option>

                    {portfolioProjects.map((project) => (
                      <option key={project} value={project}>
                        {project}
                      </option>
                    ))}
                  </select>

                  <small>Select one project that best matches this campaign.</small>
                </div>

              </div>

              {error && (
                <div className="form-error">{error}</div>
              )}

              <div className="modal-footer">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={resetForm}
                  disabled={loading}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={loading}
                >
                  {editingCampaignId !== null ? (
                    <>
                      <Pencil size={16} />
                      {loading ? "Updating..." : "Save Changes"}
                    </>
                  ) : (
                    <>
                      <Plus size={16} />
                      {loading ? "Saving..." : "Save Campaign"}
                    </>
                  )}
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
