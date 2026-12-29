
import re
from datetime import datetime, timezone
from time import perf_counter, sleep
from urllib.parse import urlparse

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.models import (
    AgentExecution,
    Campaign,
    CampaignCompany,
    Company,
    Contact,
)
from app.services.agent_logging_service import log_agent_event
from app.services.prospeo_client import ProspeoClient


class ContactDiscoveryService:

    ALLOWED_SENIORITIES = [
        "Founder/Owner",
        "C-Suite",
        "Partner",
        "Vice President",
        "Head",
        "Director",
    ]

    def __init__(self):
        self.prospeo = ProspeoClient()

    # --------------------------------------------------
    # 1. Retrieve company and campaign association
    # --------------------------------------------------

    def get_campaign_company(
        self,
        db: Session,
        campaign_id: int,
        company_id: int,
    ):
        statement = (
            select(Company, CampaignCompany, Campaign)
            .join(
                CampaignCompany,
                CampaignCompany.company_id == Company.id,
            )
            .join(
                Campaign,
                Campaign.id == CampaignCompany.campaign_id,
            )
            .where(
                CampaignCompany.campaign_id == campaign_id,
                CampaignCompany.company_id == company_id,
            )
        )

        result = db.execute(statement).first()

        if not result:
            return None, None, None

        return result

    # --------------------------------------------------
    # 2. Check company eligibility
    # --------------------------------------------------

    def validate_eligibility(
        self,
        campaign_company: CampaignCompany,
        allow_test_mode: bool = False,
    ):
        qualification_status = (
            campaign_company.qualification_status
        )

        eligibility_status = (
            campaign_company.eligibility_status
        )

        # Manual ineligibility always overrides other statuses.
        if eligibility_status == "Ineligible":
            raise ValueError(
                "Contact Discovery is blocked because "
                "this company is marked Ineligible."
            )

        # Production mode: Qualified companies only.
        if qualification_status == "Qualified":
            return True

        # Controlled testing: allow Further Investigation Required.
        if (
            allow_test_mode
            and qualification_status
            == "Further Investigation Required"
        ):
            return True

        if qualification_status == "Not Qualified":
            raise ValueError(
                "Contact Discovery is not allowed for "
                "Not Qualified companies."
            )

        raise ValueError(
            "Company is not eligible for Contact Discovery. "
            f"Current qualification status: {qualification_status}"
        )

    # --------------------------------------------------
    # 3. Check whether a contact already exists
    # --------------------------------------------------

    def get_existing_contact(
        self,
        db: Session,
        campaign_company_id: int,
    ):
        statement = select(Contact).where(
            Contact.campaign_company_id == campaign_company_id
        )

        return db.execute(statement).scalar_one_or_none()

    # --------------------------------------------------
    # 4. Normalize company domain
    # --------------------------------------------------

    def get_company_domain(self, company: Company):
        website = company.website or company.domain

        if not website:
            return None

        parsed = urlparse(
            website if "://" in website else f"https://{website}"
        )

        domain = parsed.netloc or parsed.path

        domain = domain.lower().split(":")[0]

        if domain.startswith("www."):
            domain = domain[4:]

        return domain.strip("/") or None

    # --------------------------------------------------
    # 5. Build Prospeo person search filters
    # --------------------------------------------------
    def build_person_search_filters(
        self,
        company: Company,
    ):
        if not company.prospeo_company_id:
            raise ValueError(
                "Company does not have a Prospeo company ID."
            )

        filters = {
            "company": {
                "company_oids": {
                    "include": [
                        company.prospeo_company_id
                    ],
                    "exclude": [],
                },
                "temp_matching_oids": {
                    "include": [],
                    "exclude": [],
                },
                "company_list_oids": {
                    "include": [],
                    "exclude": [],
                },
            },
            "max_person_per_company": 10,
        }

        return filters
    # --------------------------------------------------
    # 6. Select one suitable contact candidate
    # --------------------------------------------------


    def select_contact_candidate(
        self,
        search_result: dict,
    ):
        results = search_result.get("results") or []

        candidates = []
        seen_person_ids = set()

        for item in results:
            person = item.get("person") or {}

            person_id = person.get("person_id")
            full_name = person.get("full_name")

            if not person_id or not full_name:
                continue

            if person_id in seen_person_ids:
                continue

            seen_person_ids.add(person_id)

            title = (
                person.get("current_job_title") or ""
            ).lower()

            seniority = ""

            job_history = person.get("job_history") or []

            for job in job_history:
                if job.get("current"):
                    seniority = job.get("seniority") or ""
                    break

            score = 0

            # Prefer people with direct purchasing authority.
            if any(
                word in title
                for word in [
                    "owner",
                    "founder",
                    "principal",
                    "chief executive",
                    "ceo",
                    "managing director",
                ]
            ):
                score += 30

            elif any(
                word in title
                for word in [
                    "director",
                    "head",
                    "partner",
                ]
            ):
                score += 20

            elif "manager" in title:
                score += 10

            if seniority in ("Founder/Owner", "C-Suite"):
                score += 20

            elif seniority in (
                "Partner",
                "Director",
                "Vice President",
                "Head",
            ):
                score += 10

            candidates.append({
                "person": person,
                "score": score,
            })

        candidates.sort(
            key=lambda item: item["score"],
            reverse=True,
        )

        return [
            item["person"]
            for item in candidates
        ]

    # --------------------------------------------------
    # 7. Save enriched contact
    # --------------------------------------------------

    def save_contact(
        self,
        db: Session,
        campaign_company: CampaignCompany,
        candidate: dict,
        enriched_result: dict,
        execution: AgentExecution,
    ):
        person = enriched_result.get("person") or {}

        email_data = person.get("email") or {}

        email = email_data.get("email")
        email_status = (email_data.get("status") or "").upper()
        email_revealed = email_data.get("revealed", False)

        full_name = (
            person.get("full_name")
            or candidate.get("full_name")
        )

        if not full_name:
            raise ValueError(
                "Prospeo returned no valid contact name."
            )

        # Store only verified email addresses.
        if (
            not email
            or email_status != "VERIFIED"
            or not email_revealed
        ):
            email = None
            email_status = "UNAVAILABLE"

        contact = Contact(
            campaign_company_id=campaign_company.id,
            execution_id=execution.id,
            prospeo_person_id=(
                person.get("person_id")
                or candidate.get("person_id")
            ),
            full_name=full_name,
            job_title=(
                person.get("current_job_title")
                or candidate.get("current_job_title")
            ),
            email=email,
            email_status=email_status,
            linkedin_url=(
                person.get("linkedin_url")
                or candidate.get("linkedin_url")
            ),
            source="Prospeo",
        )

        db.add(contact)
        db.flush()

        return contact

    # --------------------------------------------------
    # 8. Execute Contact Discovery
    # --------------------------------------------------

    def execute_contact_discovery(
        self,
        db: Session,
        campaign_id: int,
        company_id: int,
        allow_test_mode: bool = False,
        dry_run: bool = True,
    ):
        start_time = perf_counter()
        now = datetime.now(timezone.utc)

        execution = AgentExecution(
            agent_name="Contact Discovery Agent",
            campaign_id=campaign_id,
            company_id=company_id,
            task="Find one suitable decision-maker and, when available, a verified email",
            status="Running",
            started_at=now,
        )

        db.add(execution)
        db.commit()
        db.refresh(execution)

        execution_id = execution.id

        log_agent_event(
            db=db,
            execution_id=execution_id,
            event="contact_discovery_started",
            message="Contact Discovery execution started.",
        )

        try:
            # 1. Retrieve company and campaign.
            company, campaign_company, campaign = (
                self.get_campaign_company(
                    db,
                    campaign_id,
                    company_id,
                )
            )

            if not company or not campaign_company or not campaign:
                raise ValueError(
                    "Company was not found in the specified campaign."
                )

            # 2. Validate qualification and manual eligibility.
            self.validate_eligibility(
                campaign_company,
                allow_test_mode=allow_test_mode,
            )

            # 3. Prevent duplicate searches for saved contacts.
            existing_contact = self.get_existing_contact(
                db,
                campaign_company.id,
            )

            if existing_contact:
                raise ValueError(
                    "A contact already exists for this "
                    "company in this campaign."
                )

            # 4. Build company-specific search filters.
            filters = self.build_person_search_filters(company)

            print("PROSPEO PERSON SEARCH FILTERS:", filters)

            # 5. Search Prospeo.
            search_result = self.prospeo.search_people(
                filters=filters,
                page=1,
                dry_run=dry_run,
            )

            if dry_run:
                execution.status = "Completed"
                execution.completed_at = datetime.now(timezone.utc)

                execution.duration_seconds = round(
                    perf_counter() - start_time,
                    2,
                )

                execution.result_summary = (
                    "Contact Discovery dry-run completed. "
                    "No Prospeo API request was sent."
                )

                execution.tool_calls = {
                    "search_people": search_result,
                    "enrichment_performed": False,
                }

                db.commit()
                db.refresh(execution)

                return {
                    "dry_run": True,
                    "company": company.name,
                    "filters": filters,
                    "search_request": search_result,
                    "enrichment_performed": False,
                    "execution_id": execution.id,
                }

            # 6. Select suitable contact candidates.
            candidates = self.select_contact_candidate(search_result)

            if not candidates:
                raise ValueError(
                    "Prospeo returned no suitable people for this company."
                )

            selected_candidate = None
            selected_enriched_result = None

            fallback_candidate = None
            fallback_enriched_result = None

            enrichment_attempts = []

            # 7. Enrich candidates one by one.
            for candidate in candidates:
                person_id = candidate["person_id"]

                if enrichment_attempts:
                    sleep(1.1)

                try:
                    enriched_result = self.prospeo.enrich_person(
                        person_id=person_id,
                        only_verified_email=False,
                        dry_run=False,
                    )

                except Exception as error:
                    enrichment_attempts.append({
                        "person_id": person_id,
                        "status": "ENRICHMENT_FAILED",
                        "error": str(error),
                    })
                    continue

                if not enriched_result or enriched_result.get("error"):
                    enrichment_attempts.append({
                        "person_id": person_id,
                        "status": "ENRICHMENT_FAILED",
                    })
                    continue

                person = enriched_result.get("person") or {}
                email_data = person.get("email") or {}

                email = email_data.get("email")
                email_status = (
                    email_data.get("status") or ""
                ).upper()

                email_revealed = email_data.get("revealed", False)

                enrichment_attempts.append({
                    "person_id": person_id,
                    "email_status": email_status or "UNAVAILABLE",
                    "email_revealed": bool(email_revealed),
                })

                # Preserve the first successfully enriched candidate.
                # This candidate will be used if no verified email is found.
                if fallback_candidate is None:
                    fallback_candidate = candidate
                    fallback_enriched_result = enriched_result

                # Prefer a candidate with a verified and revealed email.
                if (
                    email
                    and email_status == "VERIFIED"
                    and email_revealed
                ):
                    selected_candidate = candidate
                    selected_enriched_result = enriched_result
                    break

            # 8. Use the fallback if no verified email was found.
            if selected_candidate is None:
                selected_candidate = fallback_candidate
                selected_enriched_result = fallback_enriched_result

            # Fail only when no candidate could be enriched.
            if selected_candidate is None:
                raise ValueError(
                    "Contact candidates were found, but none could "
                    "be enriched successfully. No contact record was saved."
                )

            # 9. Save one contact for this company and campaign.
            contact = self.save_contact(
                db=db,
                campaign_company=campaign_company,
                candidate=selected_candidate,
                enriched_result=selected_enriched_result,
                execution=execution,
            )

            # 10. Complete execution.
            execution.status = "Completed"
            execution.completed_at = datetime.now(timezone.utc)

            execution.duration_seconds = round(
                perf_counter() - start_time,
                2,
            )

            if contact.email:
                execution.result_summary = (
                    f"Contact discovered: {contact.full_name}. "
                    f"Verified email available: {contact.email}. "
                    f"Candidates attempted: {len(enrichment_attempts)}."
                )
            else:
                execution.result_summary = (
                    f"Contact discovered: {contact.full_name}. "
                    "No verified email available. "
                    "Further contact research required. "
                    f"Candidates attempted: {len(enrichment_attempts)}."
                )

            execution.tool_calls = {
                "search_people": {
                    "results_count": len(
                        search_result.get("results") or []
                    ),
                    "candidates_selected": len(candidates),
                },
                "enrichment_attempts": enrichment_attempts,
                "selected_contact": {
                    "person_id": selected_candidate["person_id"],
                    "full_name": contact.full_name,
                    "email_status": contact.email_status,
                },
            }

            db.commit()
            db.refresh(contact)
            db.refresh(execution)

            log_agent_event(
                db=db,
                execution_id=execution.id,
                event="contact_discovery_completed",
                message="Contact discovered and saved successfully.",
                details={
                    "contact_id": contact.id,
                    "contact_name": contact.full_name,
                    "email_status": contact.email_status,
                },
            )

            return contact

        except Exception as exc:
            db.rollback()

            try:
                execution = db.get(
                    AgentExecution,
                    execution_id,
                )

                if execution:
                    execution.status = "Failed"
                    execution.completed_at = datetime.now(timezone.utc)

                    execution.duration_seconds = round(
                        perf_counter() - start_time,
                        2,
                    )

                    execution.error_message = str(exc)

                    db.commit()

                    log_agent_event(
                        db=db,
                        execution_id=execution_id,
                        event="contact_discovery_failed",
                        message="Contact Discovery execution failed.",
                        level="ERROR",
                        details={
                            "error": str(exc),
                        },
                    )

            except Exception:
                db.rollback()

            raise