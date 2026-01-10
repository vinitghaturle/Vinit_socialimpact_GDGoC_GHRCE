import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { H1, H2, Body, BodyLarge } from '../components/design/Typography'
import Button from '../components/design/Button'
import Card, { CardContent } from '../components/design/Card'

export default function Landing() {
  const navigate = useNavigate()

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: 'easeOut' },
    },
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-brand-light">
      {/* Hero Section */}
      <motion.section
        className="container-centered pt-20 pb-32"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div className="max-w-4xl mx-auto text-center" variants={itemVariants}>
          <H1 className="mb-6">
            Build Your Hiring Profile with
            <br />
            <span className="text-brand-primary">Verified GitHub Work Experience</span>
          </H1>
          
          <BodyLarge className="mb-10 max-w-2xl mx-auto">
            Turn your GitHub contributions into credible hiring signals. 
            AI-powered skill mapping and resume generation backed by real, verifiable work.
          </BodyLarge>

          <motion.div variants={itemVariants}>
            <Button
              variant="primary"
              size="lg"
              onClick={() => navigate('/onboarding')}
              className="shadow-lg"
            >
              Build Your Profile
            </Button>
          </motion.div>
        </motion.div>

        {/* How It Works */}
        <motion.div 
          className="mt-24 grid md:grid-cols-3 gap-8 max-w-5xl mx-auto"
          variants={containerVariants}
        >
          {[
            {
              step: '1',
              title: 'Connect Your Accounts',
              description: 'Sign in with Google and link your GitHub account. We analyze your repositories, commits, and contributions.',
            },
            {
              step: '2',
              title: 'AI Analysis',
              description: 'Our AI extracts skills from your code, structures issues as work experience, and validates everything against real data.',
            },
            {
              step: '3',
              title: 'Professional Profile',
              description: 'Get a hiring-grade profile with verified work experience, extracted skills, and a resume ready to share with recruiters.',
            },
          ].map((item, index) => (
            <motion.div key={index} variants={itemVariants}>
              <Card className="h-full">
                <CardContent>
                  <div className="w-12 h-12 rounded-full bg-brand-primary text-white flex items-center justify-center text-xl font-medium mb-4">
                    {item.step}
                  </div>
                  <H2 className="text-xl mb-3">{item.title}</H2>
                  <Body>{item.description}</Body>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </motion.section>

      {/* Features Section */}
      <motion.section
        className="container-centered py-20 bg-white"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        <div className="max-w-4xl mx-auto">
          <H2 className="text-center mb-12">Why GitHub-Based Hiring Signals?</H2>
          
          <div className="space-y-8">
            {[
              {
                title: 'Verified Work Experience',
                description: 'Every project, issue, and pull request is verified against your actual GitHub activity. No resume embellishment.',
              },
              {
                title: 'AI-Powered Skill Mapping',
                description: 'Our AI analyzes your code to extract technical skills, but never hallucinates. Everything references real source code.',
              },
              {
                title: 'Micro-Gig Credentials',
                description: 'Convert GitHub issues and PRs into structured work experience that recruiters understand and trust.',
              },
              {
                title: 'Hiring-Grade Quality',
                description: 'No gamification, no fluff. Just professional, credible work history backed by verifiable data.',
              },
            ].map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, duration: 0.5 }}
              >
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-2 h-2 bg-brand-primary rounded-full mt-2" />
                  <div>
                    <h4 className="font-medium text-neutral-900 mb-2">{feature.title}</h4>
                    <Body className="text-neutral-600">{feature.description}</Body>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* CTA Section */}
      <motion.section
        className="container-centered py-20"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
      >
        <div className="max-w-2xl mx-auto text-center">
          <H2 className="mb-6">Ready to Build Your Profile?</H2>
          <BodyLarge className="mb-8">
            Join developers building credible hiring signals from real work experience.
          </BodyLarge>
          <Button
            variant="primary"
            size="lg"
            onClick={() => navigate('/onboarding')}
          >
            Get Started
          </Button>
        </div>
      </motion.section>

      {/* Footer */}
      <footer className="container-centered py-8 border-t border-neutral-200">
        <p className="text-center text-sm text-neutral-600">
          © 2026 GitHub Hiring Signal. Built with credibility in mind.
        </p>
      </footer>
    </div>
  )
}
