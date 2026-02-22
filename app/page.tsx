'use client';

import { useState } from 'react';
import { AnalysisForm } from '@/components/analysis-form';
import { AnalysisResults } from '@/components/analysis-results';
import type { AnalysisResult } from '@/app/lib/ai-logic';

export default function Home() {
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async (files: string[], description: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/analyze-pr', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ files, description }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Analysis failed');
      }

      const data: AnalysisResult = await response.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      console.error('Analysis error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-foreground sm:text-4xl">
              AI-Driven PR Impact Analyzer
            </h1>
            <p className="text-base text-muted-foreground">
              Assess the risk and impact of your pull request changes automatically
            </p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="mx-auto max-w-6xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
        {/* Form Section */}
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-1">
            <AnalysisForm onAnalyze={handleAnalyze} isLoading={isLoading} />
          </div>

          {/* Results Section */}
          <div className="lg:col-span-2">
            {error && (
              <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
                {error}
              </div>
            )}

            {result && !error && (
              <AnalysisResults result={result} />
            )}

            {!result && !error && !isLoading && (
              <div className="flex h-96 flex-col items-center justify-center rounded-lg border border-dashed border-border bg-card/50 p-8">
                <div className="text-center">
                  <div className="mb-4 text-5xl text-muted-foreground">📊</div>
                  <h3 className="text-lg font-semibold text-foreground">
                    No analysis yet
                  </h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Fill in the form and click "Analyze Impact" to see risk assessment
                  </p>
                </div>
              </div>
            )}

            {isLoading && (
              <div className="flex h-96 flex-col items-center justify-center rounded-lg border border-dashed border-border bg-card/50 p-8">
                <div className="text-center">
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                    <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
                  </div>
                  <p className="mt-4 text-sm text-muted-foreground">
                    Analyzing your pull request...
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer Info */}
        <div className="grid gap-4 rounded-lg border border-border bg-card/30 p-6 md:grid-cols-3">
          <div>
            <h3 className="font-semibold text-foreground">How it works</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Our AI analyzes file patterns and descriptions to assess PR impact and suggest tests.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Risk Levels</h3>
            <div className="mt-2 space-y-1 text-sm text-muted-foreground">
              <p>🟢 Low: &lt;30 risk score</p>
              <p>🟡 Medium: 30-65 risk score</p>
              <p>🔴 High: &gt;65 risk score</p>
            </div>
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Keywords</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Use keywords like "critical", "security", "database migration" for accurate assessment.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
