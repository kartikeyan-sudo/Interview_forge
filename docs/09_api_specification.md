# Deliverable 9: REST API Specification

The backend server exposes clean, rate-limited REST endpoints.

### API Catalogue
- **Auth**: `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- **Resumes**: `POST /api/resumes`, `GET /api/resumes`, `DELETE /api/resumes/:id`
- **Quizzes**: `POST /api/quiz/generate`, `GET /api/quiz/:id`, `POST /api/quiz/:id/submit`
- **Dashboard**: `GET /api/dashboard/stats`, `GET /api/dashboard/reports/:id`
