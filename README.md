# GitHub Hiring Signal MVP

Transform your GitHub contributions into a credible hiring profile. AI-powered skill mapping and resume generation backed by verifiable work experience.

## Overview

This project replicates Google Career Dreamer's UX patterns while building an original GitHub-based hiring signal system. It converts GitHub issues, pull requests, and commits into structured work experience that recruiters understand and trust.

## Tech Stack

### Frontend
- **React 18** + **Vite 5** - Modern build tooling
- **TailwindCSS 3** - Career Dreamer-inspired design system
- **Framer Motion 11** - Smooth animations and transitions
- **Supabase Client** - Authentication and database

### Backend
- **Node.js** + **Express** - REST API server
- **Supabase** - Postgres database with Row Level Security
- **Octokit** - GitHub API integration
- **Vertex AI** - Gemini for skill extraction

## Project Structure

```
techsprint/
├── frontend/           # React application
│   ├── src/
│   │   ├── components/
│   │   │   └── design/  # Reusable UI components
│   │   ├── pages/       # Landing, Onboarding, Dashboard, Profile
│   │   ├── context/     # Auth context
│   │   ├── lib/         # Supabase client
│   │   └── index.css    # Global styles
│   ├── package.json
│   └── vite.config.js
│
├── backend/            # Node.js API
│   ├── services/       # GitHub, Supabase, AI services
│   ├── routes/         # API endpoints
│   ├── db/            # Database schema
│   ├── server.js      # Express server
│   └── package.json
│
└── README.md
```

## Setup Instructions

### Prerequisites
- Node.js 18+
- Supabase account
- GitHub OAuth App
- Google Cloud account (for Gemini AI)

### 1. Frontend Setup

```bash
cd frontend
npm install

# Create .env file (copy from .env.example)
# Add your Supabase credentials:
VITE_SUPABASE_URL=your-supabase-project-url
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
VITE_API_BASE_URL=http://localhost:8080

# Start development server
npm run dev
```

Frontend will run on **http://localhost:3000**

### 2. Backend Setup

```bash
cd backend
npm install

# Create .env file (copy from .env.example)
# Configure environment variables (see below)

# Start development server
npm run dev
```

Backend will run on **http://localhost:8080**

### 3. Supabase Configuration

1. Create a new Supabase project at https://supabase.com
2. Run the SQL schema in `backend/db/schema.sql` in the Supabase SQL Editor
3. Configure Authentication Providers:
   - Enable Google OAuth in Supabase Dashboard
   - Enable GitHub OAuth in Supabase Dashboard
4. Get your credentials:
   - Project URL: `Settings > API > Project URL`
   - Anon Key: `Settings > API > Project API keys > anon public`
   - Service Role Key: `Settings > API > Project API keys > service_role`

###4. GitHub OAuth Setup

1. Go to GitHub Settings > Developer settings > OAuth Apps
2. Create a new OAuth App:
   - Homepage URL: `http://localhost:3000`
   - Callback URL: `https://your-supabase-project-url/auth/v1/callback`
3. Copy Client ID and Client Secret to `.env`

### 5. Google Cloud Setup (Optional - for Gemini AI)

1. Create a Google Cloud project
2. Enable Vertex AI API
3. Create a service account and download the key
4. Set `GOOGLE_APPLICATION_CREDENTIALS` in `.env`

## Environment Variables

### Frontend (`.env`)
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_API_BASE_URL=http://localhost:8080
```

### Backend (`.env`)
```env
NODE_ENV=development
PORT=8080
FRONTEND_URL=http://localhost:3000

# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=your-service-role-key

# GitHub OAuth
GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret

# Google Cloud / Vertex AI
GCP_PROJECT_ID=your-gcp-project-id
VERTEX_AI_LOCATION=us-central1
GOOGLE_APPLICATION_CREDENTIALS=path/to/service-account-key.json
```

## API Endpoints

### GitHub Analysis
- `POST /api/github/analyze` - Analyze GitHub profile
- `GET /api/github/repositories/:userId` - Get user repositories
- `GET /api/github/micro-gigs/:userId` - Get work experience

### Profile
- `GET /api/profile/:userId` - Get user profile
- `PUT /api/profile/:userId` - Update profile
- `GET /api/profile/:userId/skills` - Get extracted skills
- `GET /api/profile/:userId/timeline` - Get work timeline

## Database Schema

**5 core tables:**
- `profiles` - User profiles with GitHub integration
- `repositories` - GitHub repositories with contributions
- `micro_gigs` - Issues/PRs as work experience
- `skills` - Extracted technical skills
- `work_timeline` - Chronological activity feed

All tables have Row Level Security (RLS) policies.

## Key Features

### Carreer Dreamer UX Patterns
✅ Step-based onboarding (4 steps with smooth transitions)
✅ Google Sans-inspired typography (Inter font)
✅ Professional animations (no gamification)
✅ Clean layout with generous whitespace
✅ Google blue accent color (#1a73e8)

### GitHub Integration
✅ Repository analysis
✅ Issue tracking and conversion to micro-gigs
✅ Pull request tracking
✅ Commit history analysis
✅ Language/skill extraction

### AI Features
✅ Skill mapping from code
✅ Issue → micro-gig structuring
✅ Resume bullet generation
✅ Validation (no hallucinations)

## Running the Full Stack

Terminal 1 (Frontend):
```bash
cd frontend
npm run dev
```

Terminal 2 (Backend):
```bash
cd backend
npm run dev
```

Visit **http://localhost:3000** to see the application.

## Deployment

### Frontend (Firebase Hosting)
```bash
cd frontend
npm run build
firebase deploy
```

### Backend (Google Cloud Run)
```bash
cd backend
gcloud run deploy github-hiring-signal \
  --source . \
  --platform managed \
  --region us-central1
```

## Development Notes

- Frontend uses placeholder Supabase credentials by default (for development)
- AI service uses pattern matching for MVP (Gemini integration ready)
- All animations follow Career Dreamer easing curves
- RLS policies ensure users only access their own data

## License

MIT

## Credits

Built with credibility in mind. No gamification, no fluff—just professional, verifiable work history.
