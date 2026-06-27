# Deliverable 2: Architecture & System Design

InterviewForge AI is structured as an npm workspaces monorepo containing a React Vite client application and a TypeScript Express backend server.

### System Diagram
- **Client**: Vite dev server proxying backend ports, rendering glassmorphic styled React pages, and handling local state hooks.
- **Server**: Express middleware handler pipeline, logging with Pino, authentication guards, and database transactions powered by Prisma ORM.
- **Database**: Local dev SQLite storage with Postgres provider mapping option for production database servers.
