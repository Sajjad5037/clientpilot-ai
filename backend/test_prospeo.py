
import requests
from app.core.config import settings

url = "https://api.prospeo.io/account-information"

headers = {
    "X-KEY": settings.PROSPEO_API_KEY
}

try:
    response = requests.get(url, headers=headers, timeout=30)

    print("HTTP Status:", response.status_code)

    if response.ok:
        result = response.json()
        account = result.get("response", {})

        print("API Connection: Successful")
        print("Current Plan:", account.get("current_plan"))
        print("Remaining Credits:", account.get("remaining_credits"))
        print("Used Credits:", account.get("used_credits"))
    else:
        print("API Error:", response.text)

except requests.RequestException as error:
    print("Connection failed:", error)
