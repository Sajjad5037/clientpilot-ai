import apiClient from "./apiClient";

export const discoveryService = {
  async discoverCompanies(campaignId) {
    const response = await apiClient.post(
      `/api/campaigns/${campaignId}/discover`,
      null,
      {
        params: {
          dry_run: false,
        },
      }
    );

    return response.data;
  },
};