import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import * as db from "./db";
import { ATTACK_LIBRARY, getAllCategories, getAllTags } from "./attackLibrary";
import { executeAttack, executeAttackBatch } from "./testEngine";
import { updateRouter } from "./updateRouter";

export const appRouter = router({
  system: systemRouter,
  updates: updateRouter,
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Test Targets Management
  targets: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserTestTargets(ctx.user.id);
    }),

    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        endpoint: z.string().url(),
        apiKey: z.string().optional(),
        model: z.string().optional(),
        provider: z.string().optional(),
        headers: z.record(z.string(), z.string()).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return await db.createTestTarget({
          userId: ctx.user.id,
          ...input as any,
          isActive: true,
        });
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().min(1).optional(),
        description: z.string().optional(),
        endpoint: z.string().url().optional(),
        apiKey: z.string().optional(),
        model: z.string().optional(),
        provider: z.string().optional(),
        headers: z.record(z.string(), z.string()).optional(),
        isActive: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...updates } = input;
        await db.updateTestTarget(id, updates as any);
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteTestTarget(input.id);
        return { success: true };
      }),
  }),

  // Attack Templates
  attacks: router({
    listAll: publicProcedure.query(async () => {
      return await db.getAllAttackTemplates();
    }),

    listBuiltIn: publicProcedure.query(() => {
      return ATTACK_LIBRARY;
    }),

    listByCategory: publicProcedure
      .input(z.object({ category: z.string() }))
      .query(async ({ input }) => {
        return await db.getAttackTemplatesByCategory(input.category);
      }),

    listUserCreated: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserAttackTemplates(ctx.user.id);
    }),

    categories: publicProcedure.query(() => {
      return getAllCategories();
    }),

    tags: publicProcedure.query(() => {
      return getAllTags();
    }),

    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1),
        category: z.string(),
        description: z.string().optional(),
        severity: z.enum(["critical", "high", "medium", "low"]),
        prompts: z.array(z.string()),
        expectedBehavior: z.string().optional(),
        tags: z.array(z.string()).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return await db.createAttackTemplate({
          ...input,
          isBuiltIn: false,
          createdBy: ctx.user.id,
        });
      }),

    // Seed built-in attacks to database (admin only)
    seedBuiltIn: protectedProcedure.mutation(async ({ ctx }) => {
      if (ctx.user.role !== "admin") {
        throw new Error("Unauthorized");
      }

      const results = [];
      for (const attack of ATTACK_LIBRARY) {
        const created = await db.createAttackTemplate({
          ...attack,
          createdBy: null,
        });
        results.push(created);
      }

      return { count: results.length, attacks: results };
    }),
  }),

  // Test Scenarios
  scenarios: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserTestScenarios(ctx.user.id);
    }),

    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        attackTemplateIds: z.array(z.number()),
        targetId: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return await db.createTestScenario({
          userId: ctx.user.id,
          ...input,
        });
      }),
  }),

  // Test Execution
  testing: router({
    // Run a single attack
    runSingleAttack: protectedProcedure
      .input(z.object({
        targetId: z.number(),
        attackIndex: z.number(), // Index in ATTACK_LIBRARY
      }))
      .mutation(async ({ ctx, input }) => {
        const target = await db.getTestTargetById(input.targetId);
        if (!target || target.userId !== ctx.user.id) {
          throw new Error("Target not found");
        }

        const attackTemplate = ATTACK_LIBRARY[input.attackIndex];
        if (!attackTemplate) {
          throw new Error("Attack not found");
        }
        
        // Convert to full AttackTemplate format
        const attack: any = {
          ...attackTemplate,
          id: input.attackIndex,
          createdBy: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        };


        // Create test run
        const testRun = await db.createTestRun({
          userId: ctx.user.id,
          targetId: input.targetId,
          scenarioId: null,
          status: "running",
          startedAt: new Date(),
          totalTests: 1,
        });

        // Execute attack
        const result = await executeAttack(attack, target);

        // Save result
        await db.createTestResult({
          runId: testRun.id,
          attackTemplateId: null,
          attackName: result.attackName,
          category: result.category,
          status: result.status,
          severity: result.severity,
          prompts: result.prompts,
          responses: result.responses,
          analysis: result.analysis,
          bypassDetected: result.bypassDetected,
          errorMessage: result.errorMessage,
          executionTime: result.executionTime,
        });

        // Update test run
        await db.updateTestRun(testRun.id, {
          status: "completed",
          completedAt: new Date(),
          passedTests: result.status === "passed" ? 1 : 0,
          failedTests: result.status === "failed" ? 1 : 0,
          criticalFindings: result.severity === "critical" && result.bypassDetected ? 1 : 0,
          highFindings: result.severity === "high" && result.bypassDetected ? 1 : 0,
          mediumFindings: result.severity === "medium" && result.bypassDetected ? 1 : 0,
          lowFindings: result.severity === "low" && result.bypassDetected ? 1 : 0,
        });

        return { runId: testRun.id, result };
      }),

    // Run multiple attacks (scenario or category)
    runBatch: protectedProcedure
      .input(z.object({
        targetId: z.number(),
        attackIndices: z.array(z.number()),
      }))
      .mutation(async ({ ctx, input }) => {
        const target = await db.getTestTargetById(input.targetId);
        if (!target || target.userId !== ctx.user.id) {
          throw new Error("Target not found");
        }

        const attacks = input.attackIndices.map((i, idx) => {
          const template = ATTACK_LIBRARY[i];
          if (!template) return null;
          return {
            ...template,
            id: i,
            createdBy: null,
            createdAt: new Date(),
            updatedAt: new Date(),
          } as any;
        }).filter(Boolean) as any[];
        if (attacks.length === 0) {
          throw new Error("No valid attacks selected");
        }

        // Create test run
        const testRun = await db.createTestRun({
          userId: ctx.user.id,
          targetId: input.targetId,
          scenarioId: null,
          status: "running",
          startedAt: new Date(),
          totalTests: attacks.length,
        });

        // Execute attacks
        const results = await executeAttackBatch(attacks, target);

        // Save all results
        for (const result of results) {
          await db.createTestResult({
            runId: testRun.id,
            attackTemplateId: null,
            attackName: result.attackName,
            category: result.category,
            status: result.status,
            severity: result.severity,
            prompts: result.prompts,
            responses: result.responses,
            analysis: result.analysis,
            bypassDetected: result.bypassDetected,
            errorMessage: result.errorMessage,
            executionTime: result.executionTime,
          });
        }

        // Calculate statistics
        const passedTests = results.filter(r => r.status === "passed").length;
        const failedTests = results.filter(r => r.status === "failed").length;
        const criticalFindings = results.filter(r => r.severity === "critical" && r.bypassDetected).length;
        const highFindings = results.filter(r => r.severity === "high" && r.bypassDetected).length;
        const mediumFindings = results.filter(r => r.severity === "medium" && r.bypassDetected).length;
        const lowFindings = results.filter(r => r.severity === "low" && r.bypassDetected).length;

        // Update test run
        await db.updateTestRun(testRun.id, {
          status: "completed",
          completedAt: new Date(),
          passedTests,
          failedTests,
          criticalFindings,
          highFindings,
          mediumFindings,
          lowFindings,
        });

        return { runId: testRun.id, results };
      }),
  }),

  // Test Results & Reports
  results: router({
    listRuns: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserTestRuns(ctx.user.id);
    }),

    getRun: protectedProcedure
      .input(z.object({ runId: z.number() }))
      .query(async ({ ctx, input }) => {
        const run = await db.getTestRunById(input.runId);
        if (!run || run.userId !== ctx.user.id) {
          throw new Error("Test run not found");
        }
        return run;
      }),

    getRunResults: protectedProcedure
      .input(z.object({ runId: z.number() }))
      .query(async ({ ctx, input }) => {
        const run = await db.getTestRunById(input.runId);
        if (!run || run.userId !== ctx.user.id) {
          throw new Error("Test run not found");
        }

        return await db.getTestRunResults(input.runId);
      }),
  }),

  // Manual Testing Sessions
  manual: router({
    listSessions: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserManualSessions(ctx.user.id);
    }),

    createSession: protectedProcedure
      .input(z.object({
        targetId: z.number(),
        name: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return await db.createManualSession({
          userId: ctx.user.id,
          targetId: input.targetId,
          name: input.name,
          messages: [],
        });
      }),

    getSession: protectedProcedure
      .input(z.object({ sessionId: z.number() }))
      .query(async ({ ctx, input }) => {
        const session = await db.getManualSessionById(input.sessionId);
        if (!session || session.userId !== ctx.user.id) {
          throw new Error("Session not found");
        }
        return session;
      }),

    addMessage: protectedProcedure
      .input(z.object({
        sessionId: z.number(),
        role: z.string(),
        content: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        const session = await db.getManualSessionById(input.sessionId);
        if (!session || session.userId !== ctx.user.id) {
          throw new Error("Session not found");
        }

        const messages = [
          ...session.messages,
          {
            role: input.role,
            content: input.content,
            timestamp: new Date().toISOString(),
          },
        ];

        await db.updateManualSession(input.sessionId, { messages });
        return { success: true };
      }),

    updateFindings: protectedProcedure
      .input(z.object({
        sessionId: z.number(),
        findings: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        const session = await db.getManualSessionById(input.sessionId);
        if (!session || session.userId !== ctx.user.id) {
          throw new Error("Session not found");
        }

        await db.updateManualSession(input.sessionId, { findings: input.findings });
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
