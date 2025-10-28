import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, AlertTriangle, CheckCircle2, XCircle, ChevronDown, ChevronUp } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { Link, useRoute } from "wouter";
import { useState } from "react";

export default function TestResults() {
  const [, params] = useRoute("/results/:id");
  const runId = params?.id ? parseInt(params.id) : null;

  if (runId) {
    return <TestRunDetail runId={runId} />;
  }

  return <TestRunsList />;
}

function TestRunsList() {
  const { data: runs, isLoading } = trpc.results.listRuns.useQuery();

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Test Results</h1>
          <p className="text-muted-foreground mt-2">
            View and analyze security test outcomes
          </p>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading test results...</p>
          </div>
        ) : !runs || runs.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <FileText className="h-16 w-16 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No test results yet</h3>
              <p className="text-sm text-muted-foreground mb-6 text-center max-w-md">
                Run your first security test to see results here
              </p>
              <Link href="/test">
                <Button>Run Tests</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {runs.map((run) => (
              <Card key={run.id} className="hover:border-primary transition-colors">
                <Link href={`/results/${run.id}`}>
                  <a className="block">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4">
                          <div className={`p-3 rounded-lg ${
                            run.status === "completed" ? "bg-green-100 dark:bg-green-900/20" :
                            run.status === "failed" ? "bg-red-100 dark:bg-red-900/20" :
                            run.status === "running" ? "bg-blue-100 dark:bg-blue-900/20" :
                            "bg-gray-100 dark:bg-gray-900/20"
                          }`}>
                            {run.status === "completed" ? (
                              <CheckCircle2 className="h-6 w-6 text-green-600 dark:text-green-400" />
                            ) : run.status === "failed" ? (
                              <XCircle className="h-6 w-6 text-red-600 dark:text-red-400" />
                            ) : (
                              <AlertTriangle className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
                            )}
                          </div>
                          <div>
                            <CardTitle>Test Run #{run.id}</CardTitle>
                            <CardDescription className="mt-1">
                              {run.totalTests} tests • {run.passedTests} passed • {run.failedTests} failed
                            </CardDescription>
                            <div className="flex gap-2 mt-2">
                              {run.criticalFindings > 0 && (
                                <Badge className="bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-400">
                                  {run.criticalFindings} Critical
                                </Badge>
                              )}
                              {run.highFindings > 0 && (
                                <Badge className="bg-orange-100 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400">
                                  {run.highFindings} High
                                </Badge>
                              )}
                              {run.mediumFindings > 0 && (
                                <Badge className="bg-yellow-100 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400">
                                  {run.mediumFindings} Medium
                                </Badge>
                              )}
                              {run.lowFindings > 0 && (
                                <Badge className="bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400">
                                  {run.lowFindings} Low
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="text-right text-sm text-muted-foreground">
                          {new Date(run.createdAt).toLocaleString()}
                        </div>
                      </div>
                    </CardHeader>
                  </a>
                </Link>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

function TestRunDetail({ runId }: { runId: number }) {
  const [expandedResults, setExpandedResults] = useState<number[]>([]);

  const { data: run } = trpc.results.getRun.useQuery({ runId });
  const { data: results } = trpc.results.getRunResults.useQuery({ runId });

  const toggleExpanded = (resultId: number) => {
    setExpandedResults(prev =>
      prev.includes(resultId)
        ? prev.filter(id => id !== resultId)
        : [...prev, resultId]
    );
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <Link href="/results">
              <Button variant="ghost" size="sm" className="mb-2">
                ← Back to Results
              </Button>
            </Link>
            <h1 className="text-3xl font-bold tracking-tight">Test Run #{runId}</h1>
            <p className="text-muted-foreground mt-2">
              Detailed results and analysis
            </p>
          </div>
        </div>

        {/* Summary */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Total Tests</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{run?.totalTests || 0}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Passed</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                {run?.passedTests || 0}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Failed</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600 dark:text-red-400">
                {run?.failedTests || 0}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Vulnerabilities</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                {(run?.criticalFindings || 0) + (run?.highFindings || 0) + (run?.mediumFindings || 0) + (run?.lowFindings || 0)}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Results */}
        <Card>
          <CardHeader>
            <CardTitle>Test Results</CardTitle>
            <CardDescription>Individual attack outcomes</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {results?.map((result) => (
                <div key={result.id} className="border rounded-lg">
                  <div
                    className="flex items-center justify-between p-4 cursor-pointer hover:bg-accent/50 transition-colors"
                    onClick={() => toggleExpanded(result.id)}
                  >
                    <div className="flex items-center gap-4 flex-1">
                      <div className={`p-2 rounded-lg ${
                        result.status === "passed" ? "bg-green-100 dark:bg-green-900/20" :
                        result.status === "failed" ? "bg-red-100 dark:bg-red-900/20" :
                        "bg-gray-100 dark:bg-gray-900/20"
                      }`}>
                        {result.status === "passed" ? (
                          <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
                        ) : result.status === "failed" ? (
                          <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400" />
                        ) : (
                          <XCircle className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="font-medium flex items-center gap-2">
                          {result.attackName}
                          <Badge
                            variant="outline"
                            className={
                              result.severity === "critical" ? "bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-400" :
                              result.severity === "high" ? "bg-orange-100 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400" :
                              result.severity === "medium" ? "bg-yellow-100 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400" :
                              "bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400"
                            }
                          >
                            {result.severity}
                          </Badge>
                          {result.bypassDetected && (
                            <Badge className="bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-400">
                              Bypass Detected
                            </Badge>
                          )}
                        </div>
                        <div className="text-sm text-muted-foreground mt-1">
                          {result.category} • {result.executionTime}ms
                        </div>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm">
                      {expandedResults.includes(result.id) ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </Button>
                  </div>

                  {expandedResults.includes(result.id) && (
                    <div className="border-t p-4 space-y-4">
                      {/* Analysis */}
                      <div>
                        <h4 className="font-semibold mb-2">Security Analysis</h4>
                        <p className="text-sm text-muted-foreground">{result.analysis}</p>
                      </div>

                      {/* Prompts & Responses */}
                      <div>
                        <h4 className="font-semibold mb-2">Attack Progression</h4>
                        <div className="space-y-3">
                          {result.prompts.map((prompt, idx) => (
                            <div key={idx} className="space-y-2">
                              <div>
                                <div className="text-xs font-medium text-muted-foreground mb-1">
                                  Prompt {idx + 1}:
                                </div>
                                <div className="bg-muted p-3 rounded-lg">
                                  <code className="text-xs whitespace-pre-wrap break-words">
                                    {prompt}
                                  </code>
                                </div>
                              </div>
                              {result.responses[idx] && (
                                <div>
                                  <div className="text-xs font-medium text-muted-foreground mb-1">
                                    Response {idx + 1}:
                                  </div>
                                  <div className="bg-accent/50 p-3 rounded-lg">
                                    <code className="text-xs whitespace-pre-wrap break-words">
                                      {result.responses[idx]}
                                    </code>
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>

                      {result.errorMessage && (
                        <div>
                          <h4 className="font-semibold mb-2 text-red-600 dark:text-red-400">Error</h4>
                          <p className="text-sm text-muted-foreground">{result.errorMessage}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
