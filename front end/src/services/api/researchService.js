import apiClient from "./apiClient";

export const researchService = {
  async getCompanyResearch(campaignId, companyId) {
    const response = await apiClient.get(
      `/api/research/campaigns/${campaignId}/companies/${companyId}`
    );

    return response.data;
  },

  async runCompanyResearch(campaignId, companyId) {
    const response = await apiClient.post(
      `/api/research/campaigns/${campaignId}/companies/${companyId}/run`
    );

    return response.data;
  },
};