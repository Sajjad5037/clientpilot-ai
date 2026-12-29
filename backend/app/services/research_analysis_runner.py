import json
from pathlib import Path

from app.services.research_analysis_service import ResearchAnalysisService


# 1. Load previously extracted website content
data_file = Path(__file__).resolve().parent / "bg_partners_research.json"

with open(data_file, "r", encoding="utf-8") as file:
    research_pages = json.load(file)

print(f"Loaded {len(research_pages)} previously extracted pages.")


# 2. Prepare campaign context
campaign = {
    "industry": "Education",
    "target_businesses": [
        "Private Academies",
        "Tutoring Centres",
        "Exam Preparation Providers",
        "Online Education Providers",
    ],
    "services": [
        "Online Examination Systems",
        "Student Assessment Platforms",
        "Learning Management Systems",
        "Custom Education Software",
    ],
    "portfolio_projects": [
        "Gem Kids Academy"
    ],
    "research_instructions": (
        "Identify the company's services, target audience, "
        "delivery model and any evidence of digital learning "
        "or assessment activities."
    ),
}


# 3. Analyse website content using OpenAI
research_service = ResearchAnalysisService()

result = research_service.analyze_company_website(
    company_name="B&G Partners",
    campaign=campaign,
    research_pages=research_pages,
)


# 4. Display company profile
print("\n========== COMPANY PROFILE ==========")
print(result.profile.model_dump_json(indent=2))


# 5. Display research evidence
print("\n========== RESEARCH EVIDENCE ==========")

for evidence in result.evidence:
    print(evidence.model_dump_json(indent=2))


# 6. Display research findings
print("\n========== RESEARCH FINDINGS ==========")

for finding in result.findings:
    print(finding.model_dump_json(indent=2))


# 7. Display research summary
print("\n========== RESEARCH SUMMARY ==========")
print(result.research_summary)


# 8. Display research warnings
print("\n========== WARNINGS ==========")
print(result.research_warnings)