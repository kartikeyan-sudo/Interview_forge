# Deliverable 6: AI Quiz Generator

The quiz generator uses Gemini AI (or falls back to mock presets) to create targeted questions matching user experience levels and target job roles.

### Generation Engine
- **System Prompt**: Enforces strict structured JSON schema responses to ensure error-free parsing on the API route.
- **Input Parameters**: Merges target role, difficulty, type, and resume text to generate a unified prompt.
- **Mock Fallback**: A local bank of technical and HR questions ensures the application remains fully testable without Gemini API credentials.
