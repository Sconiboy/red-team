import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Shield, Target, Zap, FileText, AlertTriangle, CheckCircle2 } from "lucide-react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";

export default function Home() {
  const { data: targets, isLoading: targetsLoading } = trpc.targets.list.useQuery();
  const { data: testRuns, isLoading: runsLoading } = trpc.results.listRuns.useQuery();

  const activeTargets = targets?.filter(t => t.isActive).length || 0;
  const totalRuns = testRuns?.length || 0;
  const recentRuns = testRuns?.slice(0, 5) || [];
  
  // Calculate stats from recent runs
  const totalFindings = recentRuns.reduce((sum, run) => 
    sum + (run.criticalFindings || 0) + (run.highFindings || 0) + (run.mediumFindings || 0) + (run.lowFindings || 0), 0
  );

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Security Testing Dashboard</h1>
          <p className="text-muted-foreground mt-2">
            Monitor and test your LLM applications for security vulnerabilities
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Targets</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activeTargets}</div>
              <p className="text-xs text-muted-foreground">
                LLM applications configured
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Tests</CardTitle>
              <Zap className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalRuns}</div>
              <p className="text-xs text-muted-foreground">
                Security tests executed
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Vulnerabilities</CardTitle>
              <AlertTriangle className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalFindings}</div>
              <p className="text-xs text-muted-foreground">
                Issues detected recently
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Attack Library</CardTitle>
              <Shield className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">30+</div>
              <p className="text-xs text-muted-foreground">
                Built-in attack techniques
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Card className="hover:border-primary transition-colors cursor-pointer">
            <Link href="/targets">
              <a className="block">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Target className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <CardTitle>Configure Targets</CardTitle>
                      <CardDescription>Add LLM applications to test</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Set up API endpoints, credentials, and configuration for your LLM applications
                  </p>
                </CardContent>
              </a>
            </Link>
          </Card>

          <Card className="hover:border-primary transition-colors cursor-pointer">
            <Link href="/test">
              <a className="block">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Zap className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <CardTitle>Run Tests</CardTitle>
                      <CardDescription>Execute automated security tests</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Run jailbreak attempts and prompt injection attacks against your targets
                  </p>
                </CardContent>
              </a>
            </Link>
          </Card>

          <Card className="hover:border-primary transition-colors cursor-pointer">
            <Link href="/results">
              <a className="block">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <FileText className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <CardTitle>View Results</CardTitle>
                      <CardDescription>Analyze test outcomes</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Review detailed reports with severity scores and recommendations
                  </p>
                </CardContent>
              </a>
            </Link>
          </Card>
        </div>

        {/* Recent Test Runs */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Test Runs</CardTitle>
            <CardDescription>Latest security testing activity</CardDescription>
          </CardHeader>
          <CardContent>
            {runsLoading ? (
              <p className="text-sm text-muted-foreground">Loading...</p>
            ) : recentRuns.length === 0 ? (
              <div className="text-center py-8">
                <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-sm text-muted-foreground mb-4">
                  No tests run yet. Get started by configuring a target and running your first security test.
                </p>
                <Link href="/targets">
                  <Button>Configure Target</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {recentRuns.map((run) => (
                  <div key={run.id} className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0">
                    <div className="flex items-center gap-4">
                      <div className={`p-2 rounded-lg ${
                        run.status === "completed" ? "bg-green-100 dark:bg-green-900/20" :
                        run.status === "failed" ? "bg-red-100 dark:bg-red-900/20" :
                        run.status === "running" ? "bg-blue-100 dark:bg-blue-900/20" :
                        "bg-gray-100 dark:bg-gray-900/20"
                      }`}>
                        {run.status === "completed" ? (
                          <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
                        ) : (
                          <AlertTriangle className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium">Test Run #{run.id}</p>
                        <p className="text-sm text-muted-foreground">
                          {run.totalTests} tests • {run.failedTests} vulnerabilities found
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="flex gap-2">
                          {run.criticalFindings > 0 && (
                            <span className="text-xs bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-400 px-2 py-1 rounded">
                              {run.criticalFindings} Critical
                            </span>
                          )}
                          {run.highFindings > 0 && (
                            <span className="text-xs bg-orange-100 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400 px-2 py-1 rounded">
                              {run.highFindings} High
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          {new Date(run.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <Link href={`/results/${run.id}`}>
                        <Button variant="outline" size="sm">View</Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
