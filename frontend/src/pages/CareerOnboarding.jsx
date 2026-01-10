import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabaseClient'
import { H1, H2, Body, BodyLarge } from '../components/design/Typography'
import Button from '../components/design/Button'
import StepIndicator, { StepLabel } from '../components/design/StepIndicator'
import ProgressBar from '../components/design/ProgressBar'
import Card, { CardContent } from '../components/design/Card'

const TOTAL_STEPS = 5

// Predefined options
const USER_TYPES = [
  { value: 'student', label: 'Student', icon: '🎓', description: 'Currently pursuing a degree' },
  { value: 'fresher', label: 'Fresher', icon: '🌱', description: 'Recently graduated, looking for first job' },
  { value: 'career_switcher', label: 'Career Switcher', icon: '🔄', description: 'Transitioning from another field' }
]

const TARGET_ROLES = [
  'Frontend Developer',
  'Backend Developer',
  'Data / ML Engineer',
  'Cloud / DevOps Engineer',
  'Mobile Developer',
  'Full Stack Developer'
]

const TECH_STACKS = [
  'React', 'Vue', 'Angular', 'Node.js', 'Python', 'Java', 
  'Go', 'Rust', 'TypeScript', 'Docker', 'Kubernetes', 
  'AWS', 'GCP', 'Azure', 'PostgreSQL', 'MongoDB'
]

const SKILLS = [
  'JavaScript', 'Python', 'Java', 'C++', 'Go', 'Rust',
  'React', 'Vue', 'Angular', 'Node.js', 'Express', 'Django',
  'Flask', 'Spring Boot', 'Docker', 'Kubernetes', 'AWS',
  'GCP', 'Azure', 'PostgreSQL', 'MongoDB', 'Redis',
  'Git', 'CI/CD', 'Testing', 'System Design'
]

const PROFICIENCY_LEVELS = [
  { value: 'never', label: 'Never Used', color: 'bg-gray-200' },
  { value: 'academic', label: 'Academic Only', color: 'bg-yellow-200' },
  { value: 'small_projects', label: 'Small Projects', color: 'bg-blue-200' },
  { value: 'production', label: 'Production Experience', color: 'bg-green-200' }
]

const GOALS = [
  { value: 'job_readiness', label: 'Job Readiness', icon: '💼' },
  { value: 'portfolio', label: 'Build Portfolio', icon: '📁' },
  { value: 'open_source', label: 'Open Source Credibility', icon: '⭐' }
]

export default function CareerOnboarding() {
  const [currentStep, setCurrentStep] = useState(1)
  const [direction, setDirection] = useState(1)
  const navigate = useNavigate()
  const { user } = useAuth()
  
  // Form state
  const [userType, setUserType] = useState('')
  const [selectedRoles, setSelectedRoles] = useState([])
  const [education, setEducation] = useState({ degree: '', stream: '', year: '' })
  const [skillLevels, setSkillLevels] = useState({})
  const [constraints, setConstraints] = useState({
    hoursPerWeek: '',
    techStack: [],
    goal: ''
  })

  const progress = (currentStep / TOTAL_STEPS) * 100

  // Check if user is authenticated
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-light">
        <Card className="p-8 max-w-md">
          <H2 className="mb-4 text-center">Auth Required</H2>
          <Body className="text-center text-neutral-600 mb-6">
            Please complete the initial onboarding to access career profile setup.
          </Body>
          <Button variant="primary" onClick={() => navigate('/onboarding')} className="w-full">
            Go to Onboarding
          </Button>
        </Card>
      </div>
    )
  }

  const goToNextStep = () => {
    if (currentStep < TOTAL_STEPS) {
      setDirection(1)
      setCurrentStep(currentStep + 1)
    }
  }

  const goToPreviousStep = () => {
    if (currentStep > 1) {
      setDirection(-1)
      setCurrentStep(currentStep - 1)
    }
  }

  const handleSubmit = async () => {
    try {
      // Save career profile
      const { error: profileError } = await supabase
        .from('career_profiles')
        .upsert({
          id: user.id,
          user_type: userType,
          target_role_1: selectedRoles[0],
          target_role_2: selectedRoles[1] || null,
          degree: education.degree,
          stream: education.stream,
          graduation_year: parseInt(education.year),
          hours_per_week: parseInt(constraints.hoursPerWeek),
          goal: constraints.goal,
          preferred_tech_stack: constraints.techStack
        })

      if (profileError) throw profileError

      // Save skill levels
      const skillData = Object.entries(skillLevels)
        .filter(([_, level]) => level !== 'never')
        .map(([skill, level]) => ({
          user_id: user.id,
          skill_name: skill,
          proficiency: level
        }))

      if (skillData.length > 0) {
        const { error: skillsError } = await supabase
          .from('skill_levels')
          .upsert(skillData, { onConflict: 'user_id,skill_name' })

        if (skillsError) throw skillsError
      }

      // Redirect to recommendations
      navigate('/recommendations')
    } catch (error) {
      console.error('Error saving career profile:', error)
      alert('Failed to save profile: ' + error.message)
    }
  }

  const slideVariants = {
    enter: (direction) => ({
      x: direction > 0 ? '100%' : '-100%',
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (direction) => ({
      x: direction > 0 ? '-100%' : '100%',
      opacity: 0,
    }),
  }

  const transition = {
    duration: 0.4,
    ease: [0.16, 1, 0.3, 1],
  }

  return (
    <div className="step-container bg-gradient-to-b from-white to-brand-light">
      <div className="step-content">
        <div className="mb-8 space-y-4">
          <StepIndicator currentStep={currentStep} totalSteps={TOTAL_STEPS} />
          <StepLabel currentStep={currentStep} totalSteps={TOTAL_STEPS} />
          <ProgressBar progress={progress} />
        </div>

        <div className="relative overflow-hidden" style={{ minHeight: '500px', maxHeight: 'calc(100vh - 250px)' }}>
          <AnimatePresence initial={false} custom={direction} mode="wait">
            <motion.div
              key={currentStep}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={transition}
              className="absolute w-full h-full overflow-y-auto"
            >
              {currentStep === 1 && (
                <UserTypeStep
                  selected={userType}
                  onSelect={setUserType}
                  onNext={goToNextStep}
                />
              )}
              {currentStep === 2 && (
                <TargetRolesStep
                  selected={selectedRoles}
                  onSelect={setSelectedRoles}
                  onNext={goToNextStep}
                  onBack={goToPreviousStep}
                />
              )}
              {currentStep === 3 && (
                <EducationStep
                  data={education}
                  onChange={setEducation}
                  onNext={goToNextStep}
                  onBack={goToPreviousStep}
                />
              )}
              {currentStep === 4 && (
                <SkillsStep
                  skillLevels={skillLevels}
                  onChange={setSkillLevels}
                  onNext={goToNextStep}
                  onBack={goToPreviousStep}
                />
              )}
              {currentStep === 5 && (
                <ConstraintsStep
                  data={constraints}
                  onChange={setConstraints}
                  onBack={goToPreviousStep}
                  onSubmit={handleSubmit}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

// Step 1: User Type
function UserTypeStep({ selected, onSelect, onNext }) {
  return (
    <Card className="p-8 sm:p-12">
      <H2 className="mb-4 text-center">What describes you best?</H2>
      <BodyLarge className="mb-8 text-center text-neutral-600">
        This helps us tailor recommendations to your experience level
      </BodyLarge>

      <div className="grid gap-4 max-w-2xl mx-auto">
        {USER_TYPES.map((type) => (
          <button
            key={type.value}
            onClick={() => onSelect(type.value)}
            className={`p-6 rounded-lg border-2 transition-all text-left hover:border-brand-primary ${
              selected === type.value
                ? 'border-brand-primary bg-brand-light'
                : 'border-neutral-200'
            }`}
          >
            <div className="flex items-start space-x-4">
              <span className="text-4xl">{type.icon}</span>
              <div>
                <h3 className="font-medium text-lg mb-1">{type.label}</h3>
                <Body className="text-neutral-600">{type.description}</Body>
              </div>
            </div>
          </button>
        ))}
      </div>

      <div className="mt-8 text-center">
        <Button
          variant="primary"
          size="lg"
          onClick={onNext}
          disabled={!selected}
        >
          Continue
        </Button>
      </div>
    </Card>
  )
}

// Step 2: Target Roles
function TargetRolesStep({ selected, onSelect, onNext, onBack }) {
  const handleToggle = (role) => {
    if (selected.includes(role)) {
      onSelect(selected.filter(r => r !== role))
    } else if (selected.length < 2) {
      onSelect([...selected, role])
    }
  }

  return (
    <Card className="p-8 sm:p-12">
      <H2 className="mb-4 text-center">What roles are you targeting?</H2>
      <BodyLarge className="mb-2 text-center text-neutral-600">
        Select up to 2 roles
      </BodyLarge>
      <Body className="mb-8 text-center text-sm text-neutral-500">
        {selected.length}/2 selected
      </Body>

      <div className="grid sm:grid-cols-2 gap-3 max-w-2xl mx-auto">
        {TARGET_ROLES.map((role) => (
          <button
            key={role}
            onClick={() => handleToggle(role)}
            disabled={!selected.includes(role) && selected.length >= 2}
            className={`p-4 rounded-lg border-2 transition-all ${
              selected.includes(role)
                ? 'border-brand-primary bg-brand-light'
                : 'border-neutral-200 hover:border-brand-primary'
            } ${!selected.includes(role) && selected.length >= 2 ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <Body className="font-medium">{role}</Body>
          </button>
        ))}
      </div>

      <div className="mt-8 flex justify-between max-w-2xl mx-auto">
        <Button variant="ghost" onClick={onBack}>
          Back
        </Button>
        <Button
          variant="primary"
          size="lg"
          onClick={onNext}
          disabled={selected.length === 0}
        >
          Continue
        </Button>
      </div>
    </Card>
  )
}

// Step 3: Education
function EducationStep({ data, onChange, onNext, onBack }) {
  const currentYear = new Date().getFullYear()
  const years = Array.from({ length: 10 }, (_, i) => currentYear - 5 + i)

  return (
    <Card className="p-8 sm:p-12">
      <H2 className="mb-4 text-center">Education Background</H2>
      <BodyLarge className="mb-8 text-center text-neutral-600">
        Tell us about your education
      </BodyLarge>

      <div className="max-w-md mx-auto space-y-6">
        <div>
          <label className="block text-sm font-medium mb-2">Degree</label>
          <input
            type="text"
            value={data.degree}
            onChange={(e) => onChange({ ...data, degree: e.target.value })}
            placeholder="e.g., B.Tech, B.Sc, M.S"
            className="w-full px-4 py-3 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Stream/Major</label>
          <input
            type="text"
            value={data.stream}
            onChange={(e) => onChange({ ...data, stream: e.target.value })}
            placeholder="e.g., Computer Science, IT"
            className="w-full px-4 py-3 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Graduation Year</label>
          <select
            value={data.year}
            onChange={(e) => onChange({ ...data, year: e.target.value })}
            className="w-full px-4 py-3 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent"
          >
            <option value="">Select year</option>
            {years.map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-8 flex justify-between max-w-md mx-auto">
        <Button variant="ghost" onClick={onBack}>
          Back
        </Button>
        <Button
          variant="primary"
          size="lg"
          onClick={onNext}
          disabled={!data.degree || !data.stream || !data.year}
        >
          Continue
        </Button>
      </div>
    </Card>
  )
}

// Step 4: Skills
function SkillsStep({ skillLevels, onChange, onNext, onBack }) {
  const handleLevelChange = (skill, level) => {
    onChange({ ...skillLevels, [skill]: level })
  }

  return (
    <Card className="p-6 sm:p-8">
      <H2 className="mb-4 text-center">Skills Assessment</H2>
      <BodyLarge className="mb-2 text-center text-neutral-600">
        Rate your proficiency in each skill
      </BodyLarge>
      <Body className="mb-8 text-center text-sm text-neutral-500">
        No free-text - select from predefined levels only
      </Body>

      <div className="max-w-4xl mx-auto overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b-2 border-neutral-200">
              <th className="text-left py-3 px-2 font-medium">Skill</th>
              {PROFICIENCY_LEVELS.map(level => (
                <th key={level.value} className="text-center py-3 px-2 text-xs sm:text-sm">
                  {level.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SKILLS.map((skill, index) => (
              <tr key={skill} className={index % 2 === 0 ? 'bg-neutral-50' : ''}>
                <td className="py-3 px-2 font-medium text-sm">{skill}</td>
                {PROFICIENCY_LEVELS.map(level => (
                  <td key={level.value} className="text-center py-3 px-2">
                    <button
                      onClick={() => handleLevelChange(skill, level.value)}
                      className={`w-8 h-8 rounded-full border-2 transition-all ${
                        skillLevels[skill] === level.value
                          ? `${level.color} border-brand-primary scale-110`
                          : 'border-neutral-300 hover:border-brand-primary'
                      }`}
                      title={level.label}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-8 flex justify-between max-w-4xl mx-auto">
        <Button variant="ghost" onClick={onBack}>
          Back
        </Button>
        <Button
          variant="primary"
          size="lg"
          onClick={onNext}
          disabled={Object.keys(skillLevels).length === 0}
        >
          Continue
        </Button>
      </div>
    </Card>
  )
}

// Step 5: Constraints
function ConstraintsStep({ data, onChange, onBack, onSubmit }) {
  const handleTechToggle = (tech) => {
    if (data.techStack.includes(tech)) {
      onChange({ ...data, techStack: data.techStack.filter(t => t !== tech) })
    } else {
      onChange({ ...data, techStack: [...data.techStack, tech] })
    }
  }

  return (
    <Card className="p-8 sm:p-12">
      <H2 className="mb-4 text-center">Your Constraints & Goals</H2>
      <BodyLarge className="mb-8 text-center text-neutral-600">
        Help us recommend the right projects for you
      </BodyLarge>

      <div className="max-w-2xl mx-auto space-y-8">
        {/* Hours per week */}
        <div>
          <label className="block text-sm font-medium mb-3">
            How many hours per week can you dedicate?
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { value: '5', label: '<5 hrs' },
              { value: '10', label: '5-10 hrs' },
              { value: '15', label: '10-20 hrs' },
              { value: '25', label: '>20 hrs' }
            ].map(option => (
              <button
                key={option.value}
                onClick={() => onChange({ ...data, hoursPerWeek: option.value })}
                className={`p-4 rounded-lg border-2 transition-all ${
                  data.hoursPerWeek === option.value
                    ? 'border-brand-primary bg-brand-light'
                    : 'border-neutral-200 hover:border-brand-primary'
                }`}
              >
                <Body className="font-medium text-center">{option.label}</Body>
              </button>
            ))}
          </div>
        </div>

        {/* Preferred tech stack */}
        <div>
          <label className="block text-sm font-medium mb-3">
            Preferred Tech Stack (select all that apply)
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {TECH_STACKS.map(tech => (
              <button
                key={tech}
                onClick={() => handleTechToggle(tech)}
                className={`p-2 rounded-lg border transition-all text-sm ${
                  data.techStack.includes(tech)
                    ? 'border-brand-primary bg-brand-light'
                    : 'border-neutral-200 hover:border-brand-primary'
                }`}
              >
                {tech}
              </button>
            ))}
          </div>
        </div>

        {/* Goal */}
        <div>
          <label className="block text-sm font-medium mb-3">
            What's your primary goal?
          </label>
          <div className="grid gap-3">
            {GOALS.map(goal => (
              <button
                key={goal.value}
                onClick={() => onChange({ ...data, goal: goal.value })}
                className={`p-4 rounded-lg border-2 transition-all text-left ${
                  data.goal === goal.value
                    ? 'border-brand-primary bg-brand-light'
                    : 'border-neutral-200 hover:border-brand-primary'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">{goal.icon}</span>
                  <Body className="font-medium">{goal.label}</Body>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-8 flex justify-between max-w-2xl mx-auto">
        <Button variant="ghost" onClick={onBack}>
          Back
        </Button>
        <Button
          variant="primary"
          size="lg"
          onClick={onSubmit}
          disabled={!data.hoursPerWeek || data.techStack.length === 0 || !data.goal}
        >
          Complete Profile
        </Button>
      </div>
    </Card>
  )
}

