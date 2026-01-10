import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabaseClient'
import { H1, H2, Body } from '../components/design/Typography'
import Button from '../components/design/Button'
import Input, { Textarea } from '../components/design/Input'
import Card, { CardHeader, CardTitle, CardContent } from '../components/design/Card'

export default function Profile() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [profile, setProfile] = useState({
    full_name: '',
    bio: '',
    github_username: '',
  })

  useEffect(() => {
    if (!user) {
      navigate('/onboarding')
      return
    }
    
    fetchProfile()
  }, [user, navigate])

  const fetchProfile = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

      if (data) {
        setProfile({
          full_name: data.full_name || '',
          bio: data.bio || '',
          github_username: data.github_username || '',
        })
      }
    } catch (error) {
      console.error('Error fetching profile:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)

    try {
      const { error } = await supabase
        .from('profiles')
        .upsert({
          id: user.id,
          email: user.email,
          ...profile,
          updated_at: new Date().toISOString(),
        })

      if (error) throw error

      alert('Profile updated successfully!')
    } catch (error) {
      console.error('Error updating profile:', error)
      alert('Failed to update profile: ' + error.message)
    } finally {
      setSaving(false)
    }
  }

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-primary mx-auto mb-4" />
          <Body>Loading profile...</Body>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-brand-light">
      {/* Header */}
      <header className="bg-white border-b border-neutral-200">
        <div className="container-centered py-4">
          <div className="flex items-center justify-between">
            <H2>Profile Settings</H2>
            <div className="flex items-center space-x-4">
              <Button variant="ghost" onClick={() => navigate('/dashboard')}>
                Dashboard
              </Button>
              <Button variant="secondary" onClick={handleSignOut}>
                Sign Out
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
          className="max-w-2xl mx-auto"
        >
          <Card>
            <CardHeader>
              <CardTitle>Edit Your Profile</CardTitle>
              <Body className="text-neutral-600 mt-2">
                Update your profile information and preferences.
              </Body>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <Input
                    label="Full Name"
                    type="text"
                    value={profile.full_name}
                    onChange={(e) =>
                      setProfile({ ...profile, full_name: e.target.value })
                    }
                    placeholder="Enter your full name"
                  />
                </div>

                <div>
                  <Input
                    label="Email"
                    type="email"
                    value={user?.email || ''}
                    disabled
                    helperText="Email cannot be changed"
                  />
                </div>

                <div>
                  <Input
                    label="GitHub Username"
                    type="text"
                    value={profile.github_username}
                    onChange={(e) =>
                      setProfile({ ...profile, github_username: e.target.value })
                    }
                    placeholder="your-github-username"
                    helperText="Your GitHub username for profile linking"
                  />
                </div>

                <div>
                  <Textarea
                    label="Bio"
                    value={profile.bio}
                    onChange={(e) =>
                      setProfile({ ...profile, bio: e.target.value })
                    }
                    placeholder="Tell us about yourself..."
                    rows={4}
                    helperText="A brief description of your background and expertise"
                  />
                </div>

                <div className="flex justify-end space-x-4 pt-4">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => navigate('/dashboard')}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" variant="primary" loading={saving}>
                    Save Changes
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Privacy & Data */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Privacy & Data</CardTitle>
            </CardHeader>
            <CardContent>
              <Body className="text-neutral-600 mb-4">
                Your GitHub data is stored securely and used only to generate your profile.
                You can revoke access or delete your data at any time.
              </Body>
              <div className="space-y-3">
                <Button variant="secondary" className="w-full">
                  Revoke GitHub Access
                </Button>
                <Button variant="ghost" className="w-full text-red-600 hover:bg-red-50">
                  Delete All Data
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}
