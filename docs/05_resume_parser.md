# Deliverable 5: Resume Parser Service

The resume parsing system extracts text from PDF and DOCX documents and runs heuristic keyword matching to build candidate metrics.

### Technical Implementation
- **PDF Extraction**: pdf-parse library extracts raw unicode characters.
- **DOCX Extraction**: mammoth library processes XML documents.
- **Heuristics Scoring**: Heuristic calculations scan for keywords matching skills, projects, certifications, and experience keywords, scoring the resume on a scale of 0-100.
