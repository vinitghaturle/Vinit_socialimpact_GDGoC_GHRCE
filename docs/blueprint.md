# **App Name**: MicroGigPath

## Core Features:

- Career Profile Builder: A multi-step onboarding flow to capture user's background, skills, and constraints, generating a Career Readiness Vector stored in Firestore.
- AI Career Mapper: Using the Career Readiness Vector and target role(s) as input, identify skill gaps and recommend project types and difficulty tiers using Gemini via Vertex AI.
- GitHub Project Crawler: Crawls GitHub for open-source projects with active commits and specific issue labels, storing relevant metadata and using AI to assist in converting issues into micro-gigs.
- Micro-Gig Converter Tool: Converts suitable GitHub issues into 2-4 hour micro-gigs, determining the title, stack, difficulty, estimated time, deliverables, and PR requirements.
- Recommendation Engine: Recommends open-source projects and micro-gigs based on the user's profile, displaying a skill coverage map.
- Execution & Verification Flow: Mandates GitHub OAuth, PR link, commit hash, and short explanation for all work submissions, verifying PR existence, authorship, review/merge status, and issue reference to ensure credibility. Unverified contributions will not be credited.
- Resume Auto-Builder Tool: Generates ATS-friendly resume bullets from GitHub diffs, issue descriptions, and maintainer comments, linking to GitHub PRs for verification. An LLM 'tool' decides when, or if, information will be incorporated in the output, according to user instructions.

## Style Guidelines:

- Primary color: A desaturated light blue (#ADD8E6) to evoke credibility and trust, aligned with the platform's goal of verifiable experience.
- Background color: A very light, almost white, blue (#F0F8FF), complementing the primary color for a clean and professional look.
- Accent color: A muted green (#A9DFBF) for positive feedback and verification cues, as an analogous color that provides contrast without being jarring.
- Headline font: 'Space Grotesk' (sans-serif) for a modern, tech-focused aesthetic.
- Body font: 'Inter' (sans-serif), providing excellent readability for descriptions and explanations.
- Code font: 'Source Code Pro' (monospace) for displaying code snippets and commit hashes.
- Use simple, clear icons to represent skills, project types, and verification status.
- A clean, card-based layout with clear sections for project recommendations, micro-gig details, and the resume preview. Ensure consistent spacing and alignment.
- Subtle animations on hover and click events to provide feedback and enhance user experience.