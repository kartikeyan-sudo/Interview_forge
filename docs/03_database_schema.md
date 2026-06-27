# Deliverable 3: Database Schema Design

The application schema is modeled in Prisma, supporting relationships between candidate profiles, resume models, quiz sessions, report evaluations, and logs.

### Key Data Entities
- **User**: Holds auth credentials and onboarding details (college, degree, experience, target job role, skills list).
- **Resume**: Maps uploaded files, heuristic score, raw text, and structured extraction nodes.
- **QuizSession**: Stores difficulty parameters, session status, question lists, and answer relation nodes.
- **Report**: Captures readiness scores, roadmap JSON payloads, and courses/certifications arrays.
