import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Github, Linkedin, Mail, Pencil } from "lucide-react";

export default function ProfilePage() {
  const userAvatar = PlaceHolderImages.find(p => p.id === 'user-avatar');
  const user = {
    name: 'Alex Doe',
    role: 'Aspiring Full-Stack Developer',
    email: 'alex.doe@example.com',
    github: 'alexdoe',
    linkedin: 'alex-doe',
    skills: ['React', 'TypeScript', 'Node.js', 'Python', 'GraphQL', 'Next.js', 'Tailwind CSS'],
    bio: "Passionate developer with a focus on creating beautiful and functional web applications. Eager to contribute to open-source and grow my skills in a collaborative environment.",
  };

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold md:text-2xl font-headline">My Profile</h1>
        <Button variant="outline"><Pencil className="mr-2 h-4 w-4" /> Edit Profile</Button>
      </div>
      
      <Card className="mt-6">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row items-start gap-6">
            <Avatar className="h-24 w-24 border">
              <AvatarImage src={userAvatar?.imageUrl} alt={user.name} data-ai-hint={userAvatar?.imageHint} />
              <AvatarFallback>{user.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
            </Avatar>
            <div className="flex-grow">
              <h2 className="text-2xl font-bold font-headline">{user.name}</h2>
              <p className="text-muted-foreground">{user.role}</p>
              <p className="mt-4 max-w-prose">{user.bio}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {user.skills.map(skill => <Badge key={skill} variant="secondary">{skill}</Badge>)}
              </div>
              <div className="mt-4 flex items-center gap-4 text-sm text-muted-foreground">
                <a href={`mailto:${user.email}`} className="flex items-center gap-2 hover:text-primary">
                  <Mail className="h-4 w-4" /> {user.email}
                </a>
                <a href={`https://github.com/${user.github}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-primary">
                  <Github className="h-4 w-4" /> {user.github}
                </a>
                <a href={`https://linkedin.com/in/${user.linkedin}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-primary">
                  <Linkedin className="h-4 w-4" /> {user.linkedin}
                </a>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

       <Card className="mt-6">
        <CardHeader>
          <CardTitle>Career Readiness Vector</CardTitle>
          <CardDescription>This is your personal vector used by the AI to recommend gigs.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold">Background</h3>
            <p className="text-sm text-muted-foreground">Mid-level software engineer with 3 years of experience in frontend development.</p>
          </div>
          <div>
            <h3 className="font-semibold">Skills</h3>
            <p className="text-sm text-muted-foreground">React, TypeScript, Next.js, GraphQL, Node.js, Python.</p>
          </div>
          <div>
            <h3 className="font-semibold">Constraints & Goals</h3>
            <p className="text-sm text-muted-foreground">Available 5-10 hours/week. Goal: Transition to a Senior Full-Stack role.</p>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
