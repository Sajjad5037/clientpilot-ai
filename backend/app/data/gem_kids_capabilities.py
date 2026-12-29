
GEM_KIDS_CAPABILITIES = {
    "portfolio_project": "Gem Kids Academy",

    "project_description": (
        "A multi-role online examination and student assessment "
        "platform developed for an education provider. The platform "
        "supports examination content management, centre and teacher "
        "administration, online examinations, AI-powered evaluation, "
        "student reporting, and interactive AI-assisted learning."
    ),

    "business_domain": [
        "Education",
        "Educational Technology",
        "Online Examination",
        "Student Assessment",
    ],

    "user_roles": [
        "Super Admin",
        "Center Admin",
        "Student",
    ],

    "capabilities": [
        {
            "name": "Role-Based Access Control",
            "description": (
                "Separate administrative and student login experiences "
                "for Super Admins, Center Admins, and students, "
                "with role-specific access and functionality."
            ),
        },
        {
            "name": "Question Document Processing",
            "description": (
                "A deterministic Python-based document parser using "
                "regex patterns to extract examination questions "
                "from uploaded documents and save structured "
                "question data in the database."
            ),
        },
        {
            "name": "Question and Content Management",
            "description": (
                "Super Admin functionality for uploading, managing, "
                "and maintaining examination questions."
            ),
        },
        {
            "name": "Cloud-Based Image Management",
            "description": (
                "Integration with Google Cloud Drive for uploading "
                "and storing images used in examination questions, "
                "allowing images to be rendered during exams."
            ),
        },
        {
            "name": "Teacher and Centre Administration",
            "description": (
                "Administrative dashboards for managing teachers "
                "and educational centres."
            ),
        },
        {
            "name": "Exam Generation and Management",
            "description": (
                "Administrative functionality for generating "
                "examinations and managing their delivery."
            ),
        },
        {
            "name": "Online Student Examination",
            "description": (
                "Student-facing examination interface allowing "
                "students to access exams and submit their responses."
            ),
        },
        {
            "name": "AI-Powered Student Evaluation",
            "description": (
                "Integration with the OpenAI API to evaluate "
                "student responses and generate assessment results."
            ),
        },
        {
            "name": "Student Results and Reporting",
            "description": (
                "Student-facing evaluated results and administrative "
                "examination reports for reviewing student performance."
            ),
        },
        {
            "name": "Answer Review and Feedback",
            "description": (
                "An interactive review interface showing students "
                "their incorrect responses and the correct answers."
            ),
        },
        {
            "name": "Interactive AI Tutoring",
            "description": (
                "OpenAI-powered assistance allowing students to "
                "interact with AI about examination questions and "
                "receive guidance on how to approach a question "
                "and arrive at the correct answer."
            ),
        },
    ],

    "technical_capabilities": [
        "Python backend development",
        "Regex-based deterministic document parsing",
        "Structured data extraction",
        "Database integration",
        "Google Cloud Drive integration",
        "OpenAI API integration",
        "AI-powered response evaluation",
        "Interactive AI applications",
        "Role-based authentication and access control",
        "Multi-role dashboard development",
        "Online examination workflows",
        "Student assessment and reporting",
    ],
}
