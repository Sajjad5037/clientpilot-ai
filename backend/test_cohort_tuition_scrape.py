import json
from pathlib import Path

from app.services.firecrawl_client import FirecrawlClient
from app.services.research_page_selector import select_relevant_pages


# 1. Initialize Firecrawl
firecrawl = FirecrawlClient()

website_url = "https://cohorttuition.co.uk"


# 2. Discover website pages
print("Mapping Cohort Tuition website...")

pages = firecrawl.map_website(
    url=website_url,
    limit=50
)

print(f"Discovered {len(pages)} pages.")


# 3. Select relevant pages
campaign = {
    "industry": "Education"
}

selected_pages = select_relevant_pages(
    pages=pages,
    campaign=campaign,
    limit=10
)

print(f"\nSelected {len(selected_pages)} relevant pages.")

for page in selected_pages:
    print(f'{page["relevance_score"]} | {page["url"]}')


# 4. Scrape selected pages
print("\nScraping selected pages...")

research_pages = firecrawl.scrape_multiple_pages(
    selected_pages
)

successful_pages = [
    page for page in research_pages
    if page["status"] == "Success"
]

print(f"\nSuccessfully scraped {len(successful_pages)} pages.")


# 5. Save extracted content
output_file = (
    Path(__file__).resolve().parent
    / "cohort_tuition_research.json"
)

with open(output_file, "w", encoding="utf-8") as file:
    json.dump(
        successful_pages,
        file,
        ensure_ascii=False,
        indent=2
    )

print(f"\nSaved research data to: {output_file}")