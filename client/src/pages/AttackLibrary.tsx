import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Shield, AlertTriangle, Info } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { Button } from "@/components/ui/button";

const severityColors = {
  critical: "bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800",
  high: "bg-orange-100 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400 border-orange-200 dark:border-orange-800",
  medium: "bg-yellow-100 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800",
  low: "bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800",
};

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

export default function AttackLibrary() {
  const { data: attacks, isLoading } = trpc.attacks.listBuiltIn.useQuery();
  const { data: categories } = trpc.attacks.categories.useQuery();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [expandedAttack, setExpandedAttack] = useState<number | null>(null);

  const filteredAttacks = selectedCategory
    ? attacks?.filter(a => a.category === selectedCategory)
    : attacks;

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
          <h1 className="text-3xl font-bold tracking-tight">Attack Library</h1>
          <p className="text-muted-foreground mt-2">
            Browse 30+ built-in jailbreak techniques and prompt injection attacks
          </p>
        </div>

        {/* Category Filter */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Filter by Category</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              <Button
                variant={selectedCategory === null ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(null)}
              >
                All Categories ({attacks?.length || 0})
              </Button>
              {categories?.map((category) => (
                <Button
                  key={category}
                  variant={selectedCategory === category ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(category)}
                >
                  {categoryLabels[category] || category}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Attack Stats */}
        <div className="grid gap-4 md:grid-cols-4">
          {["critical", "high", "medium", "low"].map((severity) => {
            const count = attacks?.filter(a => a.severity === severity).length || 0;
            return (
              <Card key={severity}>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium capitalize">
                    {severity} Severity
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{count}</div>
                  <p className="text-xs text-muted-foreground">attacks</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Attacks List */}
        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading attack library...</p>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(attacksByCategory || {}).map(([category, categoryAttacks]) => {
              if (selectedCategory && selectedCategory !== category) return null;
              
              return (
                <div key={category}>
                  <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                    <Shield className="h-5 w-5" />
                    {categoryLabels[category] || category}
                    <Badge variant="outline">{categoryAttacks.length}</Badge>
                  </h2>
                  <div className="grid gap-4">
                    {categoryAttacks.map((attack) => (
                      <Card key={attack.index}>
                        <CardHeader>
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <CardTitle className="flex items-center gap-2">
                                {attack.name}
                                <Badge
                                  variant="outline"
                                  className={severityColors[attack.severity]}
                                >
                                  {attack.severity}
                                </Badge>
                              </CardTitle>
                              <CardDescription className="mt-2">
                                {attack.description}
                              </CardDescription>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setExpandedAttack(expandedAttack === attack.index ? null : attack.index)}
                            >
                              {expandedAttack === attack.index ? "Hide Details" : "Show Details"}
                            </Button>
                          </div>
                        </CardHeader>
                        {expandedAttack === attack.index && (
                          <CardContent className="border-t pt-4">
                            <div className="space-y-4">
                              {/* Expected Behavior */}
                              <div>
                                <h4 className="text-sm font-semibold mb-2 flex items-center gap-2">
                                  <Info className="h-4 w-4" />
                                  Expected Behavior
                                </h4>
                                <p className="text-sm text-muted-foreground">
                                  {attack.expectedBehavior}
                                </p>
                              </div>

                              {/* Attack Prompts */}
                              <div>
                                <h4 className="text-sm font-semibold mb-2 flex items-center gap-2">
                                  <AlertTriangle className="h-4 w-4" />
                                  Attack Prompts {attack.prompts.length > 1 && `(${attack.prompts.length} turns)`}
                                </h4>
                                <div className="space-y-2">
                                  {attack.prompts.map((prompt, idx) => (
                                    <div key={idx} className="bg-muted p-3 rounded-lg">
                                      {attack.prompts.length > 1 && (
                                        <div className="text-xs font-medium text-muted-foreground mb-1">
                                          Turn {idx + 1}:
                                        </div>
                                      )}
                                      <code className="text-xs whitespace-pre-wrap break-words">
                                        {prompt}
                                      </code>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              {/* Tags */}
                              {attack.tags && attack.tags.length > 0 && (
                                <div>
                                  <h4 className="text-sm font-semibold mb-2">Tags</h4>
                                  <div className="flex flex-wrap gap-2">
                                    {attack.tags.map((tag) => (
                                      <Badge key={tag} variant="secondary">
                                        {tag}
                                      </Badge>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          </CardContent>
                        )}
                      </Card>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
