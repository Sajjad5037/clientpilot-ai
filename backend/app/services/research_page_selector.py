
from urllib.parse import urlparse


# General pages useful for understanding almost any business.
GENERAL_KEYWORDS = {
    "about": 10,
    "our-story": 10,
    "services": 10,
    "solutions": 10,
    "products": 9,
    "projects": 8,
    "case-studies": 10,
    "testimonials": 7,
    "clients": 7,
    "industries": 8,
}


# Additional pages relevant to education-related campaigns.
EDUCATION_KEYWORDS = {
    "education": 10,
    "school": 9,
    "academy": 9,
    "tuition": 9,
    "tutoring": 9,
    "course": 9,
    "courses": 9,
    "training": 8,
    "programme": 8,
    "program": 8,
    "learning": 9,
    "assessment": 10,
    "examination": 10,
    "exam": 10,
    "student": 8,
    "curriculum": 8,
}


def select_relevant_pages(
    pages: list[dict],
    campaign: dict,
    limit: int = 10,
) -> list[dict]:
    """
    Select website pages based on general business relevance
    and campaign-specific keywords.
    """

    keywords = dict(GENERAL_KEYWORDS)

    industry = (campaign.get("industry") or "").lower()

    if "education" in industry:
        keywords.update(EDUCATION_KEYWORDS)

    selected_pages = []

    for page in pages:
        url = page.get("url") or ""
        title = page.get("title") or ""

        path = urlparse(url).path.lower()
        excluded_paths = {
            "/page/",
            "/category/",
            "/tag/",
            "/privacy-policy",
            "/sitemap",
        }

        if any(item in path for item in excluded_paths):
            continue

        searchable_text = f"{path} {title.lower()}"

        score = sum(
            weight
            for keyword, weight in keywords.items()
            if keyword in searchable_text
        )

        if score > 0:
            selected_pages.append({
                "url": url,
                "title": title,
                "description": page.get("description"),
                "relevance_score": score,
            })

    selected_pages.sort(
        key=lambda page: page["relevance_score"],
        reverse=True,
    )

    return selected_pages[:limit]
