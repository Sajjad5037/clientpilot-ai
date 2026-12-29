
import apiClient from "./apiClient";

const mapCompany = (company) => ({
  id: company.id,
  name: company.name,
  domain: company.domain,
  website: company.website,
  location: company.location || "—",
  industry: company.industry || "—",
  description: company.description || "",
  score: company.qualification_score,
  status:
    company.qualification_status &&
    company.qualification_status !== "Pending"
      ? company.qualification_status
      : company.discovery_status,
  discoveryStatus: company.discovery_status,
  qualificationStatus: company.qualification_status,
  discoveredAt: company.discovered_at,
  eligibilityStatus: company.eligibility_status,
  ineligibilityReason: company.ineligibility_reason,
});

export const companyService = {
  async getCompaniesByCampaign(campaignId) {
    const response = await apiClient.get(
      `/api/campaigns/${campaignId}/companies`
    );

    return response.data.map(mapCompany);
  },

  async getCompanyById(companyId, campaignId) {
    const response = await apiClient.get(
      `/api/campaigns/${campaignId}/companies`
    );

    const company = response.data.find(
      (item) => item.id === Number(companyId)
    );

    return company ? mapCompany(company) : null;
  },
  async updateCompanyEligibility(
  campaignId,
  companyId,
  eligibilityStatus,
  ineligibilityReason = null
) {
  console.log("Calling eligibility API:", {
    campaignId,
    companyId,
    eligibilityStatus,
    ineligibilityReason,
  });
  const response = await apiClient.put(
    `/api/campaigns/${campaignId}/companies/${companyId}/eligibility`,
    {
      eligibility_status: eligibilityStatus,
      ineligibility_reason: ineligibilityReason,
    }
  );

  return response.data;
},
};
