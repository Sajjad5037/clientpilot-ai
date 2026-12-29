
SUPPLIER_INVOICE_AUTOMATION_CAPABILITIES = {
    "portfolio_project": "AI-Powered Supplier Invoice Processing and Approval Automation",

    "project_description": (
        "An AI-powered supplier invoice processing and approval "
        "automation system developed using n8n and OpenAI. The "
        "solution extracts structured information from PDF invoices, "
        "identifies products against an internal product catalogue, "
        "calculates price differences, and stores invoice records "
        "in Google Sheets. A separate workflow monitors management "
        "approvals and rejections, prevents duplicate audit entries, "
        "maintains decision history, updates invoice records, and "
        "sends automated email notifications through Gmail. The "
        "system reduces manual data entry and streamlines supplier "
        "invoice management."
    ),

    "business_domain": [
        "Business Process Automation",
        "Accounts Payable Automation",
        "Invoice Processing",
        "Financial Operations",
        "Procurement Automation",
        "AI-Powered Document Processing",
        "Workflow Automation",
    ],

    "user_roles": [
        "Invoice Processing Personnel",
        "Management",
        "Approval Decision Makers",
    ],

    "capabilities": [
        {
            "name": "Automated PDF Invoice Processing",
            "description": (
                "Automates the processing of supplier invoices "
                "received in PDF format, reducing the need for "
                "manual invoice data entry."
            ),
        },
        {
            "name": "AI-Powered Invoice Data Extraction",
            "description": (
                "Uses OpenAI to extract structured information "
                "from PDF invoices, making invoice details "
                "available for downstream processing."
            ),
        },
        {
            "name": "Structured Invoice Data Management",
            "description": (
                "Organises extracted invoice information into "
                "structured records for storage and subsequent "
                "invoice processing."
            ),
        },
        {
            "name": "Product Catalogue Matching",
            "description": (
                "Identifies products listed on supplier invoices "
                "against an internal product catalogue to associate "
                "invoice line items with corresponding catalogue "
                "products."
            ),
        },
        {
            "name": "Invoice Price Comparison",
            "description": (
                "Calculates price differences between supplier "
                "invoice items and their corresponding internal "
                "catalogue prices, helping identify pricing "
                "discrepancies."
            ),
        },
        {
            "name": "Google Sheets Invoice Record Management",
            "description": (
                "Stores processed invoice information in Google "
                "Sheets, providing an organised record of supplier "
                "invoice data."
            ),
        },
        {
            "name": "Management Approval and Rejection Monitoring",
            "description": (
                "A separate n8n workflow monitors management "
                "approval and rejection decisions and processes "
                "the corresponding invoice record updates."
            ),
        },
        {
            "name": "Approval Decision History",
            "description": (
                "Maintains a history of management approval and "
                "rejection decisions to preserve an audit trail "
                "of invoice processing outcomes."
            ),
        },
        {
            "name": "Duplicate Audit Entry Prevention",
            "description": (
                "Implements safeguards to prevent duplicate "
                "audit entries when management approval or "
                "rejection decisions are processed."
            ),
        },
        {
            "name": "Automated Invoice Record Updates",
            "description": (
                "Updates invoice records in Google Sheets "
                "according to management approval and rejection "
                "decisions."
            ),
        },
        {
            "name": "Automated Gmail Notifications",
            "description": (
                "Integrates with Gmail to send automated email "
                "notifications following invoice approval and "
                "rejection decisions."
            ),
        },
        {
            "name": "Multi-Workflow Invoice Automation",
            "description": (
                "Separates invoice extraction and processing "
                "from management decision monitoring, connecting "
                "the workflows to support the overall invoice "
                "management process."
            ),
        },
    ],

    "technical_capabilities": [
        "n8n workflow automation",
        "OpenAI API integration",
        "AI-powered document processing",
        "PDF invoice processing",
        "Structured data extraction",
        "Supplier invoice data extraction",
        "Product catalogue matching",
        "Price comparison and discrepancy calculation",
        "Google Sheets API integration",
        "Gmail API integration",
        "Management approval workflow automation",
        "Approval and rejection tracking",
        "Audit trail management",
        "Duplicate entry prevention",
        "Automated database and spreadsheet updates",
        "Automated email notifications",
        "Multi-workflow orchestration",
        "Business process automation",
    ],
}
