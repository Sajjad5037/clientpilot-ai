
from firecrawl import Firecrawl

from app.core.config import settings


class FirecrawlClient:
    def __init__(self):
        if not settings.FIRECRAWL_API_KEY:
            raise ValueError("FIRECRAWL_API_KEY is not configured")

        self.client = Firecrawl(
            api_key=settings.FIRECRAWL_API_KEY
        )


    def scrape_website(self, url: str):
        """
        Extract readable Markdown content from a website page.
        """
        result = self.client.scrape(
            url,
            formats=["markdown"],
        )

        metadata = (
            result.metadata.model_dump()
            if result.metadata
            else {}
        )

        return {
            "url": url,
            "markdown": result.markdown or "",
            "metadata": metadata,
        }

    def map_website(self, url: str, limit: int = 50):
        """
        Discover URLs available on a company website.
        """
        result = self.client.map(
            url=url,
            limit=limit,
        )

        return [
            {
                "url": link.url,
                "title": link.title,
                "description": link.description,
            }
            for link in result.links
        ]

    def scrape_multiple_pages(self, pages: list[dict]):
        """
        Scrape selected website pages individually.
        Preserve successful results even if some pages fail.
        """

        results = []

        for page in pages:
            url = page.get("url")

            if not url:
                continue

            try:
                scraped = self.scrape_website(url)

                results.append({
                    "url": url,
                    "title": page.get("title"),
                    "status": "Success",
                    "markdown": scraped["markdown"],
                    "metadata": scraped["metadata"],
                    "error": None,
                })

            except Exception as error:
                results.append({
                    "url": url,
                    "title": page.get("title"),
                    "status": "Failed",
                    "markdown": "",
                    "metadata": {},
                    "error": str(error),
                })

        return results
