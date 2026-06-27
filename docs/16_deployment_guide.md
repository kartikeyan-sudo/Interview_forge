# Deliverable 16: Deployment Guide

InterviewForge AI is prepared for rapid multi-tier cloud deployments.

### Production Environment Strategy
- **Prisma Datasource**: Set `provider = "postgresql"` in prisma schemas, setting Neondb connections in environment configs.
- **Backend hosting**: Run on container platforms (Render, Railway) using npm run start scripts.
- **Frontend hosting**: Deploy statically on Vercel/Netlify with routing fallback configurations.
