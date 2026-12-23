
import {
  dashboardStats,
  recentCompanies,
  agentActivities,
} from "../../data/dashboardData";

export const dashboardService = {
  async getStats() {
    return dashboardStats;
  },

  async getRecentCompanies() {
    return recentCompanies;
  },

  async getAgentActivities() {
    return agentActivities;
  },
};
