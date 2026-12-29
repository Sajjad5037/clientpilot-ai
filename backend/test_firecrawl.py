
from app.services.firecrawl_client import FirecrawlClient
from app.services.research_page_selector import select_relevant_pages

client = FirecrawlClient()

# 1. Discover website pages
pages = client.map_website(
    "https://bandgpartners.com",
    limit=50,
)

# 2. Select relevant pages for the campaign
campaign = {
    "industry": "Education",
}

selected_pages = select_relevant_pages(
    pages=pages,
    campaign=campaign,
    limit=10,
)

print(f"Discovered pages: {len(pages)}")
print(f"Selected pages: {len(selected_pages)}")

# 3. Scrape selected pages
research_results = client.scrape_multiple_pages(selected_pages)
import json

with open("bg_partners_research.json", "w", encoding="utf-8") as file:
    json.dump(
        research_results,
        file,
        indent=4,
        ensure_ascii=False,
    )

print("\nResearch data saved successfully.")

successful = [
    page for page in research_results
    if page["status"] == "Success"
]

failed = [
    page for page in research_results
    if page["status"] == "Failed"
]

print(f"\nSuccessful pages: {len(successful)}")
print(f"Failed pages: {len(failed)}")

# 4. Display results
for page in research_results:
    print("\n" + "=" * 60)
    print("Title:", page["title"])
    print("Status:", page["status"])
    print("URL:", page["url"])
    print("Content length:", len(page["markdown"]))

    if page["status"] == "Success":
        print("\nContent preview:")
        print(page["markdown"][:500])
    else:
        print("Error:", page["error"])
