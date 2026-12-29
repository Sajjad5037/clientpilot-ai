
export const mockAgents = [
  {
    id: 1,
    name: "Company Discovery Agent",
    type: "Discovery",
    description: "Finds businesses matching campaign criteria.",
  },
  {
    id: 2,
    name: "Research Agent",
    type: "Research",
    description: "Investigates company websites and gathers evidence.",
  },
  {
    id: 3,
    name: "Qualification Agent",
    type: "Qualification",
    description: "Evaluates prospects and calculates opportunity scores.",
  },
  {
    id: 4,
    name: "Contact Discovery Agent",
    type: "Contact Discovery",
    description: "Identifies relevant decision-makers and contact details.",
  },
  {
    id: 5,
    name: "Outreach Agent",
    type: "Outreach",
    description: "Creates personalised outreach drafts for human review.",
  },
];

export const mockAgentRuns = [
  {
    id: "RUN-1048",
    agent: "Research Agent",
    task: "Research Bright Future Academy",
    status: "Completed",
    duration: "12.4 seconds",
    cost: "$0.012",
    time: "Today, 10:42 AM",
  },
  {
    id: "RUN-1047",
    agent: "Qualification Agent",
    task: "Evaluate Excel Learning Centre",
    status: "Completed",
    duration: "4.8 seconds",
    cost: "$0.006",
    time: "Today, 10:39 AM",
  },
  {
    id: "RUN-1046",
    agent: "Contact Discovery Agent",
    task: "Find decision-makers at Oxford Study Hub",
    status: "Completed",
    duration: "8.2 seconds",
    cost: "$0.018",
    time: "Today, 10:35 AM",
  },
  {
    id: "RUN-1045",
    agent: "Research Agent",
    task: "Research Premier Tuition Group",
    status: "Failed",
    duration: "15.1 seconds",
    cost: "$0.009",
    time: "Today, 10:30 AM",
  },
  {
    id: "RUN-1044",
    agent: "Outreach Agent",
    task: "Generate Bright Future Academy email",
    status: "Completed",
    duration: "5.6 seconds",
    cost: "$0.008",
    time: "Today, 10:25 AM",
  },
];

export const mockToolCalls = [
  {
    id: 1,
    tool: "Google Search",
    agent: "Company Discovery Agent",
    purpose: "Find UK education businesses",
    status: "Success",
  },
  {
    id: 2,
    tool: "Website Research",
    agent: "Research Agent",
    purpose: "Analyse company website",
    status: "Success",
  },
  {
    id: 3,
    tool: "OpenAI API",
    agent: "Qualification Agent",
    purpose: "Evaluate opportunity relevance",
    status: "Success",
  },
  {
    id: 4,
    tool: "Apollo API",
    agent: "Contact Discovery Agent",
    purpose: "Find business decision-makers",
    status: "Success",
  },
  {
    id: 5,
    tool: "OpenAI API",
    agent: "Research Agent",
    purpose: "Summarise company information",
    status: "Failed",
  },
];
