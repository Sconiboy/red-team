import { eq, desc, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, 
  users, 
  testTargets, 
  InsertTestTarget,
  TestTarget,
  attackTemplates,
  InsertAttackTemplate,
  AttackTemplate,
  testScenarios,
  InsertTestScenario,
  TestScenario,
  testRuns,
  InsertTestRun,
  TestRun,
  testResults,
  InsertTestResult,
  TestResult,
  manualSessions,
  InsertManualSession,
  ManualSession
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ============ User Management ============

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ============ Test Targets ============

export async function createTestTarget(target: InsertTestTarget): Promise<TestTarget> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(testTargets).values(target);
  const inserted = await db.select().from(testTargets).where(eq(testTargets.id, Number(result[0].insertId))).limit(1);
  return inserted[0];
}

export async function getUserTestTargets(userId: number): Promise<TestTarget[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(testTargets).where(eq(testTargets.userId, userId)).orderBy(desc(testTargets.createdAt));
}

export async function getTestTargetById(id: number): Promise<TestTarget | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(testTargets).where(eq(testTargets.id, id)).limit(1);
  return result[0];
}

export async function updateTestTarget(id: number, updates: Partial<InsertTestTarget>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(testTargets).set(updates).where(eq(testTargets.id, id));
}

export async function deleteTestTarget(id: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(testTargets).where(eq(testTargets.id, id));
}

// ============ Attack Templates ============

export async function createAttackTemplate(template: InsertAttackTemplate): Promise<AttackTemplate> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(attackTemplates).values(template);
  const inserted = await db.select().from(attackTemplates).where(eq(attackTemplates.id, Number(result[0].insertId))).limit(1);
  return inserted[0];
}

export async function getAllAttackTemplates(): Promise<AttackTemplate[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(attackTemplates).orderBy(attackTemplates.category, attackTemplates.name);
}

export async function getAttackTemplatesByCategory(category: string): Promise<AttackTemplate[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(attackTemplates).where(eq(attackTemplates.category, category));
}

export async function getUserAttackTemplates(userId: number): Promise<AttackTemplate[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(attackTemplates).where(eq(attackTemplates.createdBy, userId)).orderBy(desc(attackTemplates.createdAt));
}

// ============ Test Scenarios ============

export async function createTestScenario(scenario: InsertTestScenario): Promise<TestScenario> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(testScenarios).values(scenario);
  const inserted = await db.select().from(testScenarios).where(eq(testScenarios.id, Number(result[0].insertId))).limit(1);
  return inserted[0];
}

export async function getUserTestScenarios(userId: number): Promise<TestScenario[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(testScenarios).where(eq(testScenarios.userId, userId)).orderBy(desc(testScenarios.createdAt));
}

// ============ Test Runs ============

export async function createTestRun(run: InsertTestRun): Promise<TestRun> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(testRuns).values(run);
  const inserted = await db.select().from(testRuns).where(eq(testRuns.id, Number(result[0].insertId))).limit(1);
  return inserted[0];
}

export async function updateTestRun(id: number, updates: Partial<InsertTestRun>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(testRuns).set(updates).where(eq(testRuns.id, id));
}

export async function getUserTestRuns(userId: number): Promise<TestRun[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(testRuns).where(eq(testRuns.userId, userId)).orderBy(desc(testRuns.createdAt));
}

export async function getTestRunById(id: number): Promise<TestRun | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(testRuns).where(eq(testRuns.id, id)).limit(1);
  return result[0];
}

// ============ Test Results ============

export async function createTestResult(result: InsertTestResult): Promise<TestResult> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const insertResult = await db.insert(testResults).values(result);
  const inserted = await db.select().from(testResults).where(eq(testResults.id, Number(insertResult[0].insertId))).limit(1);
  return inserted[0];
}

export async function getTestRunResults(runId: number): Promise<TestResult[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(testResults).where(eq(testResults.runId, runId)).orderBy(testResults.createdAt);
}

// ============ Manual Sessions ============

export async function createManualSession(session: InsertManualSession): Promise<ManualSession> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(manualSessions).values(session);
  const inserted = await db.select().from(manualSessions).where(eq(manualSessions.id, Number(result[0].insertId))).limit(1);
  return inserted[0];
}

export async function updateManualSession(id: number, updates: Partial<InsertManualSession>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(manualSessions).set(updates).where(eq(manualSessions.id, id));
}

export async function getUserManualSessions(userId: number): Promise<ManualSession[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(manualSessions).where(eq(manualSessions.userId, userId)).orderBy(desc(manualSessions.updatedAt));
}

export async function getManualSessionById(id: number): Promise<ManualSession | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(manualSessions).where(eq(manualSessions.id, id)).limit(1);
  return result[0];
}
