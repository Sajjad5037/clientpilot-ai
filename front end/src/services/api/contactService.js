
import apiClient from "./apiClient";

const mapContact = (contact) => {
  const nameParts = (contact.full_name || "").trim().split(/\s+/);

  return {
    id: contact.id,
    fullName: contact.full_name || "",
    firstName: nameParts[0] || "",
    lastName: nameParts.slice(1).join(" "),
    jobTitle: contact.job_title || "",
    company: contact.company_name || "",
    companyId: contact.company_id,
    campaignId: contact.campaign_id,
    campaignCompanyId: contact.campaign_company_id,
    location: contact.company_location || "",
    website: contact.company_website || "",
    email: contact.email || "",
    emailStatus: contact.email_status || "UNAVAILABLE",
    linkedinUrl: contact.linkedin_url || "",
    source: contact.source || "Unknown",
    decisionMaker: true,
  };
};

export const contactService = {
  async getContacts(campaignId = null) {
    const response = await apiClient.get("/api/contacts/", {
      params: campaignId ? { campaign_id: campaignId } : {},
    });

    return response.data.map(mapContact);
  },

  async getContactById(id) {
    const response = await apiClient.get(`/api/contacts/${id}`);

    return mapContact(response.data);
  },

  async getContactStats() {
    const contacts = await this.getContacts();

    return {
      total: contacts.length,
      decisionMakers: contacts.filter(
        (contact) => contact.decisionMaker
      ).length,
      verifiedEmails: contacts.filter(
        (contact) =>
          (contact.emailStatus || "").trim().toUpperCase() === "VERIFIED"
      ).length,
      manuallyVerifiedEmails: contacts.filter(
        (contact) =>
          (contact.emailStatus || "").trim().toUpperCase() === "MANUALLY VERIFIED"
      ).length,
      companiesCovered: new Set(
        contacts.map((contact) => contact.companyId)
      ).size,
    };
  },
  async runContactDiscovery(campaignId, companyId) {
    const response = await apiClient.post(
      `/api/contact-discovery/campaigns/${campaignId}/companies/${companyId}/run`
    );

    return response.data;
  },
  async testContactDiscovery(campaignId, companyId) {
    const response = await apiClient.post(
      `/api/contact-discovery/campaigns/${campaignId}/companies/${companyId}/test`
    );

    return response.data;
  },

};
