
import { mockOutreachDrafts } from "../../data/outreachData";

let drafts = [...mockOutreachDrafts];

export const outreachService = {
  async getDrafts() {
    return drafts.map((draft) => ({ ...draft }));
  },

  async getDraftById(id) {
    return (
      drafts.find((draft) => draft.id === Number(id)) || null
    );
  },

  async getOutreachStats() {
    return {
      total: drafts.length,
      pendingApproval: drafts.filter(
        (draft) => draft.status === "Pending Approval"
      ).length,
      approved: drafts.filter(
        (draft) => draft.status === "Approved"
      ).length,
      sent: drafts.filter(
        (draft) => draft.status === "Sent"
      ).length,
    };
  },

  async updateDraft(id, updates) {
    const index = drafts.findIndex(
      (draft) => draft.id === Number(id)
    );

    if (index === -1) return null;

    drafts[index] = {
      ...drafts[index],
      ...updates,
    };

    return { ...drafts[index] };
  },

  async approveDraft(id) {
    return this.updateDraft(id, {
      status: "Approved",
    });
  },

  async rejectDraft(id) {
    return this.updateDraft(id, {
      status: "Rejected",
    });
  },
};
