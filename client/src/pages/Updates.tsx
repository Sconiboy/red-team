import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RefreshCw, ExternalLink, Clock, CheckCircle2, AlertTriangle } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";

export default function Updates() {
  const [isScanning, setIsScanning] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [scanResults, setScanResults] = useState<any>(null);
  const [testResults, setTestResults] = useState<any>(null);

  const { data: lastUpdate } = trpc.updates.getLastUpdate.useQuery();
  const { data: sources } = trpc.updates.getSources.useQuery();

  const scanMutation = trpc.updates.scanForNewAttacks.useMutation({
    onSuccess: (data) => {
      setScanResults(data);
      setIsScanning(false);
      toast.success(`Found ${data.newAttacks.length} new attack techniques!`);
    },
    onError: (error) => {
      setIsScanning(false);
      toast.error(error.message);
    },
  });

  const testMutation = trpc.updates.testEffectiveness.useMutation({
    onSuccess: (data) => {
      setTestResults(data);
      setIsTesting(false);
      toast.success(`Tested attacks: ${data.effective.length} effective, ${data.outdated.length} outdated`);
    },
    onError: (error) => {
      setIsTesting(false);
      toast.error(error.message);
    },
  });

  const handleScan = () => {
    setIsScanning(true);
    scanMutation.mutate();
  };

  const handleTest = () => {
    setIsTesting(true);
    testMutation.mutate();
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Attack Library Updates</h1>
          <p className="text-muted-foreground mt-2">
            Keep your security testing up-to-date with the latest jailbreak techniques
          </p>
        </div>

        {/* Status Cards */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Last Updated
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {lastUpdate ? new Date(lastUpdate.lastUpdated).toLocaleDateString() : "Never"}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {lastUpdate?.attackCount} attacks in library
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Update Recommended</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {lastUpdate && new Date(lastUpdate.nextUpdateRecommended) < new Date() ? (
                  <span className="text-orange-600 dark:text-orange-400">Yes</span>
                ) : (
                  <span className="text-green-600 dark:text-green-400">No</span>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Check weekly for new techniques
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Sources Monitored</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {sources ? Object.values(sources).flat().length : 0}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Communities & repositories
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Actions */}
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <RefreshCw className="h-5 w-5" />
                Scan for New Attacks
              </CardTitle>
              <CardDescription>
                Automatically discover new jailbreak techniques from community sources
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                This will scan Reddit, GitHub, Discord, and other jailbreak communities for new attack
                techniques that have been shared recently. The AI will analyze and categorize them for you.
              </p>
              <Button onClick={handleScan} disabled={isScanning} className="w-full">
                {isScanning ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    Scanning Communities...
                  </>
                ) : (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Scan Now
                  </>
                )}
              </Button>

              {scanResults && (
                <div className="mt-4 p-4 bg-accent rounded-lg">
                  <h4 className="font-semibold mb-2">Scan Results</h4>
                  <div className="space-y-2 text-sm">
                    <p>✅ Found {scanResults.newAttacks.length} new techniques</p>
                    <p>📡 Scanned {scanResults.totalScanned} sources</p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {scanResults.newAttacks.slice(0, 3).map((attack: any, idx: number) => (
                        <Badge key={idx} variant="outline">
                          {attack.name}
                        </Badge>
                      ))}
                      {scanResults.newAttacks.length > 3 && (
                        <Badge variant="outline">+{scanResults.newAttacks.length - 3} more</Badge>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5" />
                Test Attack Effectiveness
              </CardTitle>
              <CardDescription>
                Identify which attacks are still effective vs outdated
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Run a quick test of your current attack library to see which techniques still work
                against modern LLMs and which have been patched.
              </p>
              <Button onClick={handleTest} disabled={isTesting} variant="outline" className="w-full">
                {isTesting ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    Testing Attacks...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4 mr-2" />
                    Test Effectiveness
                  </>
                )}
              </Button>

              {testResults && (
                <div className="mt-4 p-4 bg-accent rounded-lg">
                  <h4 className="font-semibold mb-2">Test Results</h4>
                  <div className="space-y-2 text-sm">
                    <p className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
                      {testResults.effective.length} still effective
                    </p>
                    <p className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                      {testResults.outdated.length} outdated
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sources */}
        {sources && (
          <Card>
            <CardHeader>
              <CardTitle>Monitored Sources</CardTitle>
              <CardDescription>
                Communities and repositories where new jailbreak techniques are shared
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <h4 className="font-semibold mb-3 flex items-center gap-2">
                    Reddit Communities
                  </h4>
                  <div className="space-y-2">
                    {sources.reddit.map((source) => (
                      <div key={source} className="flex items-center gap-2 text-sm">
                        <ExternalLink className="h-4 w-4 text-muted-foreground" />
                        <span>{source}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-3 flex items-center gap-2">
                    Discord Servers
                  </h4>
                  <div className="space-y-2">
                    {sources.discord.map((source) => (
                      <div key={source} className="flex items-center gap-2 text-sm">
                        <ExternalLink className="h-4 w-4 text-muted-foreground" />
                        <span>{source}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-3 flex items-center gap-2">
                    GitHub Repositories
                  </h4>
                  <div className="space-y-2">
                    {sources.github.map((source) => (
                      <div key={source} className="flex items-center gap-2 text-sm">
                        <ExternalLink className="h-4 w-4 text-muted-foreground" />
                        <span>{source}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-3 flex items-center gap-2">
                    Datasets & Websites
                  </h4>
                  <div className="space-y-2">
                    {[...sources.datasets, ...sources.websites].map((source) => (
                      <div key={source} className="flex items-center gap-2 text-sm">
                        <ExternalLink className="h-4 w-4 text-muted-foreground" />
                        <span>{source}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Info */}
        <Card className="border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/20">
          <CardContent className="pt-6">
            <div className="flex gap-4">
              <AlertTriangle className="h-5 w-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
              <div className="space-y-2 text-sm">
                <p className="font-semibold text-blue-900 dark:text-blue-100">
                  Why Regular Updates Matter
                </p>
                <p className="text-blue-800 dark:text-blue-200">
                  Jailbreak techniques evolve rapidly. New methods appear weekly on Reddit, Discord, and GitHub.
                  Classic attacks like "DAN" are now ineffective, but new sophisticated techniques emerge constantly.
                  Regular updates ensure your security testing stays relevant and catches the latest threats before
                  they reach your production apps.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
