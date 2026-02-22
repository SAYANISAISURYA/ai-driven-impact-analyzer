'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface AnalysisFormProps {
  onAnalyze: (files: string[], description: string) => void;
  isLoading?: boolean;
}

export function AnalysisForm({ onAnalyze, isLoading = false }: AnalysisFormProps) {
  const [files, setFiles] = useState<string>('');
  const [description, setDescription] = useState<string>('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!files.trim() || !description.trim()) {
      return;
    }

    const fileList = files
      .split('\n')
      .map((f) => f.trim())
      .filter((f) => f.length > 0);

    onAnalyze(fileList, description);
  };

  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle>Analyze Pull Request Impact</CardTitle>
        <CardDescription>
          Enter the modified files and describe the changes to get a risk assessment
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label htmlFor="files" className="text-sm font-medium text-foreground">
              Modified Files
            </label>
            <textarea
              id="files"
              placeholder="auth/login.ts&#10;database/user.ts&#10;api/routes.ts"
              value={files}
              onChange={(e) => setFiles(e.target.value)}
              className="min-h-24 w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <p className="text-xs text-muted-foreground">
              Enter one file path per line. Examples: src/auth.ts, app/api/users.ts
            </p>
          </div>

          <div className="space-y-2">
            <label htmlFor="description" className="text-sm font-medium text-foreground">
              Change Description
            </label>
            <textarea
              id="description"
              placeholder="Describe the changes made in this PR. Include keywords like 'security', 'critical', 'database migration', etc. for more accurate risk assessment."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="min-h-24 w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <p className="text-xs text-muted-foreground">
              Provide context about the changes, especially security-related or critical updates
            </p>
          </div>

          <Button
            type="submit"
            disabled={isLoading || !files.trim() || !description.trim()}
            className="w-full"
          >
            {isLoading ? 'Analyzing...' : 'Analyze Impact'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
