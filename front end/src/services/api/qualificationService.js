
import apiClient from "./apiClient";

export const qualificationService = {
  async getCompanyQualification(campaignId, companyId) {
    const response = await apiClient.get(
      `/api/qualification/campaigns/${campaignId}/companies/${companyId}`
    );

    return response.data;
  },

  async runQualificationAssessment(campaignId, companyId) {
    const response = await apiClient.post(
      `/api/qualification/campaigns/${campaignId}/companies/${companyId}/run`
    );

    return response.data;
  },
};
