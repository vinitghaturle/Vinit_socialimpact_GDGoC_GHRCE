'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Wand2, Clipboard, ClipboardCheck } from 'lucide-react';
import { generateResumeBulletPoints, GenerateResumeBulletPointsOutput } from '@/ai/flows/generate-resume-bullet-points';
import { Input } from '@/components/ui/input';

const formSchema = z.object({
  githubDiff: z.string().min(10, { message: 'Please provide a meaningful diff.' }),
  issueDescription: z.string().min(10, { message: 'Please provide an issue description.' }),
  maintainerComments: z.string().optional(),
  userInstructions: z.string().optional(),
});

export default function ResumeBuilderPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [bulletPoints, setBulletPoints] = useState<GenerateResumeBulletPointsOutput | null>(null);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      githubDiff: '',
      issueDescription: '',
      maintainerComments: '',
      userInstructions: '',
    },
  });
  
  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setBulletPoints(null);
    try {
      const result = await generateResumeBulletPoints(values);
      setBulletPoints(result);
      toast({
        title: "Resume points generated!",
        description: "Your ATS-friendly bullet points are ready.",
      });
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Generation Failed",
        description: "There was an error generating resume bullet points.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  const handleCopy = () => {
    if (bulletPoints) {
      navigator.clipboard.writeText(bulletPoints.bulletPoints.join('\n'));
      setCopied(true);
      toast({ title: 'Copied to clipboard!' });
      setTimeout(() => setCopied(false), 2000);
    }
  };


  return (
    <>
      <div className="flex items-center">
        <h1 className="text-lg font-semibold md:text-2xl font-headline">Resume Auto-Builder</h1>
      </div>
      <div className="grid gap-8 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Generate Resume Points</CardTitle>
            <CardDescription>Input details from your contribution to generate impactful, ATS-friendly resume bullet points.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="issueDescription"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Issue Description</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Describe the original issue or task..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="githubDiff"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>GitHub Diff</FormLabel>
                      <FormControl>
                        <Textarea className="font-code" rows={8} placeholder="Paste the code diff from your pull request..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="maintainerComments"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Maintainer Comments (Optional)</FormLabel>
                      <FormControl>
                        <Textarea placeholder="e.g., 'Great catch! This improved performance by 20%.'" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="userInstructions"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Styling Instructions (Optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., 'Focus on front-end skills'" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />}
                  Generate
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
        
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold font-headline">Generated Bullet Points</h2>
            {bulletPoints && (
              <Button variant="ghost" size="sm" onClick={handleCopy}>
                {copied ? <ClipboardCheck className="mr-2 h-4 w-4"/> : <Clipboard className="mr-2 h-4 w-4" />}
                {copied ? 'Copied!' : 'Copy'}
              </Button>
            )}
          </div>
          <Card className={`transition-opacity duration-500 min-h-[300px] ${bulletPoints || isLoading ? 'opacity-100' : 'opacity-50'}`}>
            <CardContent className="p-6">
              {isLoading && <div className="flex items-center justify-center p-8"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>}
              {bulletPoints && (
                <ul className="space-y-4">
                  {bulletPoints.bulletPoints.map((point, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <span className="text-primary mt-1.5">&#8226;</span>
                      <p className="text-sm">{point}</p>
                    </li>
                  ))}
                </ul>
              )}
              {!isLoading && !bulletPoints && <p className="text-center text-muted-foreground pt-12">Your generated points will appear here.</p>}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
