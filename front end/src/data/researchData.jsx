
export const mockResearchRuns = [
  {
    id: 1,
    campaignId: 1,
    campaignName: "UK Education Campaign",
    name: "UK Education Prospect Research",
    status: "Completed",
    progress: 100,
    companiesProcessed: 18,
    companiesTotal: 18,
    qualified: 7,
    startedAt: "Today",
    agents: [
      {
        name: "Company Discovery",
        description: "Identified candidate education businesses.",
        status: "Completed",
      },
      {
        name: "Research Agent",
        description: "Collected company information and research evidence.",
        status: "Completed",
      },
      {
        name: "Opportunity Analysis",
        description: "Identified potential software requirements.",
        status: "Completed",
      },
      {
        name: "Qualification Agent",
        description: "Evaluated prospect suitability.",
        status: "Completed",
      },
    ],
  },
];

export const mockResearchFindings = [
  {
    id: 1,
    company: "Bright Future Academy",
    location: "London, UK",
    finding: "Potential requirement for online examination software.",
    category: "Potential opportunity",
    confidence: "Unverified",
  },
  {
    id: 2,
    company: "Excel Learning Centre",
    location: "Manchester, UK",
    finding: "Potential requirement for student progress tracking.",
    category: "Potential opportunity",
    confidence: "Unverified",
  },
  {
    id: 3,
    company: "Oxford Study Hub",
    location: "Oxford, UK",
    finding: "Further information is required to assess software needs.",
    category: "Research gap",
    confidence: "Unknown",
  },
];
