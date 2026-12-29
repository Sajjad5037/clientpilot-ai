
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { opportunityService } from "../../services/api/opportunityService";
import { qualificationService } from "../../services/api/qualificationService";
import {
  ArrowLeft,
  Building2,
  MapPin,
  Globe,
  BriefcaseBusiness,
  CalendarDays,
  Search,
  ExternalLink,
  FileText,
} from "lucide-react";
import { researchService } from "../../services/api/researchService";
import { companyService } from "../../services/api/companyService";
import { useCampaign } from "../../context/CampaignContext";
import { contactService } from "../../services/api/contactService";
const CompanyDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { selectedCampaignId } = useCampaign();

  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [research, setResearch] = useState(null);
  const [researchLoading, setResearchLoading] = useState(false);
  const [researchError, setResearchError] = useState("");
  const [researchRunning, setResearchRunning] = useState(false);
  const [opportunity, setOpportunity] = useState(null);
  const [opportunityLoading, setOpportunityLoading] = useState(false);
  const [opportunityError, setOpportunityError] = useState("");
  const [opportunityRunning, setOpportunityRunning] = useState(false);
  const [eligibilityUpdating, setEligibilityUpdating] = useState(false);
  const [eligibilityError, setEligibilityError] = useState("");
  const [eligibilityMessage, setEligibilityMessage] = useState("");
  const [ineligibilityReason, setIneligibilityReason] = useState("");
  const [qualification, setQualification] = useState(null);
  const [qualificationLoading, setQualificationLoading] = useState(false);
  const [qualificationError, setQualificationError] = useState("");
  const [qualificationRunning, setQualificationRunning] = useState(false);
  const [contactDiscoveryRunning, setContactDiscoveryRunning] = useState(false);
  const [contactDiscoveryError, setContactDiscoveryError] = useState("");
  const [contactDiscoveryResult, setContactDiscoveryResult] = useState(null);
  useEffect(() => {
    const loadExistingContact = async () => {
      if (
        !selectedCampaignId ||
        selectedCampaignId === "all" ||
        !id
      ) {
        setContactDiscoveryResult(null);
        return;
      }

      try {
        const contacts = await contactService.getContacts(
          selectedCampaignId
        );

        const existingContact = contacts.find(
          (contact) => String(contact.companyId) === String(id)
        );

        if (existingContact) {
          setContactDiscoveryResult({
            full_name: existingContact.fullName,
            job_title: existingContact.jobTitle,
            email: existingContact.email,
            email_status: existingContact.emailStatus,
            linkedin_url: existingContact.linkedinUrl,
          });
        } else {
          setContactDiscoveryResult(null);
        }
      } catch (error) {
        console.error("Failed to load existing contact:", error);
      }
    };

    loadExistingContact();
  }, [selectedCampaignId, id]);


const handleRunResearch = async () => {
  try {
    setResearchRunning(true);
    setResearchError("");

    await researchService.runCompanyResearch(
      selectedCampaignId,
      id
    );

    const updatedResearch = await researchService.getCompanyResearch(
      selectedCampaignId,
      id
    );

    setResearch(updatedResearch);
  } catch (error) {
    console.error("Failed to run company research:", error);
    setResearchError(
      "Unable to run company research. Please try again."
    );
  } finally {
    setResearchRunning(false);
  }
};

const loadOpportunityAnalysis = async () => {
  if (!selectedCampaignId || selectedCampaignId === "all" || !id) {
    setOpportunity(null);
    return;
  }

  try {
    setOpportunityLoading(true);
    setOpportunityError("");

    const data = await opportunityService.getCompanyOpportunities(
      selectedCampaignId,
      id
    );

    setOpportunity(data);
  } catch (error) {
    if (error.response?.status === 404) {
      setOpportunity(null);
    } else {
      console.error("Failed to load opportunity analysis:", error);
      setOpportunityError("Unable to load opportunity analysis.");
    }
  } finally {
    setOpportunityLoading(false);
  }
};

const loadQualificationAssessment = async () => {
  if (!selectedCampaignId || selectedCampaignId === "all" || !id) {
    setQualification(null);
    return;
  }

  try {
    setQualificationLoading(true);
    setQualificationError("");

    const data = await qualificationService.getCompanyQualification(
      selectedCampaignId,
      id
    );

    setQualification(data.assessment || null);
  } catch (error) {
    if (error.response?.status === 404) {
      setQualification(null);
    } else {
      console.error("Failed to load qualification assessment:", error);
      setQualificationError("Unable to load qualification assessment.");
    }
  } finally {
    setQualificationLoading(false);
  }
};

const handleRunOpportunityAnalysis = async () => {
  try {
    setOpportunityRunning(true);
    setOpportunityError("");

    const result = await opportunityService.runOpportunityAnalysis(
      selectedCampaignId,
      id
    );

    setOpportunity(result);
  } catch (error) {
    console.error("Failed to run opportunity analysis:", error);
    setOpportunityError(
      "Unable to run opportunity analysis. Please try again."
    );
  } finally {
    setOpportunityRunning(false);
  }
};

const handleRunQualification = async () => {
  try {
    setQualificationRunning(true);
    setQualificationError("");

    const result = await qualificationService.runQualificationAssessment(
      selectedCampaignId,
      id
    );

    setQualification(result.assessment || null);
  } catch (error) {
    console.error("Failed to run qualification assessment:", error);
    setQualificationError(
      error.response?.data?.detail ||
      "Unable to run qualification assessment. Please try again."
    );
  } finally {
    setQualificationRunning(false);
  }
};
const handleRunContactDiscovery = async () => {
  try {
    setContactDiscoveryRunning(true);
    setContactDiscoveryError("");
    setContactDiscoveryResult(null);

    const result =
      qualification?.recommendation === "Further Investigation Required"
        ? await contactService.testContactDiscovery(selectedCampaignId, id)
        : await contactService.runContactDiscovery(selectedCampaignId, id);

    setContactDiscoveryResult(result);
  } catch (error) {
    console.error("Failed to run Contact Discovery:", error);

    setContactDiscoveryError(
      error.response?.data?.detail ||
      "Unable to run Contact Discovery. Please try again."
    );
  } finally {
    setContactDiscoveryRunning(false);
  }
};

const handleUpdateEligibility = async (
  eligibilityStatus,
  ineligibilityReason = null
) => {
  try {
    console.log("Eligibility button clicked");
    setEligibilityUpdating(true);
    setEligibilityError("");
    setEligibilityMessage("");

    console.log("Sending eligibility update:", {
      selectedCampaignId,
      id,
      eligibilityStatus,
      ineligibilityReason,
    });

    await companyService.updateCompanyEligibility(
      selectedCampaignId,
      id,
      eligibilityStatus,
      ineligibilityReason
    );

    setCompany((previous) => ({
      ...previous,
      eligibilityStatus,
      ineligibilityReason:
        eligibilityStatus === "Ineligible"
          ? ineligibilityReason
          : null,
    }));

    setEligibilityMessage("Company eligibility updated successfully.");
  } catch (error) {
    console.error("Failed to update company eligibility:", error);
    setEligibilityError("Unable to update company eligibility. Please try again.");
  } finally {
    setEligibilityUpdating(false);
  }
};


  useEffect(() => {
  loadOpportunityAnalysis();
}, [id, selectedCampaignId]);
  useEffect(() => {
  loadQualificationAssessment();
}, [id, selectedCampaignId]);


useEffect(() => {
    const loadCompany = async () => {
      if (!selectedCampaignId || selectedCampaignId === "all") {
        setCompany(null);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);

        const data = await companyService.getCompanyById(
          id,
          selectedCampaignId
        );

        setCompany(data);
      } catch (error) {
        console.error("Failed to load company details:", error);
        setCompany(null);
      } finally {
        setLoading(false);
      }
    };

    loadCompany();
  }, [id, selectedCampaignId]);
  useEffect(() => {
  const loadResearch = async () => {
    if (!selectedCampaignId || selectedCampaignId === "all" || !id) {
      setResearch(null);
      return;
    }

    try {
      setResearchLoading(true);
      setResearchError("");

      const data = await researchService.getCompanyResearch(
        selectedCampaignId,
        id
      );

      setResearch(data);
    } catch (error) {
      if (error.response?.status === 404) {
        setResearch(null);
      } else {
        console.error("Failed to load company research:", error);
        setResearchError("Unable to load company research.");
      }
    } finally {
      setResearchLoading(false);
    }
  };

  loadResearch();
}, [id, selectedCampaignId]);
  if (loading) {
    return (
      <div className="dashboard-panel">
        <p>Loading company details...</p>
      </div>
    );
  }

  if (!company) {
    return (
      <div className="dashboard-panel">
        <h2>Company not found</h2>
        <p>
          Select the relevant campaign and try opening this company again.
        </p>
        <button
          className="secondary-button"
          onClick={() => navigate("/companies")}
        >
          Back to Companies
        </button>
      </div>
    );
  }

  return (
    <div className="company-details-page">
      <button
        className="back-button"
        onClick={() => navigate("/companies")}
      >
        <ArrowLeft size={16} />
        Back to Companies
      </button>

      {/* Company Header */}
      <div className="company-profile-header">
        <div className="company-profile-main">
          <div className="company-profile-icon">
            <Building2 size={27} />
          </div>

          <div>
            <h1>{company.name}</h1>

            <div className="company-profile-meta">
              <span>
                <MapPin size={14} />
                {company.location || "Location unavailable"}
              </span>

              <span>
                <BriefcaseBusiness size={14} />
                {company.industry || "Industry unavailable"}
              </span>
            </div>
          </div>
        </div>

        <span className="status-badge">
          {company.status || "New"}
        </span>
      </div>

      <div className="company-profile-grid">
        {/* Company Overview */}
        <div className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <h3>Company Overview</h3>
              <p>Company information from the database</p>
            </div>
            <Building2 size={20} />
          </div>

          <p>
            {company.description ||
              "No company description is available yet."}
          </p>
        </div>

        {/* Company Information */}
        <div className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <h3>Company Information</h3>
              <p>Available company details</p>
            </div>
          </div>

          <div className="company-information-list">
            <div>
              <span>Company name</span>
              <strong>{company.name}</strong>
            </div>

            <div>
              <span>Industry</span>
              <strong>{company.industry || "Not available"}</strong>
            </div>

            <div>
              <span>Location</span>
              <strong>{company.location || "Not available"}</strong>
            </div>

            <div>
              <span>Domain</span>
              <strong>{company.domain || "Not available"}</strong>
            </div>

            <div>
              <span>Website</span>
              {company.website ? (
                <a
                  href={company.website}
                  target="_blank"
                  rel="noreferrer"
                >
                  Visit website <ExternalLink size={12} />
                </a>
              ) : (
                <strong>Not available</strong>
              )}
            </div>
          </div>
        </div>

        {/* Campaign Status */}
        <div className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <h3>Campaign Status</h3>
              <p>Current company processing status</p>
            </div>
            <CalendarDays size={20} />
          </div>

          <div className="company-information-list">
            <div>
              <span>Discovery status</span>
              <strong>
                {company.discoveryStatus || "Not available"}
              </strong>
            </div>

            <div>
              <span>Qualification status</span>
              <strong>
                {company.qualificationStatus || "Not evaluated"}
              </strong>
            </div>

            <div>
              <span>Qualification score</span>
              <strong>
                {company.score != null
                  ? `${company.score}/100`
                  : "Not evaluated"}
              </strong>
            </div>
            <div>
              <span>Discovered on</span>
              <strong>
                {company.discoveredAt
                  ? new Date(company.discoveredAt).toLocaleDateString()
                  : "Not available"}
              </strong>
            </div>
            <div>
              <span>Eligibility status</span>
              <strong>{company.eligibilityStatus || "Pending"}</strong>
            </div>

            {company.eligibilityStatus === "Ineligible" && (
              <div>
                <span>Ineligibility reason</span>
                <strong>{company.ineligibilityReason || "No reason provided"}</strong>
              </div>
            )}
          </div>
        </div>
        {/* Company Eligibility */}
<div className="dashboard-panel">
  <div className="panel-heading">
    <div>
      <h3>Company Eligibility</h3>
      <p>Manually manage this company's eligibility for prospecting</p>
    </div>
  </div>

  {company.eligibilityStatus !== "Ineligible" ? (
    <>
      <textarea
        value={ineligibilityReason}
        onChange={(e) => setIneligibilityReason(e.target.value)}
        placeholder="Enter the reason for marking this company ineligible..."
        rows={3}
        className="form-textarea"
      />

      <button
        className="btn btn-danger"
        disabled={eligibilityUpdating || !ineligibilityReason.trim()}
        onClick={() =>
          handleUpdateEligibility(
            "Ineligible",
            ineligibilityReason.trim()
          )
        }
      >
        {eligibilityUpdating ? "Updating..." : "Mark as Ineligible"}
      </button>
    </>
  ) : (
    <button
      className="btn btn-secondary"
      disabled={eligibilityUpdating}
      onClick={() => handleUpdateEligibility("Eligible")}
    >
      {eligibilityUpdating ? "Updating..." : "Restore Eligibility"}
    </button>
  )}

  {eligibilityError && (
    <p className="error-message">{eligibilityError}</p>
  )}

  {eligibilityMessage && (
    <p className="success-message">{eligibilityMessage}</p>
  )}
</div>

        {/* AI Company Research */}
        <div className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <h3>AI Company Research</h3>
              <p>Research agent results</p>
            </div>

            <button
              className="primary-button"
              onClick={handleRunResearch}
              disabled={
                company.eligibilityStatus === "Ineligible" ||
                researchRunning ||
                researchLoading
              }
            >
              <Search size={16} />
              {researchRunning ? "Researching..." : "Run Research"}
            </button>
          </div>

          {researchLoading ? (
            <p className="empty-message">
              Loading company research...
            </p>
          ) : researchError ? (
            <p className="empty-message">{researchError}</p>
          ) : research ? (
            <>
              <div className="company-information-list">
                <div>
                  <span>Research status</span>
                  <strong>{research.research_status}</strong>
                </div>

                <div>
                  <span>Last updated</span>
                  <strong>
                    {research.updated_at
                      ? new Date(research.updated_at).toLocaleDateString()
                      : "Not available"}
                  </strong>
                </div>
              </div>

              <p>{research.research_summary}</p>
            </>
          ) : (
            <p className="empty-message">
              Company research has not been completed yet.
              Run the Research Agent to generate a company profile,
              findings and supporting evidence.
            </p>
          )}
        </div>
        {/* Research Profile */}
        {research?.profile && (
          <div className="dashboard-panel">
            <div className="panel-heading">
              <div>
                <h3>Company Research Profile</h3>
                <p>Business information identified by the Research Agent</p>
              </div>
              <Building2 size={20} />
            </div>

            <div className="company-information-list">
              <div>
                <span>Business Summary</span>
                <p>{research.profile.business_summary || "Not available"}</p>
              </div>

              <div>
                <span>Services Offered</span>
                <ul>
                  {(research.profile.services || []).map((service, index) => (
                    <li key={index}>{service}</li>
                  ))}
                </ul>
              </div>

              <div>
                <span>Target Audience</span>
                <p>{research.profile.target_audience || "Not available"}</p>
              </div>

              <div>
                <span>Programmes</span>
                <ul>
                  {(research.profile.programmes || []).map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              </div>

              <div>
                <span>Delivery Model</span>
                <p>{research.profile.delivery_model || "Not available"}</p>
              </div>

              <div>
                <span>Geography</span>
                <p>{research.profile.geography || "Not available"}</p>
              </div>
            </div>
          </div>
        )}

{/* Research Findings */}
{research?.findings?.length > 0 && (
  <div className="dashboard-panel">
    <div className="panel-heading">
      <div>
        <h3>Research Findings</h3>
        <p>Insights and opportunities identified by the Research Agent</p>
      </div>
      <FileText size={20} />
    </div>

    <div className="research-findings-list">

{research.findings.map((finding, index) => (
  <div className="research-finding" key={index}>

    {/* Column 1: Finding type */}
    <div className="finding-meta">
      <span className="finding-type">
        {finding.finding_type}
      </span>

      <span className="finding-classification">
        {finding.classification}
      </span>
    </div>

    {/* Column 2: Finding details */}
    <div className="finding-content">
      <h4>{finding.title}</h4>
      <p>{finding.description}</p>
    </div>

    {/* Column 3: Related services */}
    {finding.related_campaign_services?.length > 0 && (
      <div className="finding-services">
        <strong>Related campaign services</strong>

        <ul>
          {finding.related_campaign_services.map(
            (service, serviceIndex) => (
              <li key={serviceIndex}>{service}</li>
            )
          )}
        </ul>
      </div>
    )}

  </div>
))}

    </div>
  </div>
)}

{/* Research Evidence */}
{research?.evidence?.length > 0 && (
  <div className="dashboard-panel">
    <div className="panel-heading">
      <div>
        <h3>Supporting Evidence</h3>
        <p>Information collected from company website pages</p>
      </div>
      <FileText size={20} />
    </div>

    <div className="research-evidence-list">
      {research.evidence.map((item, index) => (
        <div className="research-evidence" key={index}>
          <div className="evidence-header">
            <span>{item.classification}</span>
            <span>
              Confidence: {Math.round(item.confidence * 100)}%
            </span>
          </div>

          <p>{item.supporting_excerpt}</p>

          <a
            href={item.source_url}
            target="_blank"
            rel="noreferrer"
          >
            View source <ExternalLink size={12} />
          </a>
        </div>
      ))}
    </div>
  </div>
)}



        {/* Opportunity Analysis */}
        <div className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <h3>Opportunity Analysis</h3>
              <p>Potential software opportunities</p>
            </div>

            <button
              onClick={handleRunOpportunityAnalysis}
              disabled={
                company.eligibilityStatus === "Ineligible" ||
                opportunityRunning ||
                opportunityLoading ||
                researchLoading ||
                !research
              }
            >
              {opportunityRunning
                ? "Analyzing..."
                : "Run Analysis"}
            </button>
          </div>

          {opportunityRunning && (
            <p className="empty-message">
              Analyzing company opportunities...
            </p>
          )}

          {opportunityError && (
            <p className="error-message">{opportunityError}</p>
          )}

          {!opportunity && !opportunityLoading && !opportunityRunning && (
            <p className="empty-message">
              No opportunity analysis available yet. Run the analysis to identify
              potential opportunities.
            </p>
          )}
          {opportunity && (
            <div className="opportunity-results">
              <h4>
                {opportunity.outcome.replaceAll("_", " ")}
              </h4>

              <p>{opportunity.analysis_summary}</p>

              {opportunity.opportunities?.length > 0 ? (
                opportunity.opportunities.map((item, index) => (
                  <div key={index} className="opportunity-item">
                    <h4>{item.title}</h4>
                    <p>
                      <strong>Portfolio Project:</strong> {item.portfolio_project}
                    </p>

                    <p><strong>Company Need:</strong> {item.company_need}</p>
                    <p><strong>Description:</strong> {item.description}</p>
                    <p><strong>Relevant Capability:</strong> {item.relevant_capability}</p>
                    <p><strong>Proposed Solution:</strong> {item.proposed_solution}</p>
                    <p><strong>Reasoning:</strong> {item.reasoning}</p>

                    <p>
                      <strong>Confidence:</strong>{" "}
                      {Math.round(item.confidence * 100)}%
                    </p>
                    {item.supporting_evidence_indices?.length > 0 && (
                      <div className="supporting-evidence">
                        <strong>Supporting Evidence:</strong>

                        {item.supporting_evidence_indices.map((evidenceIndex) => {
                          const evidence = research?.evidence?.[evidenceIndex];

                          if (!evidence) return null;

                          return (
                            <div key={evidenceIndex} className="evidence-item">
                              <p>{evidence.supporting_excerpt}</p>

                              <p>
                                <strong>Source:</strong>{" "}
                                <a
                                  href={evidence.source_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  {evidence.page_title}
                                </a>
                              </p>

                              <p>
                                {evidence.classification} |{" "}
                                {Math.round(evidence.confidence * 100)}% evidence confidence
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <p>No convincing opportunities were identified.</p>
              )}
            </div>
          )}
        </div>

        {/* Qualification Assessment */}
        <div className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <h3>Qualification Assessment</h3>
              <p>Commercial qualification by the Qualification Agent</p>
            </div>

            <button
              className="primary-button"
              onClick={handleRunQualification}
              disabled={
                company.eligibilityStatus === "Ineligible" ||
                qualificationRunning ||
                qualificationLoading ||
                researchLoading ||
                opportunityLoading ||
                !research ||
                !opportunity
              }
            >
              {qualificationRunning
                ? "Assessing..."
                : "Run Qualification"}
            </button>
          </div>

          {qualificationLoading ? (
            <p className="empty-message">
              Loading qualification assessment...
            </p>
          ) : qualificationError ? (
            <p className="error-message">{qualificationError}</p>
          ) : qualification ? (
            <div className="qualification-results">
              <h4 className="qualification-recommendation">
                {qualification.recommendation}
              </h4>

              <h2 className="qualification-score">
                {qualification.qualification_score}/100
              </h2>

              <p className="qualification-summary">
                {qualification.assessment_summary}
              </p>

              <div className="qualification-breakdown">
                <h4>Scoring Breakdown</h4>

                <div className="qualification-score-row">
                  <span>Target Alignment</span>
                  <strong>{qualification.target_alignment_score}/20</strong>
                </div>

                <div className="qualification-score-row">
                  <span>Opportunity Relevance</span>
                  <strong>{qualification.opportunity_relevance_score}/25</strong>
                </div>

                <div className="qualification-score-row">
                  <span>Evidence Strength</span>
                  <strong>{qualification.evidence_strength_score}/25</strong>
                </div>

                <div className="qualification-score-row">
                  <span>Commercial Potential</span>
                  <strong>{qualification.commercial_potential_score}/20</strong>
                </div>

                <div className="qualification-score-row">
                  <span>Delivery Feasibility</span>
                  <strong>{qualification.delivery_feasibility_score}/10</strong>
                </div>
              </div>
              <div className="qualification-reasoning">
                <h4>Assessment Reasoning</h4>

                <div>
                  <h5>Commercial Potential</h5>
                  <p>{qualification.commercial_potential}</p>
                </div>

                <div>
                  <h5>Relevance Reasoning</h5>
                  <p>{qualification.relevance_reasoning}</p>
                </div>

                <div>
                  <h5>Evidence Strength</h5>
                  <p>{qualification.evidence_strength}</p>
                </div>

                <div>
                  <h5>Feasibility Assessment</h5>
                  <p>{qualification.feasibility_assessment}</p>
                </div>
              </div>

              {qualification.assessment_warnings?.length > 0 && (
                <div className="qualification-warnings">
                  <h4>Assessment Warnings</h4>
                  <ul>
                    {qualification.assessment_warnings.map((warning, index) => (
                      <li key={index}>{warning}</li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="qualification-details">
                <div>
                  <h4>Strengths</h4>
                  <ul>
                    {qualification.strengths?.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4>Risks</h4>
                  <ul>
                    {qualification.risks?.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4>Information Gaps</h4>
                  <ul>
                    {qualification.information_gaps?.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ) : (
            <p className="empty-message">
              No qualification assessment available yet.
              Run the Qualification Agent after completing research
              and opportunity analysis.
            </p>
          )}
        </div>
        {/* Contact Discovery */}
<div className="dashboard-panel">
  <div className="panel-heading">
    <div>
      <h3>Contact Discovery</h3>
      <p>Find decision-makers and discover their professional contact details using Prospeo.</p>
    </div>

    <button
      className="primary-button"
      onClick={handleRunContactDiscovery}
      disabled={
        company.eligibilityStatus === "Ineligible" ||
        contactDiscoveryRunning ||
        !selectedCampaignId ||
        selectedCampaignId === "all" ||
        !qualification ||
        qualification.recommendation === "Not Qualified"
      }
    >
      {contactDiscoveryRunning ? "Discovering..." : "Run Contact Discovery"}
    </button>
  </div>

  {contactDiscoveryRunning && (
    <p className="empty-message">
      Contact Discovery is searching for relevant contacts...
    </p>
  )}

  {contactDiscoveryError && (
    <p className="error-message">{contactDiscoveryError}</p>
  )}

  {contactDiscoveryResult && (
    <div className="company-information-list">
      <div>
        <span>Contact name</span>
        <strong>{contactDiscoveryResult.full_name || "Not available"}</strong>
      </div>

      <div>
        <span>Job title</span>
        <strong>{contactDiscoveryResult.job_title || "Not available"}</strong>
      </div>

      <div>
        <span>Email</span>
        <strong>{contactDiscoveryResult.email || "Not available"}</strong>
      </div>

      <div>
        <span>Email status</span>
        <strong>{contactDiscoveryResult.email_status || "Not available"}</strong>
      </div>

      <div>
        <span>LinkedIn</span>
        {contactDiscoveryResult.linkedin_url ? (
          <a href={contactDiscoveryResult.linkedin_url} target="_blank" rel="noreferrer">
            View LinkedIn profile <ExternalLink size={12} />
          </a>
        ) : (
          <strong>Not available</strong>
        )}
      </div>
    </div>
  )}

  {!contactDiscoveryResult && !contactDiscoveryRunning && !contactDiscoveryError && (
    <p className="empty-message">
      No contact discovery has been run from this page yet.
      Run Contact Discovery to find a relevant decision-maker.
    </p>
  )}
</div>



      </div>
    </div>
  );
};

export default CompanyDetails;
