import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Bot, FileDown, FileUp, Lock, Terminal } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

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
              Configure the AI features of the application.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Alert>
              <Terminal className="h-4 w-4" />
              <AlertTitle>API Key Required</AlertTitle>
              <AlertDescription>
                <div className="space-y-2">
                  <p>To enable the AI-powered features, you need to provide a Gemini API key.</p>
                  <ol className="list-decimal list-inside space-y-1">
                    <li>Visit <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="font-semibold underline">Google AI Studio</a> to create your API key.</li>
                    <li>Create a file named <code>.env.local</code> in the root of your project.</li>
                    <li>Add the following line to the file, replacing <code>YOUR_API_KEY_HERE</code> with your key:</li>
                  </ol>
                  <pre className="mt-2 rounded-md bg-muted p-2 font-mono text-sm">
                    GEMINI_API_KEY="YOUR_API_KEY_HERE"
                  </pre>
                  <p>After adding the key, you must restart your development server for the changes to take effect.</p>
                </div>
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileDown /> Data Management
            </CardTitle>
            <CardDescription>
              Export or import your conversation data. (Coming soon)
            </CardDescription>
          </CardHeader>
          <CardContent className="flex gap-4">
            <Button variant="outline" disabled>
              <FileDown className="mr-2 h-4 w-4" /> Export Data
            </Button>
            <Button variant="outline" disabled>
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
              All conversation data is processed with privacy in mind. Your API key is stored locally in the <code>.env.local</code> file and is not tracked by version control.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
