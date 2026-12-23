
import { recentCompanies } from "../../data/dashboardData";

export const companyService = {
  async getCompanies() {
    return [...recentCompanies];
  },

  async getCompanyById(id) {
    return recentCompanies.find(
      (company) => company.id === Number(id)
    );
  },
};
