
import { campaigns } from "../../data/campaignData";

export const campaignService = {
  async getCampaigns() {
    return [...campaigns];
  },

  async getCampaignById(id) {
    return campaigns.find(
      (campaign) => campaign.id === Number(id)
    );
  },

  async createCampaign(formData) {
    const newCampaign = {
      id: Date.now(),
      ...formData,
      status: "Draft",
      companiesDiscovered: 0,
      qualifiedOpportunities: 0,
      contactsIdentified: 0,
      outreachPending: 0,
    };

    campaigns.push(newCampaign);

    return newCampaign;
  },
};
