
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
  Target,
  ExternalLink,
  MessageSquare,
} from "lucide-react";

import { contactService } from "../../services/mock/contactService";

const ContactDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [contact, setContact] = useState(null);

  useEffect(() => {
    const loadContact = async () => {
      const data = await contactService.getContactById(id);
      setContact(data);
    };

    loadContact();
  }, [id]);

  if (!contact) {
    return (
      <div className="dashboard-panel">
        <h2>Contact not found</h2>

        <button
          className="secondary-button"
          onClick={() => navigate("/contacts")}
        >
          Back to Contacts
        </button>
      </div>
    );
  }

  const fullName = `${contact.firstName} ${contact.lastName}`;

  return (
    <div className="contact-details-page">

      {/* Back navigation */}

      <button
        className="back-button"
        onClick={() => navigate("/contacts")}
      >
        <ArrowLeft size={16} />
        Back to Contacts
      </button>

      {/* Contact heading */}

      <div className="contact-profile-header">
        <div className="contact-profile-identity">

          <div className="contact-profile-avatar">
            {contact.firstName[0]}
            {contact.lastName[0]}
          </div>

          <div>
            <h1>{fullName}</h1>
            <p>{contact.jobTitle}</p>

            <div className="contact-profile-meta">
              <span>
                <Building2 size={13} />
                {contact.company}
              </span>

              <span>
                <MapPin size={13} />
                {contact.location}
              </span>
            </div>
          </div>
        </div>

        <span className={`status-badge ${
          contact.emailStatus === "Verified"
            ? "status-qualified"
            : "status-researching"
        }`}>
          {contact.emailStatus} Email
        </span>
      </div>

      {/* Demonstration notice */}

      <div className="simulation-notice">
        <ShieldCheck size={16} />
        This is a demonstration contact profile. Contact information
        and verification statuses are simulated and have not been independently verified.
      </div>

      {/* Profile layout */}

      <div className="contact-profile-grid">

        {/* Contact information */}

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
                <small>{contact.emailStatus}</small>
              </div>
            </div>

            <div className="contact-information-item">
              <div className="contact-information-icon">
                <Phone size={17} />
              </div>

              <div>
                <span>Phone Number</span>
                <strong>{contact.phone || "Not available"}</strong>
              </div>
            </div>

            <div className="contact-information-item">
              <div className="contact-information-icon">
                <Briefcase size={17} />
              </div>

              <div>
                <span>Job Title</span>
                <strong>{contact.jobTitle}</strong>
              </div>
            </div>

            <div className="contact-information-item">
              <div className="contact-information-icon">
                <MapPin size={17} />
              </div>

              <div>
                <span>Location</span>
                <strong>{contact.location}</strong>
              </div>
            </div>

          </div>
        </div>

        {/* Company information */}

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
              <span>{contact.location}</span>
              <span>Company ID: {contact.companyId}</span>
            </div>

          </div>

          <div className="company-contact-role">
            <span>Contact classification</span>

            <strong>
              {contact.decisionMaker
                ? "Decision-maker"
                : "General contact"}
            </strong>
          </div>
        </div>

        {/* Data provenance */}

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
                <strong>{contact.emailStatus}</strong>
              </div>
            </div>

            <div className="contact-information-item">
              <div className="contact-information-icon">
                <Target size={17} />
              </div>

              <div>
                <span>Decision-maker</span>
                <strong>{contact.decisionMaker ? "Yes" : "No"}</strong>
              </div>
            </div>

          </div>
        </div>

        {/* Outreach history */}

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

      {/* Future action */}

      <div className="contact-profile-footer">
        <div>
          <strong>Ready to engage this contact?</strong>
          <p>
            The Outreach workspace will eventually allow you to
            prepare personalised messages for this decision-maker.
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
