import apiClient from "./apiClient";

export const outreachService = {
  async generateOutreach(campaignId, campaignCompanyId, contactId) {
    const response = await apiClient.post(
      `/api/outreach/campaigns/${campaignId}/companies/${campaignCompanyId}/contacts/${contactId}/generate-outreach`
    );

    return response.data;
  },
  async getDraftById(id) {
    const response = await apiClient.get(
      `/api/outreach/drafts/${id}`
    );

    return response.data;
  },
  async updateDraft(id, data) {
    const response = await apiClient.patch(
      `/api/outreach/drafts/${id}`,
      data
    );

    return response.data;
  },
  async sendDraft(id) {
    const response = await apiClient.post(
      `/api/outreach/drafts/${id}/send`
    );

    return response.data;
  },

  async getDrafts() {
    const response = await apiClient.get("/api/outreach/drafts");
    return response.data;
  },
};