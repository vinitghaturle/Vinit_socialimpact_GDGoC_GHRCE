
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { ArrowRight, Loader2 } from 'lucide-react';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useUser } from '@/firebase';
import React from 'react';

const formSchema = z.object({
  background: z.string().min(10, "Please describe your background."),
  skills: z.string().min(2, "Please list some skills."),
  constraints: z.string().min(10, "Please describe your constraints and goals."),
  desiredJobTitles: z.string().min(2, "Please list at least one desired job title."),
});

export default function OnboardingPage() {
  const { toast } = useToast();
  const router = useRouter();
  const onboardingImage = PlaceHolderImages.find(p => p.id === 'onboarding');
  const { user, isUserLoading } = useUser();

  React.useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [isUserLoading, user, router]);


  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      background: '',
      skills: '',
      constraints: '',
      desiredJobTitles: '',
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    // In a real app, save this to Firestore.
    console.log("Career Readiness Vector:", values);
    
    toast({
      title: "Profile Created!",
      description: "Welcome to MicroGigPath. We're finding your path...",
    });

    router.push('/dashboard');
  }

  if (isUserLoading || !user) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-16 w-16 animate-spin" />
      </div>
    );
  }
  
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <Card className="w-full max-w-4xl grid md:grid-cols-2 overflow-hidden shadow-2xl">
        <div className="p-8">
          <h1 className="text-2xl font-bold font-headline mb-2">Welcome to MicroGigPath</h1>
          <p className="text-muted-foreground mb-6">Let's build your profile to find the perfect micro-gigs for you.</p>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="background"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Your Background</FormLabel>
                    <FormControl>
                      <Textarea placeholder="e.g., Computer Science student, or mid-level software engineer with 3 years of experience." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="skills"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Your Skills</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., React, TypeScript, Python, Go" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="desiredJobTitles"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Desired Job Title(s)</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Senior Frontend Engineer, DevOps Specialist" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="constraints"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Constraints & Goals</FormLabel>
                    <FormControl>
                      <Textarea placeholder="e.g., Available 5-10 hours/week. Goal is to get better at backend development." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full">
                Find My Path <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </form>
          </Form>
        </div>
        <div className="hidden md:block relative">
            {onboardingImage && (
                <Image
                    src={onboardingImage.imageUrl}
                    alt={onboardingImage.description}
                    data-ai-hint={onboardingImage.imageHint}
                    fill
                    className="object-cover"
                />
            )}
        </div>
      </Card>
    </div>
  );
}
