
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  ArrowLeft,
  Building2,
  User,
  Mail,
  Save,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { outreachService } from "../../services/api/outreachService";

const OutreachDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [draft, setDraft] = useState(null);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const loadDraft = async () => {
      const data = await outreachService.getDraftById(id);

      if (data) {
        setDraft(data);
        setSubject(data.subject);
        setBody(data.body);
      }
    };

    loadDraft();
  }, [id]);

  const saveDraft = async () => {
  try {
    setSaving(true);
    setMessage("");

    const response = await outreachService.updateDraft(id, {
      subject,
      body,
    });

    setDraft((prev) => ({
      ...prev,
      ...response.draft,
    }));

    setMessage("Draft saved successfully.");
  } catch (error) {
    console.error("Failed to save draft:", error);
    setMessage(
      error.response?.data?.detail ||
      "Failed to save draft. Please try again."
    );
  } finally {
    setSaving(false);
  }
};

const approveDraft = async () => {
  try {
    setMessage("");

    const response = await outreachService.updateDraft(id, {
      subject,
      body,
      status: "Approved",
    });

    setDraft((prev) => ({
      ...prev,
      ...response.draft,
    }));

    setMessage("Draft approved. It has not been sent.");
  } catch (error) {
    console.error("Failed to approve draft:", error);
    setMessage(
      error.response?.data?.detail ||
      "Failed to approve draft."
    );
  }
};
const sendEmail = async () => {
  try {
    setSending(true);
    setMessage("");

    const response = await outreachService.sendDraft(id);

    setDraft((prev) => ({
      ...prev,
      status: response.status,
    }));

    setMessage("Email sent successfully through Gmail.");

  } catch (error) {
    console.error("Failed to send outreach email:", error);

    setMessage(
      error.response?.data?.detail ||
      "Failed to send email. Please try again."
    );

  } finally {
    setSending(false);
  }
};

const rejectDraft = async () => {
  try {
    setMessage("");

    const response = await outreachService.updateDraft(id, {
      status: "Rejected",
    });

    setDraft((prev) => ({
      ...prev,
      ...response.draft,
    }));

    setMessage("Draft rejected.");
  } catch (error) {
    console.error("Failed to reject draft:", error);
    setMessage(
      error.response?.data?.detail ||
      "Failed to reject draft."
    );
  }
};

  if (!draft) {
    return (
      <div className="dashboard-panel">
        <h2>Outreach draft not found</h2>
        <button
          className="secondary-button"
          onClick={() => navigate("/outreach")}
        >
          Back to Outreach
        </button>
      </div>
    );
  }

  const isApproved = draft.status === "Approved";
  const isRejected = draft.status === "Rejected";
  const isSent = draft.status === "Sent";

  return (
    <div className="outreach-details-page">

      <button
        className="back-button"
        onClick={() => navigate("/outreach")}
      >
        <ArrowLeft size={16} />
        Back to Outreach
      </button>

      {/* Header */}

      <div className="outreach-detail-header">
        <div>
          <h1>Review Outreach Draft</h1>
          <p>
            Review and personalise the proposed message before approval.
          </p>
        </div>

        <span className={`status-badge ${
          isApproved || isSent
            ? "status-qualified"
            : isRejected
              ? "status-researching"
              : ""
        }`}>
          {draft.status}
        </span>
      </div>

      {/* Recipient information */}

      <div className="dashboard-panel outreach-recipient-panel">
        <div className="panel-heading">
          <div>
            <h3>Recipient Information</h3>
            <p>Who will receive this message?</p>
          </div>

          <User size={20} color="#1eaa78" />
        </div>

        <div className="outreach-recipient-grid">
          <div>
            <span>Contact</span>
            <strong>{draft.contact}</strong>
          </div>

          <div>
            <span>Email Address</span>
            <strong>{draft.email}</strong>
          </div>

          <div>
            <span>Company</span>
            <strong>
              <Building2 size={14} />
              {draft.company}
            </strong>
          </div>

          <div>
            <span>Campaign</span>
            <strong>{draft.campaign}</strong>
          </div>
        </div>
      </div>

      {/* Email editor */}

      <div className="dashboard-panel outreach-editor-panel">

        <div className="panel-heading">
          <div>
            <h3>Email Editor</h3>
            <p>Edit the AI-generated message before approving it.</p>
          </div>

          <Sparkles size={20} color="#1eaa78" />
        </div>

        <div className="outreach-editor-field">
          <label>Recipient</label>
          <input
            value={`${draft.contact} <${draft.email}>`}
            readOnly
          />
        </div>

        <div className="outreach-editor-field">
          <label>Subject</label>
          <input
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
            disabled={isApproved || isRejected || isSent}
          />
        </div>

        <div className="outreach-editor-field">
          <label>Email Message</label>
          <textarea
            rows={15}
            value={body}
            onChange={(event) => setBody(event.target.value)}
            disabled={isApproved || isRejected || isSent}
          />
        </div>

        <div className="outreach-editor-footer">
          <span>{body.length} characters</span>

          {!isApproved && !isRejected && !isSent && (
            <button
              className="contact-view-button"
              onClick={saveDraft}
              disabled={saving}
            >
              <Save size={14} />
              {saving ? "Saving..." : "Save Changes"}
            </button>
          )}
        </div>

        {message && (
          <div className="outreach-feedback">
            {message}
          </div>
        )}
      </div>

      {/* Approval controls */}

      <div className="dashboard-panel outreach-approval-panel">

        <div className="panel-heading">
          <div>
            <h3>Human Approval</h3>
            <p>
              You decide whether this message is ready for outreach.
            </p>
          </div>

          <ShieldCheck size={21} color="#1eaa78" />
        </div>

        {isApproved ? (
          <>
            <div className="approval-result approved-result">
              <CheckCircle2 size={19} />
              <div>
                <strong>Draft approved</strong>
                <p>
                  This draft is approved and ready to send.
                </p>
              </div>
            </div>

            <button
              className="approve-button"
              onClick={sendEmail}
              disabled={sending}
            >
              <Mail size={16} />
              {sending ? "Sending..." : "Send Email"}
            </button>
          </>
        ) : isRejected ? (
          <div className="approval-result rejected-result">
            <XCircle size={19} />
            <div>
              <strong>Draft rejected</strong>
              <p>
                This draft will not proceed to the sending stage.
              </p>
            </div>
          </div>
        ) : isSent ? (
          <div className="approval-result approved-result">
            <CheckCircle2 size={19} />
            <div>
              <strong>Email sent successfully</strong>
                <p>
                  This message has been sent through your connected Gmail account.
                </p>
            </div>
          </div>
        ) : (
          <div className="outreach-approval-actions">

            <button
              className="approve-button"
              onClick={approveDraft}
            >
              <CheckCircle2 size={16} />
              Approve Draft
            </button>

            <button
              className="reject-button"
              onClick={rejectDraft}
            >
              <XCircle size={16} />
              Reject Draft
            </button>

          </div>
        )}

        <p className="approval-disclaimer">
          <ShieldCheck size={13} />
          Emails are sent only when you explicitly select Send Email.
        </p>

      </div>

    </div>
  );
};

export default OutreachDetails;
