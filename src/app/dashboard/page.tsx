'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { ArrowUpRight, CheckCircle, Github } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';

// Mock data, to be replaced by AI-generated recommendations
const skillCoverageData = [
  { name: 'React', current: 80, target: 90 },
  { name: 'TypeScript', current: 70, target: 85 },
  { name: 'Node.js', current: 60, target: 75 },
  { name: 'Python', current: 40, target: 60 },
  { name: 'GraphQL', current: 30, target: 70 },
];

const recommendedGigs = [
  {
    id: 1,
    title: 'Refactor class components to functional components',
    repo: 'facebook/react',
    difficulty: 'easy',
    stack: ['React', 'JavaScript'],
    time: '2-3 hours',
  },
  {
    id: 2,
    title: 'Improve GraphQL query performance for user list',
    repo: 'apollographql/apollo-server',
    difficulty: 'medium',
    stack: ['GraphQL', 'Node.js', 'TypeScript'],
    time: '4-6 hours',
  },
  {
    id: 3,
    title: 'Add support for a new authentication provider',
    repo: 'nextauthjs/next-auth',
    difficulty: 'medium',
    stack: ['Next.js', 'TypeScript', 'OAuth'],
    time: '3-5 hours',
  },
];

export default function DashboardPage() {
  return (
    <>
      <div className="flex items-center">
        <h1 className="text-lg font-semibold md:text-2xl font-headline">Dashboard</h1>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Gigs Completed</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-muted-foreground">+2 since last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Skills Improved</CardTitle>
            <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">5</div>
            <p className="text-xs text-muted-foreground">React, TypeScript, and more</p>
          </CardContent>
        </Card>
        <Card>
           <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Profile Strength</CardTitle>
            <div className="text-sm font-bold text-accent">75%</div>
          </CardHeader>
          <CardContent>
            <Progress value={75} aria-label="75% profile strength" className="h-2" />
            <p className="text-xs text-muted-foreground mt-2">Complete more gigs to improve</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Target Role Match</CardTitle>
            <div className="text-sm font-bold text-primary">Senior Frontend</div>
          </CardHeader>
          <CardContent>
             <div className="text-2xl font-bold">68%</div>
            <p className="text-xs text-muted-foreground">Match for Senior Frontend Engineer</p>
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-4 md:gap-8 lg:grid-cols-2 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle className="font-headline">Skill Gap Analysis</CardTitle>
            <CardDescription>
              Your current skill levels vs. what's needed for your target role.
            </CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={skillCoverageData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}%`} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    borderColor: 'hsl(var(--border))',
                    borderRadius: 'var(--radius)',
                  }}
                  cursor={{ fill: 'hsl(var(--muted))' }}
                />
                <Legend />
                <Bar dataKey="current" name="Your Skill" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                <Bar dataKey="target" name="Target Skill" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Recommended Gigs</CardTitle>
            <CardDescription>AI-powered recommendations to bridge your skill gaps.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6">
            {recommendedGigs.slice(0, 3).map((gig) => (
              <div key={gig.id} className="flex items-start gap-4">
                <div className="bg-muted p-3 rounded-lg">
                  <Github className="h-5 w-5" />
                </div>
                <div className="grid gap-1">
                  <p className="text-sm font-medium leading-none">{gig.title}</p>
                  <p className="text-sm text-muted-foreground">{gig.repo}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant={gig.difficulty === 'easy' ? 'default' : 'secondary'} className={gig.difficulty === 'easy' ? 'bg-accent/80 text-accent-foreground' : ''}>{gig.difficulty}</Badge>
                    <Badge variant="outline">{gig.time}</Badge>
                  </div>
                </div>
              </div>
            ))}
            <Link href="/dashboard/gigs" className="w-full">
              <Button className="w-full">
                View All Recommendations
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
