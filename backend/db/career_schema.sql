-- Career Development Platform - Extended Schema
-- Adds career profile, skill levels, readiness vectors, and micro-gig system

-- =====================================================
-- CAREER PROFILES
-- =====================================================
CREATE TABLE IF NOT EXISTS career_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  user_type TEXT CHECK (user_type IN ('student', 'fresher', 'career_switcher')),
  target_role_1 TEXT NOT NULL,
  target_role_2 TEXT,
  degree TEXT,
  stream TEXT,
  graduation_year INTEGER,
  hours_per_week INTEGER CHECK (hours_per_week > 0 AND hours_per_week <= 168),
  goal TEXT CHECK (goal IN ('job_readiness', 'portfolio', 'open_source')),
  preferred_tech_stack TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE career_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own career profile" ON career_profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own career profile" ON career_profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own career profile" ON career_profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- =====================================================
-- SKILL LEVELS
-- =====================================================
CREATE TABLE IF NOT EXISTS skill_levels (
  id SERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  skill_name TEXT NOT NULL,
  proficiency TEXT NOT NULL CHECK (proficiency IN ('never', 'academic', 'small_projects', 'production')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, skill_name)
);

ALTER TABLE skill_levels ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own skill levels" ON skill_levels
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own skill levels" ON skill_levels
  FOR ALL USING (auth.uid() = user_id);

CREATE INDEX idx_skill_levels_user_id ON skill_levels(user_id);

-- =====================================================
-- CAREER READINESS VECTORS
-- =====================================================
CREATE TABLE IF NOT EXISTS career_readiness_vectors (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  target_role TEXT NOT NULL,
  skill_depth_score FLOAT CHECK (skill_depth_score >= 0 AND skill_depth_score <= 1),
  time_availability_score FLOAT CHECK (time_availability_score >= 0 AND time_availability_score <= 1),
  overall_readiness FLOAT CHECK (overall_readiness >= 0 AND overall_readiness <= 1),
  skill_gaps JSONB,
  difficulty_tier TEXT CHECK (difficulty_tier IN ('beginner', 'intermediate', 'advanced')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE career_readiness_vectors ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own readiness vectors" ON career_readiness_vectors
  FOR SELECT USING (auth.uid() = user_id);

CREATE INDEX idx_readiness_vectors_user_id ON career_readiness_vectors(user_id);

-- =====================================================
-- CRAWLED REPOSITORIES
-- =====================================================
CREATE TABLE IF NOT EXISTS crawled_repos (
  id SERIAL PRIMARY KEY,
  repo_full_name TEXT UNIQUE NOT NULL,
  repo_url TEXT NOT NULL,
  description TEXT,
  tech_stack TEXT[] NOT NULL,
  stars INTEGER DEFAULT 0,
  forks INTEGER DEFAULT 0,
  last_commit_date TIMESTAMPTZ,
  has_contributing BOOLEAN DEFAULT false,
  maintainer_activity_score FLOAT DEFAULT 0,
  avg_pr_merge_days INTEGER,
  language TEXT,
  is_active BOOLEAN DEFAULT true,
  crawled_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_crawled_repos_tech_stack ON crawled_repos USING GIN(tech_stack);
CREATE INDEX idx_crawled_repos_active ON crawled_repos(is_active) WHERE is_active = true;

-- =====================================================
-- OPEN ISSUES
-- =====================================================
CREATE TABLE IF NOT EXISTS open_issues (
  id SERIAL PRIMARY KEY,
  repo_id INTEGER NOT NULL REFERENCES crawled_repos(id) ON DELETE CASCADE,
  issue_number INTEGER NOT NULL,
  issue_url TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  body TEXT,
  labels TEXT[],
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ,
  comments_count INTEGER DEFAULT 0,
  clarity_score FLOAT CHECK (clarity_score >= 0 AND clarity_score <= 1),
  estimated_hours INTEGER CHECK (estimated_hours BETWEEN 2 AND 4),
  tech_stack_required TEXT[],
  is_active BOOLEAN DEFAULT true,
  UNIQUE(repo_id, issue_number)
);

CREATE INDEX idx_open_issues_repo_id ON open_issues(repo_id);
CREATE INDEX idx_open_issues_labels ON open_issues USING GIN(labels);
CREATE INDEX idx_open_issues_active ON open_issues(is_active) WHERE is_active = true;

-- =====================================================
-- MICRO GIGS (Updated from existing)
-- =====================================================
-- Drop existing micro_gigs table if it exists
DROP TABLE IF EXISTS micro_gigs CASCADE;

CREATE TABLE IF NOT EXISTS micro_gigs (
  id SERIAL PRIMARY KEY,
  issue_id INTEGER REFERENCES open_issues(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  tech_stack TEXT[] NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
  estimated_hours INTEGER NOT NULL CHECK (estimated_hours BETWEEN 2 AND 4),
  deliverables JSONB,
  pr_requirements JSONB,
  repo_url TEXT,
  issue_url TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_micro_gigs_tech_stack ON micro_gigs USING GIN(tech_stack);
CREATE INDEX idx_micro_gigs_difficulty ON micro_gigs(difficulty);
CREATE INDEX idx_micro_gigs_active ON micro_gigs(is_active) WHERE is_active = true;

-- =====================================================
-- GIG SUBMISSIONS
-- =====================================================
CREATE TABLE IF NOT EXISTS gig_submissions (
  id SERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  micro_gig_id INTEGER NOT NULL REFERENCES micro_gigs(id) ON DELETE CASCADE,
  pr_url TEXT NOT NULL,
  commit_hash TEXT,
  explanation TEXT CHECK (LENGTH(explanation) BETWEEN 50 AND 200),
  verification_status TEXT DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'rejected')),
  rejection_reason TEXT,
  hours_credited INTEGER,
  submitted_at TIMESTAMPTZ DEFAULT NOW(),
  verified_at TIMESTAMPTZ,
  UNIQUE(user_id, micro_gig_id)
);

ALTER TABLE gig_submissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own submissions" ON gig_submissions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own submissions" ON gig_submissions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE INDEX idx_gig_submissions_user_id ON gig_submissions(user_id);
CREATE INDEX idx_gig_submissions_status ON gig_submissions(verification_status);

-- =====================================================
-- RESUME BULLETS
-- =====================================================
CREATE TABLE IF NOT EXISTS resume_bullets (
  id SERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  gig_submission_id INTEGER NOT NULL REFERENCES gig_submissions(id) ON DELETE CASCADE,
  bullet_text TEXT NOT NULL CHECK (LENGTH(bullet_text) <= 150),
  pr_url TEXT NOT NULL,
  tech_stack TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(gig_submission_id)
);

ALTER TABLE resume_bullets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own resume bullets" ON resume_bullets
  FOR SELECT USING (auth.uid() = user_id);

CREATE INDEX idx_resume_bullets_user_id ON resume_bullets(user_id);

-- =====================================================
-- FUNCTIONS
-- =====================================================

-- Update for career_profiles
CREATE OR REPLACE FUNCTION update_career_profile_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_career_profiles_timestamp
BEFORE UPDATE ON career_profiles
FOR EACH ROW
EXECUTE FUNCTION update_career_profile_timestamp();

-- =====================================================
-- COMMENTS
-- =====================================================

COMMENT ON TABLE career_profiles IS 'User career profiles with target roles and constraints';
COMMENT ON TABLE skill_levels IS 'Structured skill proficiency levels (no free-text)';
COMMENT ON TABLE career_readiness_vectors IS 'AI-calculated career readiness scores';
COMMENT ON TABLE crawled_repos IS 'GitHub repositories crawled for open-source opportunities';
COMMENT ON TABLE open_issues IS 'GitHub issues filtered as good first issues';
COMMENT ON TABLE micro_gigs IS 'Structured 2-4 hour micro-tasks from GitHub issues';
COMMENT ON TABLE gig_submissions IS 'User submissions with PR links for verification';
COMMENT ON TABLE resume_bullets IS 'AI-generated ATS-friendly resume bullets from verified work';
