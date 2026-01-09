'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Zap, Github, Clock, ListChecks, FileCode, CheckCircle } from 'lucide-react';
import { convertGithubIssueToMicroGig, ConvertGithubIssueToMicroGigOutput } from '@/ai/flows/convert-github-issue-to-micro-gig';
import { Badge } from '@/components/ui/badge';

const formSchema = z.object({
  issueUrl: z.string().url({ message: 'Please enter a valid GitHub issue URL.' }),
});

// Mock function to parse GitHub URL
const parseGitHubUrl = (url: string) => {
    try {
        const path = new URL(url).pathname;
        const parts = path.split('/');
        if (parts.length >= 5 && parts[3] === 'issues') {
            return {
                owner: parts[1],
                repo: parts[2],
                issueNumber: parts[4],
                repositoryName: `${parts[1]}/${parts[2]}`
            };
        }
    } catch (e) {
        return null;
    }
    return null;
};


export default function GigConverterPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [gigResult, setGigResult] = useState<ConvertGithubIssueToMicroGigOutput | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      issueUrl: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setGigResult(null);

    const issueDetails = parseGitHubUrl(values.issueUrl);
    if (!issueDetails) {
        toast({
            variant: "destructive",
            title: "Invalid URL",
            description: "Could not parse the GitHub issue URL. Please check and try again.",
        });
        setIsLoading(false);
        return;
    }

    try {
      // In a real app, you'd fetch the issue title and body from GitHub API
      const mockIssue = {
        issueTitle: `Example Issue: ${issueDetails.repo} #${issueDetails.issueNumber}`,
        issueBody: 'This is a mock issue body. In a real application, this would be fetched from the GitHub API based on the provided URL. It would contain a full description of the bug or feature request.',
        repositoryName: issueDetails.repositoryName,
      };

      const result = await convertGithubIssueToMicroGig(mockIssue);
      setGigResult(result);
      toast({
        title: "Micro-Gig Generated!",
        description: "Review the details below.",
      });
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Generation Failed",
        description: "There was an error generating the micro-gig from the issue.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      <div className="flex items-center">
        <h1 className="text-lg font-semibold md:text-2xl font-headline">Micro-Gig Converter</h1>
      </div>
      <div className="grid gap-8 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Convert a GitHub Issue</CardTitle>
            <CardDescription>Enter a GitHub issue URL to automatically convert it into a structured micro-gig.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="issueUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>GitHub Issue URL</FormLabel>
                      <FormControl>
                        <Input placeholder="https://github.com/owner/repo/issues/123" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Zap className="mr-2 h-4 w-4" />}
                  Generate Micro-Gig
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <h2 className="text-xl font-semibold font-headline">Generated Gig</h2>
          <Card className={`transition-opacity duration-500 ${gigResult || isLoading ? 'opacity-100' : 'opacity-50'}`}>
            <CardHeader>
              {gigResult ? <CardTitle>{gigResult.title}</CardTitle> : <CardTitle>Awaiting Generation...</CardTitle>}
              <CardDescription>Here are the details for the generated micro-gig.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {isLoading && <div className="flex items-center justify-center p-8"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>}
              {gigResult && (
                <div className="space-y-6">
                    <div className="flex items-start gap-4">
                        <CheckCircle className="h-5 w-5 text-accent mt-1 shrink-0"/>
                        <div>
                            <h3 className="font-semibold">Difficulty</h3>
                            <Badge variant="outline" className="mt-1 capitalize">{gigResult.difficulty}</Badge>
                        </div>
                    </div>
                    <div className="flex items-start gap-4">
                        <Github className="h-5 w-5 text-muted-foreground mt-1 shrink-0"/>
                        <div>
                            <h3 className="font-semibold">Tech Stack</h3>
                            <p className="text-sm text-muted-foreground">{gigResult.stack}</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-4">
                        <Clock className="h-5 w-5 text-muted-foreground mt-1 shrink-0"/>
                        <div>
                            <h3 className="font-semibold">Estimated Time</h3>
                            <p className="text-sm text-muted-foreground">{gigResult.estimatedTime}</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-4">
                        <ListChecks className="h-5 w-5 text-muted-foreground mt-1 shrink-0"/>
                        <div>
                            <h3 className="font-semibold">Deliverables</h3>
                            <p className="text-sm text-muted-foreground">{gigResult.deliverables}</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-4">
                        <FileCode className="h-5 w-5 text-muted-foreground mt-1 shrink-0"/>
                        <div>
                            <h3 className="font-semibold">PR Requirements</h3>
                            <p className="text-sm text-muted-foreground">{gigResult.prRequirements}</p>
                        </div>
                    </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
