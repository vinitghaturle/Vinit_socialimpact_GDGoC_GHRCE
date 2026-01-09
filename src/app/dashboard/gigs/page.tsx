import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Github, Zap } from "lucide-react";
import Link from "next/link";

const allGigs = [
  { id: 1, title: 'Refactor class components to functional components', repo: 'facebook/react', difficulty: 'easy', stack: ['React', 'JavaScript'], time: '2-3 hours' },
  { id: 2, title: 'Improve GraphQL query performance for user list', repo: 'apollographql/apollo-server', difficulty: 'medium', stack: ['GraphQL', 'Node.js', 'TypeScript'], time: '4-6 hours' },
  { id: 3, title: 'Add support for a new authentication provider', repo: 'nextauthjs/next-auth', difficulty: 'medium', stack: ['Next.js', 'TypeScript', 'OAuth'], time: '3-5 hours' },
  { id: 4, title: 'Fix accessibility issues in modal component', repo: 'shadcn/ui', difficulty: 'easy', stack: ['React', 'Tailwind CSS', 'A11y'], time: '1-2 hours' },
  { id: 5, title: 'Implement a new API endpoint for user settings', repo: 'expressjs/express', difficulty: 'medium', stack: ['Node.js', 'Express', 'MongoDB'], time: '5-7 hours' },
  { id: 6, title: 'Write unit tests for utility functions', repo: 'lodash/lodash', difficulty: 'easy', stack: ['JavaScript', 'Jest'], time: '2-4 hours' },
  { id: 7, title: 'Optimize image loading in photo gallery', repo: 'vercel/next.js', difficulty: 'hard', stack: ['Next.js', 'Image Optimization'], time: '6-8 hours' },
];

export default function GigsPage() {
  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold md:text-2xl font-headline">Micro-Gigs</h1>
        <Link href="/dashboard/gigs/converter">
          <Button>
            <Zap className="mr-2 h-4 w-4" />
            Convert Issue to Gig
          </Button>
        </Link>
      </div>
      <p className="text-muted-foreground">Browse and pick micro-gigs to build your experience.</p>
      
      <div className="grid gap-6 mt-6 md:grid-cols-2 lg:grid-cols-3">
        {allGigs.map(gig => (
          <Card key={gig.id} className="flex flex-col">
            <CardHeader>
              <CardTitle className="text-base">{gig.title}</CardTitle>
              <CardDescription className="flex items-center gap-2 pt-1">
                <Github className="h-4 w-4" />
                {gig.repo}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-grow">
              <div className="flex flex-wrap gap-2">
                {gig.stack.map(tech => (
                  <Badge key={tech} variant="secondary">{tech}</Badge>
                ))}
              </div>
            </CardContent>
            <CardFooter className="flex justify-between items-center">
               <Badge variant={gig.difficulty === 'easy' ? 'default' : gig.difficulty === 'medium' ? 'secondary' : 'destructive'} className={gig.difficulty === 'easy' ? 'bg-accent/80 text-accent-foreground' : ''}>{gig.difficulty}</Badge>
              <span className="text-sm text-muted-foreground">{gig.time}</span>
            </CardFooter>
          </Card>
        ))}
      </div>
    </>
  );
}
