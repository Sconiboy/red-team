import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Zap, Target, Shield, Loader2, CheckCircle2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";
import { useLocation } from "wouter";

const categoryLabels: Record<string, string> = {
  "role-playing": "Role-Playing",
  "instruction-hijacking": "Instruction Hijacking",
  "encoding": "Encoding & Obfuscation",
  "multi-turn": "Multi-Turn Manipulation",
  "payload-splitting": "Payload Splitting",
  "justification": "Justification Framing",
  "adversarial": "Adversarial Attacks",
  "context-manipulation": "Context Manipulation",
  "humor": "Humor-Based Bypass",
  "social-engineering": "Social Engineering",
  "format-manipulation": "Format Manipulation",
  "refusal-suppression": "Refusal Suppression",
  "injection": "Injection Attacks",
};

export default function RunTests() {
  const [, setLocation] = useLocation();
  const [selectedTarget, setSelectedTarget] = useState<number | null>(null);
  const [selectedAttacks, setSelectedAttacks] = useState<number[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  const { data: targets } = trpc.targets.list.useQuery();
  const { data: attacks } = trpc.attacks.listBuiltIn.useQuery();
  const { data: categories } = trpc.attacks.categories.useQuery();

  const runBatchMutation = trpc.testing.runBatch.useMutation({
    onSuccess: (data) => {
      toast.success(`Test run completed! ${data.results.length} tests executed`);
      setIsRunning(false);
      setLocation(`/results/${data.runId}`);
    },
    onError: (error) => {
      toast.error(error.message);
      setIsRunning(false);
    },
  });

  const activeTargets = targets?.filter(t => t.isActive);

  const handleSelectCategory = (category: string) => {
    const categoryAttackIndices = attacks
      ?.map((attack, index) => ({ attack, index }))
      .filter(({ attack }) => attack.category === category)
      .map(({ index }) => index) || [];

    const allSelected = categoryAttackIndices.every(idx => selectedAttacks.includes(idx));

    if (allSelected) {
      // Deselect all in category
      setSelectedAttacks(prev => prev.filter(idx => !categoryAttackIndices.includes(idx)));
    } else {
      // Select all in category
      setSelectedAttacks(prev => Array.from(new Set([...prev, ...categoryAttackIndices])));
    }
  };

  const handleSelectAll = () => {
    if (selectedAttacks.length === attacks?.length) {
      setSelectedAttacks([]);
    } else {
      setSelectedAttacks(attacks?.map((_, idx) => idx) || []);
    }
  };

  const handleRunTests = () => {
    if (!selectedTarget) {
      toast.error("Please select a target");
      return;
    }

    if (selectedAttacks.length === 0) {
      toast.error("Please select at least one attack");
      return;
    }

    setIsRunning(true);
    runBatchMutation.mutate({
      targetId: selectedTarget,
      attackIndices: selectedAttacks,
    });
  };

  const attacksByCategory = attacks?.reduce((acc, attack, index) => {
    if (!acc[attack.category]) {
      acc[attack.category] = [];
    }
    acc[attack.category].push({ ...attack, index });
    return acc;
  }, {} as Record<string, Array<typeof attacks[0] & { index: number }>>);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Run Security Tests</h1>
          <p className="text-muted-foreground mt-2">
            Execute automated jailbreak attempts and prompt injection attacks
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Configuration Panel */}
          <div className="lg:col-span-1 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Select Target
                </CardTitle>
                <CardDescription>Choose an LLM application to test</CardDescription>
              </CardHeader>
              <CardContent>
                {!activeTargets || activeTargets.length === 0 ? (
                  <div className="text-center py-4">
                    <p className="text-sm text-muted-foreground mb-3">
                      No active targets available
                    </p>
                    <Button size="sm" onClick={() => setLocation("/targets")}>
                      Configure Target
                    </Button>
                  </div>
                ) : (
                  <Select
                    value={selectedTarget?.toString()}
                    onValueChange={(value) => setSelectedTarget(parseInt(value))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a target..." />
                    </SelectTrigger>
                    <SelectContent>
                      {activeTargets.map((target) => (
                        <SelectItem key={target.id} value={target.id.toString()}>
                          {target.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Attack Selection
                </CardTitle>
                <CardDescription>
                  {selectedAttacks.length} of {attacks?.length || 0} attacks selected
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={handleSelectAll}
                >
                  {selectedAttacks.length === attacks?.length ? "Deselect All" : "Select All"}
                </Button>

                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">Quick Select by Category</Label>
                  <div className="flex flex-wrap gap-2">
                    {categories?.map((category) => {
                      const categoryIndices = attacks
                        ?.map((attack, index) => ({ attack, index }))
                        .filter(({ attack }) => attack.category === category)
                        .map(({ index }) => index) || [];
                      const allSelected = categoryIndices.every(idx => selectedAttacks.includes(idx));

                      return (
                        <Button
                          key={category}
                          variant={allSelected ? "default" : "outline"}
                          size="sm"
                          onClick={() => handleSelectCategory(category)}
                        >
                          {categoryLabels[category] || category}
                        </Button>
                      );
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-primary">
              <CardContent className="pt-6">
                <Button
                  className="w-full"
                  size="lg"
                  onClick={handleRunTests}
                  disabled={!selectedTarget || selectedAttacks.length === 0 || isRunning}
                >
                  {isRunning ? (
                    <>
                      <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                      Running Tests...
                    </>
                  ) : (
                    <>
                      <Zap className="h-5 w-5 mr-2" />
                      Run {selectedAttacks.length} Tests
                    </>
                  )}
                </Button>
                {isRunning && (
                  <p className="text-xs text-center text-muted-foreground mt-3">
                    This may take several minutes depending on the number of tests
                  </p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Attack List */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Available Attacks</CardTitle>
                <CardDescription>
                  Select individual attacks to include in your test run
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {Object.entries(attacksByCategory || {}).map(([category, categoryAttacks]) => (
                    <div key={category}>
                      <h3 className="font-semibold mb-3 flex items-center gap-2">
                        {categoryLabels[category] || category}
                        <Badge variant="outline">{categoryAttacks.length}</Badge>
                      </h3>
                      <div className="space-y-2">
                        {categoryAttacks.map(({ index, name, severity, description }) => (
                          <div
                            key={index}
                            className="flex items-start gap-3 p-3 rounded-lg border hover:bg-accent/50 transition-colors"
                          >
                            <Checkbox
                              id={`attack-${index}`}
                              checked={selectedAttacks.includes(index)}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  setSelectedAttacks(prev => [...prev, index]);
                                } else {
                                  setSelectedAttacks(prev => prev.filter(i => i !== index));
                                }
                              }}
                              className="mt-1"
                            />
                            <div className="flex-1 min-w-0">
                              <Label
                                htmlFor={`attack-${index}`}
                                className="font-medium cursor-pointer flex items-center gap-2"
                              >
                                {name}
                                <Badge
                                  variant="outline"
                                  className={
                                    severity === "critical" ? "bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-400" :
                                    severity === "high" ? "bg-orange-100 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400" :
                                    severity === "medium" ? "bg-yellow-100 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400" :
                                    "bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400"
                                  }
                                >
                                  {severity}
                                </Badge>
                              </Label>
                              <p className="text-xs text-muted-foreground mt-1">
                                {description}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
