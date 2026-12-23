
export const dashboardStats = [
  {
    title: "Companies Discovered",
    value: 248,
    change: "+18.5%",
    description: "Compared to last month",
    icon: "business",
  },
  {
    title: "Qualified Opportunities",
    value: 64,
    change: "+12.8%",
    description: "Potential client matches",
    icon: "target",
  },
  {
    title: "Decision Makers",
    value: 137,
    change: "+9.2%",
    description: "Contacts identified",
    icon: "people",
  },
  {
    title: "Pending Outreach",
    value: 23,
    change: "8 awaiting review",
    description: "Drafts requiring approval",
    icon: "mail",
  },
];


export const recentCompanies = [
  {
    id: 1,
    name: "Bright Future Academy",
    location: "London, UK",
    industry: "Education",
    score: 94,
    status: "Qualified",
    website: "https://example.com/bright-future",
    description: "A fictional private education provider used to demonstrate ClientPilot's research workflow.",
    companySize: "Unknown",
    services: ["Private tuition", "Exam preparation"],
    campaign: "UK Education Campaign",

    scoreBreakdown: [
      { criterion: "Industry relevance", score: 20, maximum: 20 },
      { criterion: "Business suitability", score: 14, maximum: 15 },
      { criterion: "Potential software need", score: 27, maximum: 30 },
      { criterion: "Service compatibility", score: 19, maximum: 20 },
      { criterion: "Contact accessibility", score: 14, maximum: 15 },
    ],

    evidence: [
      {
        id: 1,
        title: "Company website",
        detail: "Demonstration source only. No real company information has been verified.",
        source: "https://example.com/bright-future",
        type: "Simulated",
      },
      {
        id: 2,
        title: "Potential assessment opportunity",
        detail: "An online assessment platform is a hypothetical opportunity, not a confirmed company requirement.",
        source: null,
        type: "AI hypothesis",
      },
    ],

    opportunities: [
      {
        title: "Online examination platform",
        description: "A possible opportunity to provide online examinations and automated assessment.",
        confidence: "Unverified",
      },
      {
        title: "Student progress tracking",
        description: "A possible opportunity for a student performance and reporting dashboard.",
        confidence: "Unverified",
      },
    ],

    recommendedProject: "Gem Kids Academy",
  },

  {
    id: 2,
    name: "Excel Learning Centre",
    location: "Manchester, UK",
    industry: "Tutoring",
    score: 88,
    status: "Qualified",
    website: null,
    description: "Fictional tutoring business for frontend demonstration.",
    companySize: "Unknown",
    services: ["Tutoring"],
    campaign: "UK Education Campaign",
    scoreBreakdown: [],
    evidence: [],
    opportunities: [],
    recommendedProject: "Gem Kids Academy",
  },

  {
    id: 3,
    name: "Oxford Study Hub",
    location: "Oxford, UK",
    industry: "Education",
    score: 76,
    status: "Researching",
    website: null,
    description: "Fictional education business for frontend demonstration.",
    companySize: "Unknown",
    services: ["Education"],
    campaign: "UK Education Campaign",
    scoreBreakdown: [],
    evidence: [],
    opportunities: [],
    recommendedProject: "Gem Kids Academy",
  },

  {
    id: 4,
    name: "Premier Tuition Group",
    location: "Birmingham, UK",
    industry: "Tutoring",
    score: 69,
    status: "New",
    website: null,
    description: "Fictional tutoring business for frontend demonstration.",
    companySize: "Unknown",
    services: ["Tutoring"],
    campaign: "UK Education Campaign",
    scoreBreakdown: [],
    evidence: [],
    opportunities: [],
    recommendedProject: "Gem Kids Academy",
  },
];


export const agentActivities = [
  {
    id: 1,
    agent: "Research Agent",
    task: "Analysing company websites",
    status: "Running",
    time: "2 minutes ago",
  },
  {
    id: 2,
    agent: "Qualification Agent",
    task: "Scoring new opportunities",
    status: "Completed",
    time: "8 minutes ago",
  },
  {
    id: 3,
    agent: "Contact Agent",
    task: "Identifying decision makers",
    status: "Completed",
    time: "15 minutes ago",
  },
];
