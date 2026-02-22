'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { AnalysisResult } from '@/app/lib/ai-logic';

interface AnalysisResultsProps {
  result: AnalysisResult;
}

function getRiskColor(riskLevel: 'low' | 'medium' | 'high'): string {
  switch (riskLevel) {
    case 'low':
      return 'bg-green-500/20 text-green-600 border-green-200 dark:border-green-500/30';
    case 'medium':
      return 'bg-yellow-500/20 text-yellow-600 border-yellow-200 dark:border-yellow-500/30';
    case 'high':
      return 'bg-red-500/20 text-red-600 border-red-200 dark:border-red-500/30';
  }
}

function getRiskScoreBgColor(score: number): string {
  if (score < 30) return 'bg-gradient-to-br from-green-500/10 to-green-500/5';
  if (score < 65) return 'bg-gradient-to-br from-yellow-500/10 to-yellow-500/5';
  return 'bg-gradient-to-br from-red-500/10 to-red-500/5';
}

function getRiskScoreTextColor(score: number): string {
  if (score < 30) return 'text-green-600 dark:text-green-400';
  if (score < 65) return 'text-yellow-600 dark:text-yellow-400';
  return 'text-red-600 dark:text-red-400';
}

export function AnalysisResults({ result }: AnalysisResultsProps) {
  return (
    <div className="space-y-6">
      {/* Risk Score Card */}
      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle>Impact Assessment</CardTitle>
        </CardHeader>
        <CardContent>
          <div className={`rounded-lg p-8 ${getRiskScoreBgColor(result.riskScore)}`}>
            <div className="flex flex-col items-center justify-center space-y-4">
              <div className="text-center">
                <div className={`text-5xl font-bold ${getRiskScoreTextColor(result.riskScore)}`}>
                  {result.riskScore}%
                </div>
                <p className="mt-2 text-sm text-muted-foreground">Risk Score</p>
              </div>

              <div className="flex items-center gap-3">
                <Badge variant="outline" className={`${getRiskColor(result.riskLevel)} border`}>
                  {result.riskLevel.toUpperCase()}
                </Badge>
                <span className="text-sm text-muted-foreground">
                  {result.confidence}% confidence
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Affected Modules */}
      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="text-lg">Affected Modules</CardTitle>
          <CardDescription>
            Breakdown of changes by module with risk assessment
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {result.modules.map((module) => (
              <div
                key={module.name}
                className="flex items-start justify-between rounded-lg border border-border bg-background/50 p-4"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold capitalize text-foreground">{module.name}</h3>
                    <Badge variant="outline" className={getRiskColor(module.riskLevel)}>
                      {module.riskLevel}
                    </Badge>
                  </div>
                  <div className="mt-2 space-y-1">
                    <p className="text-xs text-muted-foreground">
                      <span className="font-medium">{module.affectedFiles.length}</span> file(s) affected
                    </p>
                    <ul className="mt-1 space-y-1">
                      {module.affectedFiles.slice(0, 3).map((file) => (
                        <li key={file} className="text-xs text-muted-foreground">
                          • {file}
                        </li>
                      ))}
                      {module.affectedFiles.length > 3 && (
                        <li className="text-xs text-muted-foreground">
                          • +{module.affectedFiles.length - 3} more
                        </li>
                      )}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Suggested Tests */}
      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="text-lg">Recommended Tests</CardTitle>
          <CardDescription>
            Key test cases to validate the changes
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-2">
            {result.suggestedTests.map((test, index) => (
              <div
                key={index}
                className="flex items-start gap-3 rounded-lg border border-border bg-background/50 p-3"
              >
                <div className="mt-1 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-primary/10">
                  <span className="text-xs font-semibold text-primary">✓</span>
                </div>
                <p className="text-sm text-foreground">{test}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
