
import apiClient from "./apiClient";

// Convert backend response fields to the format expected by React.
const mapCampaign = (campaign) => ({
  id: campaign.id,
  name: campaign.name,
  description: campaign.description,
  industry: campaign.industry,
  location: campaign.location,
  status: campaign.status,

  targetBusinesses: campaign.target_businesses,
  services: campaign.services,
  portfolioProjects: campaign.portfolio_projects,

  createdAt: campaign.created_at,
  updatedAt: campaign.updated_at,

  // These metrics will be connected to real records later.
  companiesDiscovered: 0,
  qualifiedOpportunities: 0,
  contactsIdentified: 0,
  outreachPending: 0,
});

// Convert React form data into the backend API format.
const buildCampaignPayload = (formData) => ({
  name: formData.name,
  description: formData.description,
  industry: formData.industry,
  location: formData.location,
  target_businesses: formData.targetBusinesses,
  services: formData.services,
  portfolio_projects: formData.portfolioProjects,
});

export const campaignService = {
  async getCampaigns() {
    const response = await apiClient.get("/api/campaigns/");
    return response.data.map(mapCampaign);
  },
  async getPortfolioProjects() {
    const response = await apiClient.get("/api/portfolio/projects");
    return response.data;
  },

  async getCampaignById(id) {
    const response = await apiClient.get(`/api/campaigns/${id}`);
    return mapCampaign(response.data);
  },

  async createCampaign(formData) {
    const response = await apiClient.post(
      "/api/campaigns/",
      buildCampaignPayload(formData)
    );

    return mapCampaign(response.data);
  },

  async updateCampaign(id, formData) {
    const response = await apiClient.put(
      `/api/campaigns/${id}`,
      buildCampaignPayload(formData)
    );

    return mapCampaign(response.data);
  },

  async deleteCampaign(id) {
    await apiClient.delete(`/api/campaigns/${id}`);
    return true;
  },
};
