-- GitHub Hiring Signal MVP - Database Schema
-- This schema supports the core functionality of converting GitHub activity into hiring signals

-- Enable UUID extension for user IDs
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- PROFILES TABLE
-- =====================================================
-- Extends Supabase auth.users with additional profile information
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT,
  bio TEXT,
  profile_photo_url TEXT,
  github_username TEXT,
  github_access_token TEXT, -- Encrypted by Supabase
  analysis_status TEXT DEFAULT 'pending' CHECK (analysis_status IN ('pending', 'analyzing', 'complete', 'error')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Users can only view and update their own profile
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Index for faster lookups
CREATE INDEX idx_profiles_github_username ON profiles(github_username);
CREATE INDEX idx_profiles_analysis_status ON profiles(analysis_status);

-- =====================================================
-- REPOSITORIES TABLE
-- =====================================================
-- Stores GitHub repositories the user has contributed to
CREATE TABLE IF NOT EXISTS repositories (
  id SERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  repo_name TEXT NOT NULL,
  repo_url TEXT NOT NULL,
  repo_description TEXT,
  language TEXT,
  stars INTEGER DEFAULT 0,
  forks INTEGER DEFAULT 0,
  contributions_count INTEGER DEFAULT 0,
  first_commit_date TIMESTAMPTZ,
  last_commit_date TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE repositories ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Users can only view their own repositories
CREATE POLICY "Users can view own repositories" ON repositories
  FOR SELECT USING (auth.uid() = user_id);

-- Indexes
CREATE INDEX idx_repositories_user_id ON repositories(user_id);
CREATE INDEX idx_repositories_language ON repositories(language);

-- =====================================================
-- MICRO_GIGS TABLE
-- =====================================================
-- GitHub issues/PRs converted into work experience entries
CREATE TABLE IF NOT EXISTS micro_gigs (
  id SERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  repository_id INTEGER REFERENCES repositories(id) ON DELETE SET NULL,
  gig_type TEXT NOT NULL CHECK (gig_type IN ('issue', 'pr', 'commit_series')),
  title TEXT NOT NULL,
  description TEXT,
  github_url TEXT NOT NULL UNIQUE,
  status TEXT CHECK (status IN ('completed', 'merged', 'closed')),
  completed_at TIMESTAMPTZ,
  resume_bullet TEXT, -- AI-generated professional description
  ai_confidence_score FLOAT CHECK (ai_confidence_score >= 0 AND ai_confidence_score <= 1),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE micro_gigs ENABLE ROW LEVEL SECURITY;

-- RLS Policy
CREATE POLICY "Users can view own micro-gigs" ON micro_gigs
  FOR SELECT USING (auth.uid() = user_id);

-- Indexes
CREATE INDEX idx_micro_gigs_user_id ON micro_gigs(user_id);
CREATE INDEX idx_micro_gigs_repository_id ON micro_gigs(repository_id);
CREATE INDEX idx_micro_gigs_completed_at ON micro_gigs(completed_at DESC);

-- =====================================================
-- SKILLS TABLE
-- =====================================================
-- Skills extracted from GitHub code and activity
CREATE TABLE IF NOT EXISTS skills (
  id SERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  skill_name TEXT NOT NULL,
  skill_category TEXT CHECK (skill_category IN ('language', 'framework', 'tool', 'platform', 'other')),
  confidence_score FLOAT CHECK (confidence_score >= 0 AND confidence_score <= 1),
  evidence_count INTEGER DEFAULT 1, -- How many repos/commits show this skill
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, skill_name)
);

-- Enable RLS
ALTER TABLE skills ENABLE ROW LEVEL SECURITY;

-- RLS Policy
CREATE POLICY "Users can view own skills" ON skills
  FOR SELECT USING (auth.uid() = user_id);

-- Indexes
CREATE INDEX idx_skills_user_id ON skills(user_id);
CREATE INDEX idx_skills_category ON skills(skill_category);
CREATE INDEX idx_skills_confidence ON skills(confidence_score DESC);

-- =====================================================
-- WORK_TIMELINE TABLE
-- =====================================================
-- Chronological timeline of all GitHub activity for the user
CREATE TABLE IF NOT EXISTS work_timeline (
  id SERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL CHECK (event_type IN ('commit', 'pr_merged', 'issue_completed', 'repo_created')),
  event_date TIMESTAMPTZ NOT NULL,
  repository_id INTEGER REFERENCES repositories(id) ON DELETE SET NULL,
  micro_gig_id INTEGER REFERENCES micro_gigs(id) ON DELETE SET NULL,
  details JSONB, -- Additional metadata
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE work_timeline ENABLE ROW LEVEL SECURITY;

-- RLS Policy
CREATE POLICY "Users can view own timeline" ON work_timeline
  FOR SELECT USING (auth.uid() = user_id);

-- Indexes
CREATE INDEX idx_work_timeline_user_id ON work_timeline(user_id);
CREATE INDEX idx_work_timeline_event_date ON work_timeline(event_date DESC);
CREATE INDEX idx_work_timeline_event_type ON work_timeline(event_type);

-- =====================================================
-- FUNCTIONS
-- =====================================================

-- Function to automatically update 'updated_at' timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-update 'updated_at' on profiles
CREATE TRIGGER update_profiles_updated_at
BEFORE UPDATE ON profiles
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- INITIAL DATA / SEED (Optional)
-- =====================================================

-- Add common skill categories for validation
-- (This can be expanded based on actual usage patterns)

COMMENT ON TABLE profiles IS 'User profiles extending Supabase auth with GitHub integration';
COMMENT ON TABLE repositories IS 'GitHub repositories where user has made contributions';
COMMENT ON TABLE micro_gigs IS 'Individual GitHub issues/PRs structured as work experience';
COMMENT ON TABLE skills IS 'Technical skills extracted from code analysis';
COMMENT ON TABLE work_timeline IS 'Chronological activity feed of all GitHub work';
