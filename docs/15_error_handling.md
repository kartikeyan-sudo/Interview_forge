# Deliverable 15: Error Handling Pipeline

The monorepo contains end-to-end exception guards.

### Error Mechanisms
- **Express Global Handler**: Catch-all Express middleware maps parse exceptions and prisma constraints to standard HTTP responses.
- **Zod Schema Validation**: Request structures validate field types before route operations begin.
- **Frontend Alert Banners**: Red glass alert blocks show clear explanations of server network failures to users.
