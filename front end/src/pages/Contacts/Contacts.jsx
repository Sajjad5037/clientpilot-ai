
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Users,
  Target,
  MailCheck,
  Building2,
  Search,
  Eye,
  Mail,
  Phone,
} from "lucide-react";

import { contactService } from "../../services/api/contactService";
import { outreachService } from "../../services/api/outreachService";
const Contacts = () => {
  const navigate = useNavigate();

  const [contacts, setContacts] = useState([]);
  const [generatingContactId, setGeneratingContactId] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    decisionMakers: 0,
    verifiedEmails: 0,
    manuallyVerifiedEmails: 0,
    companiesCovered: 0,
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  useEffect(() => {
  const loadContacts = async () => {
    try {
      const [contactsData, statsData] = await Promise.all([
        contactService.getContacts(),
        contactService.getContactStats(),
      ]);

      setContacts(contactsData);
      setStats(statsData);
    } catch (error) {
      console.error("Failed to load contacts:", error);
    }
  };

  loadContacts();
}, []);
const handleGenerateOutreach = async (contact) => {
  try {
    setGeneratingContactId(contact.id);

    const response = await outreachService.generateOutreach(
      contact.campaignId,
      contact.campaignCompanyId,
      contact.id
    );

    if (response.success) {
      alert("Outreach draft generated successfully!");
    }
  } catch (error) {
    console.error("Failed to generate outreach:", error);

    alert(
      error.response?.data?.detail ||
      "Failed to generate outreach draft. Please try again."
    );
  } finally {
    setGeneratingContactId(null);
  }
};

  const filteredContacts = useMemo(() => {
    return contacts.filter((contact) => {
      const searchText = search.toLowerCase();

      const matchesSearch = [
        contact.fullName,
        contact.jobTitle,
        contact.company,
        contact.email,
      ]
        .join(" ")
        .toLowerCase()
        .includes(searchText);

      const matchesStatus =
        statusFilter === "All" ||
        contact.emailStatus === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [contacts, search, statusFilter]);

  return (
    <div className="contacts-page">
      <div className="page-heading">
        <div>
          <h1>Contacts</h1>
          <p>
            Identify and manage decision-makers at your target companies.
          </p>
        </div>
      </div>

      <div className="contacts-stats-grid">
        <div className="stat-card">
          <div className="stat-card-icon"><Users size={20} /></div>
          <span>Total Contacts</span>
          <strong>{stats.total}</strong>
        </div>

        <div className="stat-card">
          <div className="stat-card-icon"><Target size={20} /></div>
          <span>Decision-Makers</span>
          <strong>{stats.decisionMakers}</strong>
        </div>

        <div className="stat-card">
          <div className="stat-card-icon"><MailCheck size={20} /></div>
          <span>Verified Emails</span>
          <strong>{stats.verifiedEmails}</strong>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon"><MailCheck size={20} /></div>
          <span>Manually Verified Emails</span>
          <strong>{stats.manuallyVerifiedEmails}</strong>
        </div>

        <div className="stat-card">
          <div className="stat-card-icon"><Building2 size={20} /></div>
          <span>Companies Covered</span>
          <strong>{stats.companiesCovered}</strong>
        </div>
      </div>

      <div className="dashboard-panel contacts-panel">
        <div className="contacts-toolbar">
          <div className="contacts-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search names, companies or job titles..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="All">All email statuses</option>
            <option value="VERIFIED">Verified</option>
            <option value="UNAVAILABLE">Unavailable</option>
          </select>
        </div>

        <div className="contacts-table-wrapper">
          <table className="companies-table">
            <thead>
              <tr>
                <th>CONTACT</th>
                <th>COMPANY</th>
                <th>EMAIL</th>
                <th>EMAIL STATUS</th>
                <th>SOURCE</th>
                <th>ROLE</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>
              {filteredContacts.map((contact) => (
                <tr key={contact.id}>
                  <td>
                    <div className="contact-identity">
                      <div className="contact-avatar">
                        {contact.firstName[0] || ""}
                        {contact.lastName[0] || ""}
                      </div>

                      <div>
                        <strong>
                          {contact.fullName}
                        </strong>
                        <span>{contact.jobTitle}</span>
                      </div>
                    </div>
                  </td>

                  <td>{contact.company}</td>

                  <td>
                    <span className="contact-email">
                      <Mail size={13} />
                      {contact.email || "Not available"}
                    </span>
                  </td>

                  <td>
                    <span className={`status-badge ${
                      ["VERIFIED", "MANUALLY VERIFIED"].includes(
                        (contact.emailStatus || "").toUpperCase()
                      )
                        ? "status-qualified"
                        : "status-researching"
                    }`}>
                      {contact.emailStatus || "Unavailable"}
                    </span>
                  </td>

                  <td>{contact.source}</td>

                  <td>
                    {contact.decisionMaker ? (
                      <span className="decision-maker-label">
                        <Target size={12} />
                        Decision-maker
                      </span>
                    ) : (
                      <span className="contact-secondary-label">
                        General contact
                      </span>
                    )}
                  </td>

                  <td>
                    <div className="contact-actions">
                      <button
                        className="contact-view-button"
                        onClick={() => navigate(`/contacts/${contact.id}`)}
                      >
                        <Eye size={14} />
                        View
                      </button>

                      <button
                        className="contact-view-button"
                        onClick={() => handleGenerateOutreach(contact)}
                        disabled={generatingContactId === contact.id}
                      >
                        <Mail size={14} />
                        {generatingContactId === contact.id
                          ? "Generating..."
                          : "Generate Outreach"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredContacts.length === 0 && (
                <tr>
                  <td colSpan="7" className="empty-contacts">
                    No contacts match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="contacts-footer">
          Showing {filteredContacts.length} of {contacts.length} contacts
        </div>
      </div>
    </div>
  );
};

export default Contacts;
