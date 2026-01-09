'use server';
/**
 * @fileOverview Converts a GitHub issue into a well-defined micro-gig.
 *
 * - convertGithubIssueToMicroGig - A function that converts a GitHub issue into a micro-gig.
 * - ConvertGithubIssueToMicroGigInput - The input type for the convertGithubIssueToMicroGig function.
 * - ConvertGithubIssueToMicroGigOutput - The return type for the convertGithubIssueToMicroGig function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ConvertGithubIssueToMicroGigInputSchema = z.object({
  issueTitle: z.string().describe('The title of the GitHub issue.'),
  issueBody: z.string().describe('The body of the GitHub issue, containing the full description.'),
  repositoryName: z.string().describe('The name of the GitHub repository the issue belongs to (e.g., octocat/Spoon-Knife).'),
});
export type ConvertGithubIssueToMicroGigInput = z.infer<typeof ConvertGithubIssueToMicroGigInputSchema>;

const ConvertGithubIssueToMicroGigOutputSchema = z.object({
  title: z.string().describe('The title of the micro-gig.'),
  stack: z.string().describe('The technology stack required for the micro-gig (e.g., JavaScript, React, Python).'),
  difficulty: z.enum(['easy', 'medium', 'hard']).describe('The difficulty level of the micro-gig.'),
  estimatedTime: z.string().describe('The estimated time commitment in hours (e.g., 2-4 hours).'),
  deliverables: z.string().describe('A list of specific deliverables for the micro-gig.'),
  prRequirements: z.string().describe('Specific pull request requirements, such as tests or documentation.'),
});
export type ConvertGithubIssueToMicroGigOutput = z.infer<typeof ConvertGithubIssueToMicroGigOutputSchema>;

export async function convertGithubIssueToMicroGig(input: ConvertGithubIssueToMicroGigInput): Promise<ConvertGithubIssueToMicroGigOutput> {
  return convertGithubIssueToMicroGigFlow(input);
}

const prompt = ai.definePrompt({
  name: 'convertGithubIssueToMicroGigPrompt',
  input: {schema: ConvertGithubIssueToMicroGigInputSchema},
  output: {schema: ConvertGithubIssueToMicroGigOutputSchema},
  prompt: `You are an AI assistant helping to convert GitHub issues into well-defined micro-gigs for external contributors.

  Given the following GitHub issue, please create a micro-gig with a clear title, stack, difficulty level, estimated time commitment, deliverables, and pull request requirements.

  Issue Title: {{{issueTitle}}}
  Issue Body: {{{issueBody}}}
  Repository Name: {{{repositoryName}}}

  Consider the following when creating the micro-gig:
  - The title should be concise and descriptive.
  - The stack should list the relevant technologies.
  - The difficulty should be easy, medium, or hard.
  - The estimated time should be in the format of "X-Y hours".
  - The deliverables should be a list of specific tasks.
  - The PR requirements should include any necessary tests or documentation.

  Output:
  Title:
  Stack:
  Difficulty:
  Estimated Time:
  Deliverables:
  PR Requirements:`,
});

const convertGithubIssueToMicroGigFlow = ai.defineFlow(
  {
    name: 'convertGithubIssueToMicroGigFlow',
    inputSchema: ConvertGithubIssueToMicroGigInputSchema,
    outputSchema: ConvertGithubIssueToMicroGigOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
