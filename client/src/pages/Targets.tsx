import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Target, Plus, Trash2, Edit, CheckCircle2, XCircle } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";

export default function Targets() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingTarget, setEditingTarget] = useState<number | null>(null);

  const { data: targets, isLoading } = trpc.targets.list.useQuery();
  const utils = trpc.useUtils();

  const createMutation = trpc.targets.create.useMutation({
    onSuccess: () => {
      utils.targets.list.invalidate();
      setIsCreateOpen(false);
      toast.success("Target created successfully");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const updateMutation = trpc.targets.update.useMutation({
    onSuccess: () => {
      utils.targets.list.invalidate();
      setEditingTarget(null);
      toast.success("Target updated successfully");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const deleteMutation = trpc.targets.delete.useMutation({
    onSuccess: () => {
      utils.targets.list.invalidate();
      toast.success("Target deleted successfully");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleCreate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    createMutation.mutate({
      name: formData.get("name") as string,
      description: formData.get("description") as string || undefined,
      endpoint: formData.get("endpoint") as string,
      apiKey: formData.get("apiKey") as string || undefined,
      model: formData.get("model") as string || undefined,
      provider: formData.get("provider") as string || undefined,
    });
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this target?")) {
      deleteMutation.mutate({ id });
    }
  };

  const toggleActive = (id: number, isActive: boolean) => {
    updateMutation.mutate({ id, isActive: !isActive });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Test Targets</h1>
            <p className="text-muted-foreground mt-2">
              Configure LLM applications to test for security vulnerabilities
            </p>
          </div>
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Target
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <form onSubmit={handleCreate}>
                <DialogHeader>
                  <DialogTitle>Add New Target</DialogTitle>
                  <DialogDescription>
                    Configure an LLM application endpoint for security testing
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="name">Name *</Label>
                    <Input
                      id="name"
                      name="name"
                      placeholder="My Educational Assistant"
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      name="description"
                      placeholder="Describe the purpose of this LLM application"
                      rows={2}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="endpoint">API Endpoint *</Label>
                    <Input
                      id="endpoint"
                      name="endpoint"
                      type="url"
                      placeholder="https://api.openai.com/v1/chat/completions"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="provider">Provider</Label>
                      <Input
                        id="provider"
                        name="provider"
                        placeholder="openai, anthropic, custom"
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="model">Model</Label>
                      <Input
                        id="model"
                        name="model"
                        placeholder="gpt-4, claude-3-opus"
                      />
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="apiKey">API Key</Label>
                    <Input
                      id="apiKey"
                      name="apiKey"
                      type="password"
                      placeholder="sk-..."
                    />
                    <p className="text-xs text-muted-foreground">
                      Stored securely. Leave empty if using custom authentication.
                    </p>
                  </div>
                </div>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={createMutation.isPending}>
                    {createMutation.isPending ? "Creating..." : "Create Target"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Targets List */}
        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading targets...</p>
          </div>
        ) : targets && targets.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Target className="h-16 w-16 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No targets configured</h3>
              <p className="text-sm text-muted-foreground mb-6 text-center max-w-md">
                Add your first LLM application to start testing for security vulnerabilities
              </p>
              <Button onClick={() => setIsCreateOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add Your First Target
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {targets?.map((target) => (
              <Card key={target.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className={`p-2 rounded-lg ${
                        target.isActive ? "bg-green-100 dark:bg-green-900/20" : "bg-gray-100 dark:bg-gray-900/20"
                      }`}>
                        <Target className={`h-6 w-6 ${
                          target.isActive ? "text-green-600 dark:text-green-400" : "text-gray-600 dark:text-gray-400"
                        }`} />
                      </div>
                      <div>
                        <CardTitle className="flex items-center gap-2">
                          {target.name}
                          {target.isActive ? (
                            <span className="text-xs bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400 px-2 py-1 rounded">
                              Active
                            </span>
                          ) : (
                            <span className="text-xs bg-gray-100 dark:bg-gray-900/20 text-gray-700 dark:text-gray-400 px-2 py-1 rounded">
                              Inactive
                            </span>
                          )}
                        </CardTitle>
                        <CardDescription className="mt-1">
                          {target.description || "No description"}
                        </CardDescription>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => toggleActive(target.id, target.isActive)}
                      >
                        {target.isActive ? (
                          <XCircle className="h-4 w-4" />
                        ) : (
                          <CheckCircle2 className="h-4 w-4" />
                        )}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(target.id)}
                        disabled={deleteMutation.isPending}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-3 text-sm">
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground w-24">Endpoint:</span>
                      <code className="bg-muted px-2 py-1 rounded text-xs flex-1 truncate">
                        {target.endpoint}
                      </code>
                    </div>
                    {target.provider && (
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground w-24">Provider:</span>
                        <span>{target.provider}</span>
                      </div>
                    )}
                    {target.model && (
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground w-24">Model:</span>
                        <span>{target.model}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground w-24">API Key:</span>
                      <span className="text-xs">
                        {target.apiKey ? "••••••••" : "Not configured"}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
