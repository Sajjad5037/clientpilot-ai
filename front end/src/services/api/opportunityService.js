
import apiClient from "./apiClient";

export const opportunityService = {
  async getCompanyOpportunities(campaignId, companyId) {
    const response = await apiClient.get(
      `/api/opportunities/campaigns/${campaignId}/companies/${companyId}`
    );

    return response.data;
  },

  async runOpportunityAnalysis(campaignId, companyId) {
    const response = await apiClient.post(
      `/api/opportunities/campaigns/${campaignId}/companies/${companyId}/run`
    );

    return response.data;
  },
};
