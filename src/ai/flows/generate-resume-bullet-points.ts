'use server';

/**
 * @fileOverview Generates ATS-friendly resume bullet points from GitHub contribution data.
 *
 * - generateResumeBulletPoints - A function that generates resume bullet points.
 * - GenerateResumeBulletPointsInput - The input type for the generateResumeBulletPoints function.
 * - GenerateResumeBulletPointsOutput - The return type for the generateResumeBulletPoints function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateResumeBulletPointsInputSchema = z.object({
  githubDiff: z.string().describe('The diff from the GitHub contribution.'),
  issueDescription: z.string().describe('The description of the GitHub issue.'),
  maintainerComments: z.string().describe('Comments from the maintainer on the contribution.'),
  userInstructions: z.string().optional().describe('Optional instructions from the user on resume bullet point style.'),
});
export type GenerateResumeBulletPointsInput = z.infer<typeof GenerateResumeBulletPointsInputSchema>;

const GenerateResumeBulletPointsOutputSchema = z.object({
  bulletPoints: z.array(z.string()).describe('Generated resume bullet points.'),
});
export type GenerateResumeBulletPointsOutput = z.infer<typeof GenerateResumeBulletPointsOutputSchema>;

export async function generateResumeBulletPoints(input: GenerateResumeBulletPointsInput): Promise<GenerateResumeBulletPointsOutput> {
  return generateResumeBulletPointsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateResumeBulletPointsPrompt',
  input: {schema: GenerateResumeBulletPointsInputSchema},
  output: {schema: GenerateResumeBulletPointsOutputSchema},
  prompt: `You are a resume expert, skilled at creating impactful, ATS-friendly bullet points from technical contributions.

  Given the following information from a GitHub contribution, generate 3-5 resume bullet points that highlight the impact of the work. Focus on quantifiable results and action verbs.

  GitHub Diff: {{{githubDiff}}}
  Issue Description: {{{issueDescription}}}
  Maintainer Comments: {{{maintainerComments}}}

  {{#if userInstructions}}
  User Instructions: {{{userInstructions}}}
  {{/if}}

  Format the output as a JSON array of strings.`,
});

const generateResumeBulletPointsFlow = ai.defineFlow(
  {
    name: 'generateResumeBulletPointsFlow',
    inputSchema: GenerateResumeBulletPointsInputSchema,
    outputSchema: GenerateResumeBulletPointsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
