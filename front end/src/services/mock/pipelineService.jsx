
import { mockPipelineProspects } from "../../data/pipelineData";

let prospects = [...mockPipelineProspects];

export const pipelineService = {
  async getProspects() {
    return prospects.map((prospect) => ({ ...prospect }));
  },

  async getProspectById(id) {
    return (
      prospects.find((prospect) => prospect.id === Number(id)) || null
    );
  },

  async getPipelineStats() {
    return {
      total: prospects.length,
      active: prospects.filter(
        (prospect) => !["Won", "Lost"].includes(prospect.stage)
      ).length,
      won: prospects.filter(
        (prospect) => prospect.stage === "Won"
      ).length,
      lost: prospects.filter(
        (prospect) => prospect.stage === "Lost"
      ).length,
    };
  },

  async updateProspectStage(id, stage) {
    const index = prospects.findIndex(
      (prospect) => prospect.id === Number(id)
    );

    if (index === -1) return null;

    prospects[index] = {
      ...prospects[index],
      stage,
      lastActivity: "Just now",
    };

    return { ...prospects[index] };
  },
};
