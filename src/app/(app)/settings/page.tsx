import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Bot, FileDown, FileUp, Lock } from 'lucide-react';

export default function SettingsPage() {
  return (
    <div className="container mx-auto max-w-3xl">
      <div className="mb-8">
        <h1 className="font-headline text-3xl font-bold tracking-tight md:text-4xl">
          Settings
        </h1>
        <p className="mt-2 text-muted-foreground">
          Manage your application settings and data.
        </p>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bot /> AI Settings
            </CardTitle>
            <CardDescription>
              Customize how the AI generates suggestions for you. (Coming soon)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button disabled>Customize AI</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileDown /> Data Management
            </CardTitle>
            <CardDescription>
              Export or import your conversation data.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex gap-4">
            <Button variant="outline">
              <FileDown className="mr-2 h-4 w-4" /> Export Data
            </Button>
            <Button variant="outline">
              <FileUp className="mr-2 h-4 w-4" /> Import Data
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock /> Privacy
            </CardTitle>
            <CardDescription>
              Your data is stored securely and is never shared.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              All conversation data is processed with privacy in mind.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
