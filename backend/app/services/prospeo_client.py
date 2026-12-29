
import requests
import time
from app.core.config import settings


class ProspeoClient:
    BASE_URL = "https://api.prospeo.io"

    def __init__(self):
        if not settings.PROSPEO_API_KEY:
            raise ValueError("PROSPEO_API_KEY is not configured")

        self.headers = {
            "X-KEY": settings.PROSPEO_API_KEY,
            "Content-Type": "application/json",
        }

    def search_people(
        self,
        filters: dict,
        page: int = 1,
        dry_run: bool = True,
    ):
        if not filters:
            raise ValueError("Prospeo person search filters cannot be empty")

        if page < 1:
            raise ValueError("Page must be at least 1")

        url = f"{self.BASE_URL}/search-person"

        payload = {
            "filters": filters,
            "page": page,
        }

        if dry_run:
            return {
                "dry_run": True,
                "url": url,
                "payload": payload,
            }

        try:
            response = requests.post(
                url,
                headers=self.headers,
                json=payload,
                timeout=30,
            )

            response.raise_for_status()

            result = response.json()

            if result.get("error"):
                error_code = result.get("error_code")

                if error_code == "NO_RESULTS":
                    return {
                        "results": [],
                        "total_results": 0,
                        "no_results": True,
                    }

                raise RuntimeError(
                    f"Prospeo returned an application error. "
                    f"Code: {error_code}. "
                    f"Details: {result.get('filter_error') or result}"
                )



            return result

        except requests.RequestException as error:
            response = getattr(error, "response", None)

            error_details = (
                response.text
                if response is not None
                else str(error)
            )

            raise RuntimeError(
                f"Prospeo person search failed. "
                f"Status: {response.status_code if response is not None else 'Unknown'}. "
                f"Details: {error_details}"
            ) from error

    def enrich_person(
        self,
        person_id: str,
        only_verified_email: bool = True,
        dry_run: bool = True,
    ):
        if not person_id:
            raise ValueError("Prospeo person ID is required")

        url = f"{self.BASE_URL}/enrich-person"

        payload = {
            "only_verified_email": only_verified_email,
            "data": {
                "person_id": person_id,
            },
        }

        if dry_run:
            return {
                "dry_run": True,
                "url": url,
                "payload": payload,
            }

        try:
            response = None

            for attempt in range(3):
                response = requests.post(
                    url,
                    headers=self.headers,
                    json=payload,
                    timeout=30,
                )

                if response.status_code == 429:
                    if attempt < 2:
                        time.sleep(3 * (attempt + 1))
                        continue

                response.raise_for_status()
                break

            result = response.json()

            if result.get("error"):
                raise RuntimeError(
                    result.get("error_code")
                    or "Prospeo person enrichment failed"
                )

            return result

        except requests.RequestException as error:
            response = getattr(error, "response", None)

            error_details = (
                response.text
                if response is not None
                else str(error)
            )

            raise RuntimeError(
                f"Prospeo person enrichment failed. "
                f"Status: {response.status_code if response is not None else 'Unknown'}. "
                f"Details: {error_details}"
            ) from error

    def search_companies(
        self,
        filters: dict,
        page: int = 1,
        dry_run: bool = True,
    ):
        if not filters:
            raise ValueError("Prospeo search filters cannot be empty")

        if page < 1:
            raise ValueError("Page must be at least 1")

        url = f"{self.BASE_URL}/search-company"

        payload = {
            "filters": filters,
            "page": page,
        }
        if dry_run:
            return {
                "dry_run": True,
                "url": url,
                "payload": payload,
            }

        try:
            response = requests.post(
                url,
                headers=self.headers,
                json=payload,
                timeout=30,
            )

            response.raise_for_status()
            result = response.json()

            if result.get("error"):
                raise RuntimeError(
                    result.get("filter_error")
                    or result.get("error_code")
                    or "Prospeo search failed"
                )

            return result

        except requests.RequestException as error:
            raise RuntimeError(
                f"Prospeo API request failed: {error}"
            ) from error
