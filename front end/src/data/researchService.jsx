
import {
  mockResearchRuns,
  mockResearchFindings,
} from "../../data/researchData";

export const researchService = {
  async getResearchRuns() {
    return [...mockResearchRuns];
  },

  async getResearchFindings() {
    return [...mockResearchFindings];
  },

  async startResearch(campaignId) {
    const run = {
      id: Date.now(),
      campaignId: Number(campaignId),
      campaignName: "Selected Campaign",
      name: "New Prospect Research",
      status: "Completed",
      progress: 100,
      companiesProcessed: 12,
      companiesTotal: 12,
      qualified: 5,
      startedAt: "Just now",
      agents: [
        {
          name: "Company Discovery",
          description: "Identified candidate businesses.",
          status: "Completed",
        },
        {
          name: "Research Agent",
          description: "Collected company information.",
          status: "Completed",
        },
        {
          name: "Opportunity Analysis",
          description: "Evaluated potential business opportunities.",
          status: "Completed",
        },
        {
          name: "Qualification Agent",
          description: "Evaluated prospect suitability.",
          status: "Completed",
        },
      ],
    };

    return run;
  },
};
