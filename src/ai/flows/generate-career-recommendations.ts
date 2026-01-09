'use server';

/**
 * @fileOverview Recommends projects and micro-gigs based on the user's Career Readiness Vector and desired job titles.
 *
 * - generateCareerRecommendations - A function that handles the generation of career recommendations.
 * - GenerateCareerRecommendationsInput - The input type for the generateCareerRecommendations function.
 * - GenerateCareerRecommendationsOutput - The return type for the generateCareerRecommendations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CareerReadinessVectorSchema = z.object({
  background: z.string().describe('User background.'),
  skills: z.array(z.string()).describe('User skills.'),
  constraints: z.string().describe('User constraints.'),
});

const GenerateCareerRecommendationsInputSchema = z.object({
  careerReadinessVector: CareerReadinessVectorSchema.describe('User\s career readiness vector.'),
  desiredJobTitles: z.array(z.string()).describe('Desired job titles.'),
});
export type GenerateCareerRecommendationsInput = z.infer<
  typeof GenerateCareerRecommendationsInputSchema
>;

const ProjectRecommendationSchema = z.object({
  projectName: z.string().describe('The name of the project.'),
  projectDescription: z.string().describe('A brief description of the project.'),
  skillsNeeded: z.array(z.string()).describe('The skills needed for the project.'),
  difficulty: z.enum(['Beginner', 'Intermediate', 'Advanced']).describe('The difficulty level of the project.'),
});

const MicroGigRecommendationSchema = z.object({
  microGigTitle: z.string().describe('The title of the micro-gig.'),
  microGigDescription: z.string().describe('A brief description of the micro-gig.'),
  skillsNeeded: z.array(z.string()).describe('The skills needed for the micro-gig.'),
  estimatedTime: z.string().describe('The estimated time to complete the micro-gig.'),
  deliverables: z.string().describe('The expected deliverables for the micro-gig.'),
});

const GenerateCareerRecommendationsOutputSchema = z.object({
  projectRecommendations: z.array(ProjectRecommendationSchema).describe('Recommended projects.'),
  microGigRecommendations: z.array(MicroGigRecommendationSchema).describe('Recommended micro-gigs.'),
});
export type GenerateCareerRecommendationsOutput = z.infer<
  typeof GenerateCareerRecommendationsOutputSchema
>;

export async function generateCareerRecommendations(
  input: GenerateCareerRecommendationsInput
): Promise<GenerateCareerRecommendationsOutput> {
  return generateCareerRecommendationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateCareerRecommendationsPrompt',
  input: {schema: GenerateCareerRecommendationsInputSchema},
  output: {schema: GenerateCareerRecommendationsOutputSchema},
  prompt: `You are a career advisor. Analyze the user's career readiness and desired job titles, and recommend projects and micro-gigs to help them bridge their skill gaps.

Career Readiness Vector:
Background: {{{careerReadinessVector.background}}}
Skills: {{#each careerReadinessVector.skills}}- {{{this}}}\n{{/each}}
Constraints: {{{careerReadinessVector.constraints}}}

Desired Job Titles: {{#each desiredJobTitles}}- {{{this}}}\n{{/each}}

Based on this information, suggest a list of project recommendations and micro-gig recommendations.

Project Recommendations:
- Project Name: [Name of the project]
- Project Description: [Brief description of the project]
- Skills Needed: [List of skills needed for the project]
- Difficulty: [Beginner, Intermediate, Advanced]

Micro-Gig Recommendations:
- Micro-Gig Title: [Title of the micro-gig]
- Micro-Gig Description: [Brief description of the micro-gig]
- Skills Needed: [List of skills needed for the micro-gig]
- Estimated Time: [Estimated time to complete the micro-gig]
- Deliverables: [Expected deliverables for the micro-gig]

Ensure your recommendations are tailored to the user's background, skills, constraints, and desired job titles.

Output in JSON format:
{{outputFormat schema=GenerateCareerRecommendationsOutputSchema}}
`,
});

const generateCareerRecommendationsFlow = ai.defineFlow(
  {
    name: 'generateCareerRecommendationsFlow',
    inputSchema: GenerateCareerRecommendationsInputSchema,
    outputSchema: GenerateCareerRecommendationsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
