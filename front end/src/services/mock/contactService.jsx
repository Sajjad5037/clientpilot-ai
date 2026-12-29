
import { mockContacts } from "../../data/contactsData";

let contacts = [...mockContacts];

export const contactService = {
  async getContacts() {
    return [...contacts];
  },

  async getContactById(id) {
    return (
      contacts.find((contact) => contact.id === Number(id)) || null
    );
  },

  async getContactStats() {
    return {
      total: contacts.length,
      decisionMakers: contacts.filter(
        (contact) => contact.decisionMaker
      ).length,
      verifiedEmails: contacts.filter(
        (contact) =>
          (contact.emailStatus || "").trim().toUpperCase() === "VERIFIED"
      ).length,
      companiesCovered: new Set(
        contacts.map((contact) => contact.companyId)
      ).size,
    };
  },
};
