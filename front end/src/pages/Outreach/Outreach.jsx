
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Mail,
  Clock,
  CheckCircle2,
  Send,
  Search,
  Eye,
  FileText,
} from "lucide-react";

import { outreachService } from "../../services/api/outreachService";

const Outreach = () => {
  const navigate = useNavigate();

  const [drafts, setDrafts] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    pendingApproval: 0,
    approved: 0,
    sent: 0,
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  useEffect(() => {
    const loadOutreach = async () => {
      try {
        const draftData = await outreachService.getDrafts();

        const formattedDrafts = draftData.map((draft) => ({
          id: draft.id,
          company: draft.company_name,
          contact: draft.contact_name,
          email: draft.contact_email,
          subject: draft.subject,
          body: draft.body,
          originalSubject: draft.original_subject,
          originalBody: draft.original_body,
          status: draft.status,
          createdAt: draft.created_at
            ? new Date(draft.created_at).toLocaleDateString()
            : "",
        }));

        setDrafts(formattedDrafts);

        setStats({
          total: formattedDrafts.length,
          pendingApproval: formattedDrafts.filter(
            (draft) =>
              draft.status === "Draft" ||
              draft.status === "Pending Approval"
          ).length,
          approved: formattedDrafts.filter(
            (draft) => draft.status === "Approved"
          ).length,
          sent: formattedDrafts.filter(
            (draft) => draft.status === "Sent"
          ).length,
        });
      } catch (error) {
        console.error("Failed to load outreach drafts:", error);
      }
    };

    loadOutreach();
  }, []);

  const filteredDrafts = useMemo(() => {
    return drafts.filter((draft) => {
      const searchText = search.toLowerCase();

      const matchesSearch = [
        draft.company,
        draft.contact,
        draft.subject,
      ]
        .join(" ")
        .toLowerCase()
        .includes(searchText);

      const matchesStatus =
        statusFilter === "All" ||
        draft.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [drafts, search, statusFilter]);

  return (
    <div className="outreach-page">

      <div className="page-heading">
        <div>
          <h1>Outreach</h1>
          <p>
            Prepare, review and manage personalised prospect communications.
          </p>
        </div>
      </div>

      <div className="contacts-stats-grid">

        <div className="stat-card">
          <div className="stat-card-icon"><Mail size={20} /></div>
          <span>Total Drafts</span>
          <strong>{stats.total}</strong>
        </div>

        <div className="stat-card">
          <div className="stat-card-icon"><Clock size={20} /></div>
          <span>Pending Approval</span>
          <strong>{stats.pendingApproval}</strong>
        </div>

        <div className="stat-card">
          <div className="stat-card-icon"><CheckCircle2 size={20} /></div>
          <span>Approved</span>
          <strong>{stats.approved}</strong>
        </div>

        <div className="stat-card">
          <div className="stat-card-icon"><Send size={20} /></div>
          <span>Sent</span>
          <strong>{stats.sent}</strong>
        </div>

      </div>

      <div className="dashboard-panel outreach-panel">

        <div className="contacts-toolbar">

          <div className="contacts-search">
            <Search size={17} />

            <input
              type="text"
              placeholder="Search companies, contacts or subjects..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="All">All statuses</option>
            <option value="Draft">Draft</option>
            <option value="Pending Approval">Pending Approval</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
            <option value="Sent">Sent</option>
          </select>

        </div>

        <div className="contacts-table-wrapper">

          <table className="companies-table">

            <thead>
              <tr>
                <th>COMPANY</th>
                <th>CONTACT</th>
                <th>EMAIL SUBJECT</th>
                <th>CREATED</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>

              {filteredDrafts.map((draft) => (

                <tr key={draft.id}>

                  <td>
                    <strong>{draft.company}</strong>
                  </td>

                  <td>{draft.contact}</td>

                  <td>{draft.subject}</td>

                  <td>{draft.createdAt}</td>

                  <td>
                    <span className={`status-badge ${
                      draft.status === "Approved" ||
                      draft.status === "Sent"
                        ? "status-qualified"
                        : draft.status === "Rejected"
                          ? "status-researching"
                          : ""
                    }`}>
                      {draft.status}
                    </span>
                  </td>

                  <td>
                    <button
                      className="contact-view-button"
                      onClick={() =>
                        navigate(`/outreach/${draft.id}`)
                      }
                    >
                      <Eye size={14} />
                      Review
                    </button>
                  </td>

                </tr>

              ))}

              {filteredDrafts.length === 0 && (
                <tr>
                  <td colSpan="6" className="empty-contacts">
                    No outreach drafts match your search.
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>

        <div className="contacts-footer">
          Showing {filteredDrafts.length} of {drafts.length} drafts
        </div>

      </div>

      <div className="dashboard-panel outreach-info-panel">
        <FileText size={20} color="#1eaa78" />

        <div>
          <strong>Human approval is required</strong>
          <p>
            AI-generated messages remain drafts until you review and
            explicitly approve them. No messages are sent automatically.
          </p>
        </div>
      </div>

    </div>
  );
};

export default Outreach;
