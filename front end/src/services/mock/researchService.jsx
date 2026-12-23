
import {
  mockResearchRuns,
  mockResearchFindings,
} from "../../data/researchData";

let researchRuns = [...mockResearchRuns];

const researchStages = [
  {
    name: "Company Discovery",
    description: "Finding businesses matching campaign criteria.",
    progress: 15,
    companiesProcessed: 2,
    qualified: 0,
  },
  {
    name: "Research Agent",
    description: "Collecting company information and evidence.",
    progress: 40,
    companiesProcessed: 6,
    qualified: 1,
  },
  {
    name: "Opportunity Analysis",
    description: "Identifying potential software requirements.",
    progress: 70,
    companiesProcessed: 9,
    qualified: 3,
  },
  {
    name: "Qualification Agent",
    description: "Evaluating prospect suitability.",
    progress: 90,
    companiesProcessed: 12,
    qualified: 5,
  },
  {
    name: "Completed",
    description: "Research run completed successfully.",
    progress: 100,
    companiesProcessed: 12,
    qualified: 5,
  },
];

export const researchService = {
  async getResearchRuns() {
    return researchRuns.map((run) => ({ ...run }));
  },

  async getResearchFindings() {
    return [...mockResearchFindings];
  },

  async getResearchRunById(id) {
    const run = researchRuns.find(
      (item) => item.id === Number(id)
    );

    if (!run) return null;

    return {
      ...run,
      duration: "Simulated",
      totalTokens: 18450,
      estimatedCost: "$0.08",
      agents: [
        {
            name: "Company Discovery",
            description: "Identified candidate businesses matching campaign criteria.",
            status: "Completed",
            duration: "18s",
        },
        {
            name: "Research Agent",
            description: "Collected company information and supporting evidence.",
            status: "Completed",
            duration: "54s",
        },
        {
            name: "Opportunity Analysis",
            description: "Evaluated potential software and automation opportunities.",
            status: "Completed",
            duration: "42s",
        },
        {
            name: "Qualification Agent",
            description: "Evaluated prospects against campaign qualification criteria.",
            status: "Completed",
            duration: "40s",
        },
        ],
      companies: [
        {
          id: 1,
          name: "Bright Future Academy",
          location: "London, UK",
          status: "Qualified",
          score: 94,
          finding: "Potential online examination software opportunity.",
        },
        {
          id: 2,
          name: "Excel Learning Centre",
          location: "Manchester, UK",
          status: "Qualified",
          score: 88,
          finding: "Potential student progress tracking opportunity.",
        },
        {
          id: 3,
          name: "Oxford Study Hub",
          location: "Oxford, UK",
          status: "Researching",
          score: 76,
          finding: "Additional company information required.",
        },
      ],
      executionLog: [
        {
          time: "00:00",
          agent: "Company Discovery",
          message: "Company discovery started.",
          status: "Completed",
        },
        {
          time: "00:18",
          agent: "Research Agent",
          message: "Company information collection completed.",
          status: "Completed",
        },
        {
          time: "01:12",
          agent: "Opportunity Analysis",
          message: "Potential software opportunities identified.",
          status: "Completed",
        },
        {
          time: "01:54",
          agent: "Qualification Agent",
          message: "Prospect qualification completed.",
          status: "Completed",
        },
      ],
    };
  },

  async startResearch(campaignId) {
    const run = {
      id: Date.now(),
      campaignId: Number(campaignId),
      campaignName: "Selected Campaign",
      name: "New Prospect Research",
      status: "Running",
      progress: 0,
      currentStage: "Queued",
      companiesProcessed: 0,
      companiesTotal: 12,
      qualified: 0,
      startedAt: "Just now",
      stageIndex: 0,
      agents: [],
    };

    researchRuns.unshift(run);

    return { ...run };
  },

  async advanceResearch(id) {
    const run = researchRuns.find(
      (item) => item.id === Number(id)
    );

    if (!run || run.status === "Completed") {
      return run ? { ...run } : null;
    }

    const stage = researchStages[run.stageIndex];

    if (!stage) return { ...run };

    run.currentStage = stage.name;
    run.progress = stage.progress;
    run.companiesProcessed = stage.companiesProcessed;
    run.qualified = stage.qualified;

    if (stage.name === "Completed") {
      run.status = "Completed";
    }

    run.stageIndex += 1;

    return { ...run };
  },
};
