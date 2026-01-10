import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { H1, H2, H3, Body, BodyLarge } from '../components/design/Typography'
import Button from '../components/design/Button'
import Card, { CardHeader, CardTitle, CardContent } from '../components/design/Card'

const API_URL = import.meta.env.VITE_API_BASE_URL 
console.log("API BASE:", import.meta.env.VITE_API_BASE_URL);

export default function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState(null)
  const [submissions, setSubmissions] = useState([])
  const [resumeBullets, setResumeBullets] = useState([])
  const [skillsMap, setSkillsMap] = useState({})

  useEffect(() => {
    if (!user) {
      navigate('/onboarding')
      return
    }

    fetchDashboardData()
  }, [user, navigate])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)

      // Fetch submission stats
      const statsRes = await fetch(`${API_URL}/api/submissions/${user.id}/stats`)
      if (statsRes.ok) {
        const statsData = await statsRes.json()
        setStats(statsData.stats)
      }

      // Fetch submissions
      const submissionsRes = await fetch(`${API_URL}/api/submissions/${user.id}`)
      if (submissionsRes.ok) {
        const submissionsData = await submissionsRes.json()
        setSubmissions(submissionsData.submissions || [])
        
        // Calculate skills from verified submissions
        calculateSkills(submissionsData.submissions || [])
      }

      // Fetch resume bullets
      const bulletsRes = await fetch(`${API_URL}/api/profile/${user.id}/resume-bullets`)
      if (bulletsRes.ok) {
        const bulletsData = await bulletsRes.json()
        setResumeBullets(bulletsData.bullets || [])
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const calculateSkills = (submissions) => {
    const skills = {}
    
    submissions
      .filter(s => s.verification_status === 'verified')
      .forEach(submission => {
        const techStack = submission.micro_gigs?.tech_stack || []
        techStack.forEach(skill => {
          if (!skills[skill]) {
            skills[skill] = { count: 0, hours: 0 }
          }
          skills[skill].count += 1
          skills[skill].hours += submission.hours_credited || 0
        })
      })
    
    setSkillsMap(skills)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-primary mx-auto mb-4" />
          <Body>Loading your dashboard...</Body>
        </div>
      </div>
    )
  }

  const verifiedSubmissions = submissions.filter(s => s.verification_status === 'verified')
  const skillsArray = Object.entries(skillsMap)
    .map(([skill, data]) => ({ skill, ...data }))
    .sort((a, b) => b.hours - a.hours)

  return (
    <div className="min-h-screen bg-brand-light">
      {/* Header */}
      <header className="bg-white border-b border-neutral-200">
        <div className="container-centered py-4">
          <div className="flex items-center justify-between">
            <H3>GitHub Hiring Signal</H3>
            <div className="flex items-center space-x-4">
              <Button variant="ghost" onClick={() => navigate('/recommendations')}>
                Recommendations
              </Button>
              <Button variant="ghost" onClick={() => navigate('/profile')}>
                Profile
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container-centered py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Header Section */}
          <div className="mb-8">
            <H1 className="mb-2">Your Dashboard</H1>
            <BodyLarge className="text-neutral-600">
              Track your verified open-source contributions
            </BodyLarge>
          </div>

          {/* Stats Cards */}
          <div className="grid md:grid-cols-4 gap-6 mb-12">
            <Card>
              <CardContent className="p-6">
                <Body className="text-neutral-600 mb-2">Total Hours</Body>
                <H2 className="text-brand-primary">{stats?.total_hours || 0}</H2>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <Body className="text-neutral-600 mb-2">Verified PRs</Body>
                <H2 className="text-green-600">{stats?.verified || 0}</H2>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <Body className="text-neutral-600 mb-2">Skills Used</Body>
                <H2>{skillsArray.length}</H2>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <Body className="text-neutral-600 mb-2">Resume Bullets</Body>
                <H2>{resumeBullets.length}</H2>
              </CardContent>
            </Card>
          </div>

          {/* Skills Demonstrated */}
          {skillsArray.length > 0 && (
            <div className="mb-12">
              <H2 className="mb-6">Skills Demonstrated</H2>
              <Card>
                <CardContent className="p-6">
                  <div className="grid md:grid-cols-2 gap-4">
                    {skillsArray.map(({ skill, count, hours }) => (
                      <div key={skill} className="flex items-center justify-between p-4 bg-brand-light rounded-lg">
                        <div>
                          <Body className="font-medium">{skill}</Body>
                          <Body className="text-sm text-neutral-600">
                            {count} {count === 1 ? 'PR' : 'PRs'}
                          </Body>
                        </div>
                        <div className="text-right">
                          <Body className="font-medium text-brand-primary">{hours}hrs</Body>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Resume Timeline */}
          {resumeBullets.length > 0 && (
            <div className="mb-12">
              <H2 className="mb-6">Resume Timeline</H2>
              <Card>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    {resumeBullets.map((bullet, index) => (
                      <div key={index} className="border-l-4 border-brand-primary pl-4 py-2">
                        <Body className="mb-2">{bullet.bullet_text}</Body>
                        <div className="flex items-center gap-4">
                          <Body className="text-xs text-neutral-500">
                            {new Date(bullet.created_at).toLocaleDateString('en-US', {
                              month: 'short',
                              year: 'numeric'
                            })}
                          </Body>
                          <div className="flex gap-2">
                            {bullet.tech_stack?.slice(0, 3).map((tech, i) => (
                              <span key={i} className="px-2 py-0.5 bg-brand-light text-brand-primary rounded text-xs">
                                {tech}
                              </span>
                            ))}
                          </div>
                          <a
                            href={bullet.pr_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-brand-primary hover:underline ml-auto"
                          >
                            View PR →
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Recent Submissions */}
          {submissions.length > 0 && (
            <div className="mb-12">
              <H2 className="mb-6">Recent Submissions</H2>
              <Card>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    {submissions.slice(0, 5).map((submission, index) => (
                      <div key={index} className="flex items-start justify-between p-4 bg-neutral-50 rounded-lg">
                        <div className="flex-1">
                          <Body className="font-medium mb-1">
                            {submission.micro_gigs?.title || 'Untitled Gig'}
                          </Body>
                          <Body className="text-sm text-neutral-600 mb-2">
                            {submission.explanation}
                          </Body>
                          <div className="flex items-center gap-3">
                            <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                              submission.verification_status === 'verified'
                                ? 'bg-green-100 text-green-800'
                                : submission.verification_status === 'pending'
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-red-100 text-red-800'
                            }`}>
                              {submission.verification_status}
                            </span>
                            <Body className="text-xs text-neutral-500">
                              {submission.hours_credited || 0} hours credited
                            </Body>
                            <Body className="text-xs text-neutral-500">
                              {new Date(submission.submitted_at).toLocaleDateString()}
                            </Body>
                          </div>
                        </div>
                        <a
                          href={submission.pr_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-brand-primary hover:underline text-sm ml-4"
                        >
                          View PR →
                        </a>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Empty State */}
          {verifiedSubmissions.length === 0 && (
            <Card className="text-center p-12">
              <H2 className="mb-4">No Verified Contributions Yet</H2>
              <Body className="text-neutral-600 mb-6">
                Start contributing to open-source projects to build your profile
              </Body>
              <Button variant="primary" size="lg" onClick={() => navigate('/recommendations')}>
                Browse Recommendations
              </Button>
            </Card>
          )}

          {/* Public Profile Link */}
          <div className="mt-12 text-center p-8 bg-white rounded-lg border border-neutral-200">
            <H3 className="mb-4">Share Your Profile</H3>
            <Body className="text-neutral-600 mb-4">
              Your verified contributions are available at:
            </Body>
            <div className="flex items-center justify-center gap-2 mb-4">
              <code className="px-4 py-2 bg-neutral-100 rounded text-sm">
                {window.location.origin}/profile/{user.id}
              </code>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  navigator.clipboard.writeText(`${window.location.origin}/profile/${user.id}`)
                  alert('Link copied to clipboard!')
                }}
              >
                Copy
              </Button>
            </div>
            <Body className="text-xs text-neutral-500">
              Share this link with recruiters and on your resume
            </Body>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
