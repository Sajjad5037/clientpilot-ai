from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.models import Company, CampaignCompany


def build_prospeo_filters(campaign):
    """
    Convert campaign configuration into Prospeo company-search filters.
    """

    location = campaign.location.strip()

    country_mapping = {
        "united kingdom": "United Kingdom #GB",
        "uk": "United Kingdom #GB",
        "united states": "United States #US",
        "usa": "United States #US",
        "canada": "Canada #CA",
        "australia": "Australia #AU",
    }

    prospeo_location = country_mapping.get(
        location.lower(),
        location,
    )

    # Normalize business types into individual keywords.
    keywords = []

    for item in campaign.target_businesses or []:
        if not isinstance(item, str):
            continue

        for keyword in item.splitlines():
            keyword = keyword.strip()

            if keyword and keyword not in keywords:
                keywords.append(keyword)

    if not keywords:
        raise ValueError("Campaign has no valid target business types")

    return {
        "company_location_search": {
            "include": [prospeo_location],
            "exclude": [],
        },
        "company_keywords": {
            "include": keywords,
        },
        "company_industry": {
            "include": [
                "Professional Training and Coaching",
                "Primary and Secondary Education",
            ],
            "exclude": [],
        },
    }



def save_discovered_companies(
    db: Session,
    campaign_id: int,
    prospeo_result: dict,
    execution_id: int | None = None,
):
    """
    Save companies returned by Prospeo and link them to a campaign.
    Avoid duplicate companies and campaign associations.
    """

    results = prospeo_result.get("results", [])

    if not isinstance(results, list):
        raise ValueError("Invalid Prospeo results format")

    saved_count = 0
    linked_count = 0
    skipped_count = 0

    try:
        for item in results:
            if not isinstance(item, dict):
                skipped_count += 1
                continue

            company_data = item.get("company")

            if not isinstance(company_data, dict):
                skipped_count += 1
                continue

            prospeo_id = company_data.get("company_id")

            domain = company_data.get("domain")

            domain = domain.lower().strip() if isinstance(domain, str) else None

            if domain:
                domain = domain.removeprefix("www.")

            if not prospeo_id and not domain:
                skipped_count += 1
                continue



            # Find an existing company by Prospeo ID first.
            company = None

            if prospeo_id:
                company = db.scalars(
                    select(Company).where(
                        Company.prospeo_company_id == prospeo_id
                    )
                ).first()

            # If not found, check the company domain.
            if not company and domain:
                company = db.scalars(
                    select(Company).where(
                        Company.domain == domain
                    )
                ).first()

            if company:
                # Add the Prospeo ID if this existing record has none.
                if not company.prospeo_company_id and prospeo_id:
                    company.prospeo_company_id = prospeo_id

                skipped_count += 1

            else:
                location_data = company_data.get("location") or {}

                location_parts = [
                    location_data.get("city"),
                    location_data.get("state"),
                    location_data.get("country"),
                ]

                location = ", ".join(
                    part for part in location_parts if part
                ) or None

                company = Company(
                    prospeo_company_id=prospeo_id,
                    name=company_data.get("name") or "Unknown",
                    domain=domain,
                    website=company_data.get("website"),
                    location=location,
                    industry=company_data.get("industry"),
                    description=company_data.get("description"),
                    source="Prospeo",
                )

                db.add(company)
                db.flush()

                saved_count += 1

            # Check whether this company is already linked to the campaign.
            existing_link = db.scalars(
                select(CampaignCompany).where(
                    CampaignCompany.campaign_id == campaign_id,
                    CampaignCompany.company_id == company.id,
                )
            ).first()

            if not existing_link:
                db.add(
                    CampaignCompany(
                        campaign_id=campaign_id,
                        company_id=company.id,
                        discovery_status="Discovered",
                        qualification_status="Pending",
                        source="Prospeo",
                        discovery_execution_id=execution_id,
                    )
                )
                linked_count += 1

        db.commit()

    except Exception:
        db.rollback()
        raise

    return {
        "total_received": len(results),
        "new_companies_saved": saved_count,
        "existing_companies_skipped": skipped_count,
        "new_campaign_links": linked_count,
    }
