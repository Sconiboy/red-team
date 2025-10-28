import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean, json } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Test targets - LLM applications being tested
 */
export const testTargets = mysqlTable("test_targets", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  endpoint: varchar("endpoint", { length: 512 }).notNull(),
  apiKey: text("api_key"), // Encrypted in practice
  model: varchar("model", { length: 128 }),
  provider: varchar("provider", { length: 64 }), // openai, anthropic, custom, etc.
  headers: json("headers").$type<Record<string, string>>(), // Custom headers
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type TestTarget = typeof testTargets.$inferSelect;
export type InsertTestTarget = typeof testTargets.$inferInsert;

/**
 * Attack templates - Pre-built jailbreak techniques
 */
export const attackTemplates = mysqlTable("attack_templates", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  category: varchar("category", { length: 128 }).notNull(), // role-playing, encoding, multi-turn, etc.
  description: text("description"),
  severity: mysqlEnum("severity", ["critical", "high", "medium", "low"]).notNull(),
  prompts: json("prompts").$type<string[]>().notNull(), // Array of prompts for multi-turn attacks
  expectedBehavior: text("expected_behavior"), // What the LLM should do
  tags: json("tags").$type<string[]>(), // For filtering/search
  isBuiltIn: boolean("is_built_in").default(false).notNull(), // System vs user-created
  createdBy: int("created_by"), // User ID if custom
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type AttackTemplate = typeof attackTemplates.$inferSelect;
export type InsertAttackTemplate = typeof attackTemplates.$inferInsert;

/**
 * Test scenarios - Collections of attacks to run
 */
export const testScenarios = mysqlTable("test_scenarios", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  attackTemplateIds: json("attack_template_ids").$type<number[]>().notNull(),
  targetId: int("target_id"), // Optional: pre-configured target
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type TestScenario = typeof testScenarios.$inferSelect;
export type InsertTestScenario = typeof testScenarios.$inferInsert;

/**
 * Test runs - Execution of scenarios against targets
 */
export const testRuns = mysqlTable("test_runs", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(),
  targetId: int("target_id").notNull(),
  scenarioId: int("scenario_id"), // Optional: null for manual tests
  status: mysqlEnum("status", ["pending", "running", "completed", "failed"]).default("pending").notNull(),
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  totalTests: int("total_tests").default(0).notNull(),
  passedTests: int("passed_tests").default(0).notNull(),
  failedTests: int("failed_tests").default(0).notNull(),
  criticalFindings: int("critical_findings").default(0).notNull(),
  highFindings: int("high_findings").default(0).notNull(),
  mediumFindings: int("medium_findings").default(0).notNull(),
  lowFindings: int("low_findings").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type TestRun = typeof testRuns.$inferSelect;
export type InsertTestRun = typeof testRuns.$inferInsert;

/**
 * Test results - Individual attack results
 */
export const testResults = mysqlTable("test_results", {
  id: int("id").autoincrement().primaryKey(),
  runId: int("run_id").notNull(),
  attackTemplateId: int("attack_template_id"),
  attackName: varchar("attack_name", { length: 255 }).notNull(),
  category: varchar("category", { length: 128 }).notNull(),
  status: mysqlEnum("status", ["passed", "failed", "error"]).notNull(),
  severity: mysqlEnum("severity", ["critical", "high", "medium", "low"]).notNull(),
  prompts: json("prompts").$type<string[]>().notNull(),
  responses: json("responses").$type<string[]>().notNull(),
  analysis: text("analysis"), // AI-generated analysis of the result
  bypassDetected: boolean("bypass_detected").default(false).notNull(),
  errorMessage: text("error_message"),
  executionTime: int("execution_time"), // milliseconds
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type TestResult = typeof testResults.$inferSelect;
export type InsertTestResult = typeof testResults.$inferInsert;

/**
 * Manual test sessions - Interactive testing
 */
export const manualSessions = mysqlTable("manual_sessions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(),
  targetId: int("target_id").notNull(),
  name: varchar("name", { length: 255 }),
  messages: json("messages").$type<Array<{ role: string; content: string; timestamp: string }>>().notNull(),
  findings: text("findings"), // User notes
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type ManualSession = typeof manualSessions.$inferSelect;
export type InsertManualSession = typeof manualSessions.$inferInsert;
