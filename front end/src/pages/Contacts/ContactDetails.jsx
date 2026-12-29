
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  ArrowLeft,
  User,
  Building2,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  ShieldCheck,
  Database,
  ExternalLink,
  MessageSquare,
  Globe,
} from "lucide-react";

import { contactService } from "../../services/api/contactService";

const ContactDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [contact, setContact] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadContact = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await contactService.getContactById(id);
        setContact(data);
      } catch (err) {
        console.error("Failed to load contact:", err);
        setError("Unable to load contact information.");
      } finally {
        setLoading(false);
      }
    };

    loadContact();
  }, [id]);

  if (loading) {
    return (
      <div className="dashboard-panel">
        <h2>Loading contact...</h2>
      </div>
    );
  }

  if (error || !contact) {
    return (
      <div className="dashboard-panel">
        <h2>{error || "Contact not found"}</h2>

        <button
          className="secondary-button"
          onClick={() => navigate("/contacts")}
        >
          Back to Contacts
        </button>
      </div>
    );
  }

  const fullName = contact.fullName;
  const initials = `${contact.firstName[0] || ""}${contact.lastName[0] || ""}`;
  const emailVerified = contact.emailStatus === "VERIFIED";

  return (
    <div className="contact-details-page">

      <button
        className="back-button"
        onClick={() => navigate("/contacts")}
      >
        <ArrowLeft size={16} />
        Back to Contacts
      </button>

      <div className="contact-profile-header">
        <div className="contact-profile-identity">

          <div className="contact-profile-avatar">
            {initials}
          </div>

          <div>
            <h1>{fullName}</h1>
            <p>{contact.jobTitle || "Job title unavailable"}</p>

            <div className="contact-profile-meta">
              <span>
                <Building2 size={13} />
                {contact.company || "Company unavailable"}
              </span>

              <span>
                <MapPin size={13} />
                {contact.location || "Location unavailable"}
              </span>
            </div>
          </div>
        </div>

        <span className={`status-badge ${
          emailVerified
            ? "status-qualified"
            : "status-researching"
        }`}>
          {emailVerified ? "Verified Email" : "Email Unavailable"}
        </span>
      </div>

      <div className="contact-profile-grid">

        {/* Contact Information */}

        <div className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <h3>Contact Information</h3>
              <p>Professional and communication details</p>
            </div>

            <User size={20} color="#1eaa78" />
          </div>

          <div className="contact-information-list">

            <div className="contact-information-item">
              <div className="contact-information-icon">
                <Mail size={17} />
              </div>

              <div>
                <span>Email Address</span>
                <strong>{contact.email || "Not available"}</strong>
                <small>
                  {emailVerified ? "Verified" : "Unavailable"}
                </small>
              </div>
            </div>

            <div className="contact-information-item">
              <div className="contact-information-icon">
                <Phone size={17} />
              </div>

              <div>
                <span>Phone Number</span>
                <strong>Not available</strong>
              </div>
            </div>

            <div className="contact-information-item">
              <div className="contact-information-icon">
                <Briefcase size={17} />
              </div>

              <div>
                <span>Job Title</span>
                <strong>{contact.jobTitle || "Not available"}</strong>
              </div>
            </div>

            <div className="contact-information-item">
              <div className="contact-information-icon">
                <MapPin size={17} />
              </div>

              <div>
                <span>Location</span>
                <strong>{contact.location || "Not available"}</strong>
              </div>
            </div>

            <div className="contact-information-item">
              <div className="contact-information-icon">

              </div>

              <div>
                <span>LinkedIn Profile</span>
                {contact.linkedinUrl ? (
                  <a
                    href={contact.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View LinkedIn Profile
                  </a>
                ) : (
                  <strong>Not available</strong>
                )}
              </div>
            </div>

          </div>
        </div>

        {/* Company Information */}

        <div className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <h3>Associated Company</h3>
              <p>Organisation this contact belongs to</p>
            </div>

            <Building2 size={20} color="#1eaa78" />
          </div>

          <div className="associated-company-card">

            <div className="associated-company-icon">
              <Building2 size={22} />
            </div>

            <div>
              <strong>{contact.company}</strong>
              <span>{contact.location || "Location unavailable"}</span>
              <span>Company ID: {contact.companyId}</span>
            </div>

          </div>

          <div className="contact-information-item">
            <div className="contact-information-icon">
              <Globe size={17} />
            </div>

            <div>
              <span>Company Website</span>
              {contact.website ? (
                <a
                  href={contact.website}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Visit Website
                </a>
              ) : (
                <strong>Not available</strong>
              )}
            </div>
          </div>

          <div className="company-contact-role">
            <span>Contact classification</span>
            <strong>Not classified</strong>
          </div>
        </div>

        {/* Data Provenance */}

        <div className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <h3>Data Source & Verification</h3>
              <p>Origin and reliability of contact information</p>
            </div>

            <Database size={20} color="#1eaa78" />
          </div>

          <div className="contact-information-list">

            <div className="contact-information-item">
              <div className="contact-information-icon">
                <Database size={17} />
              </div>

              <div>
                <span>Data Provider</span>
                <strong>{contact.source}</strong>
              </div>
            </div>

            <div className="contact-information-item">
              <div className="contact-information-icon">
                <ShieldCheck size={17} />
              </div>

              <div>
                <span>Email Verification</span>
                <strong>
                  {emailVerified ? "Verified" : "Unavailable"}
                </strong>
              </div>
            </div>

            <div className="contact-information-item">
              <div className="contact-information-icon">
                <Building2 size={17} />
              </div>

              <div>
                <span>Campaign ID</span>
                <strong>{contact.campaignId}</strong>
              </div>
            </div>

          </div>
        </div>

        {/* Outreach History */}

        <div className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <h3>Outreach History</h3>
              <p>Communication activity for this contact</p>
            </div>

            <MessageSquare size={20} color="#1eaa78" />
          </div>

          <div className="contact-empty-history">
            <MessageSquare size={25} />

            <strong>No outreach activity yet</strong>

            <p>
              Outreach drafts and communication history will
              appear here once this contact enters the outreach workflow.
            </p>
          </div>
        </div>

      </div>

      <div className="contact-profile-footer">
        <div>
          <strong>Ready to engage this contact?</strong>
          <p>
            The Outreach workspace will eventually allow you to
            prepare personalised messages for this contact.
          </p>
        </div>

        <button
          className="contact-view-button"
          onClick={() => navigate("/outreach")}
        >
          Go to Outreach
          <ExternalLink size={14} />
        </button>
      </div>

    </div>
  );
};

export default ContactDetails;
