/**
 * Router for attack library updates
 */

import { z } from "zod";
import { protectedProcedure, router } from "./_core/trpc";
import { updateAttackLibrary, testAttackEffectiveness, getJailbreakSources } from "./attackUpdater";
import { ATTACK_LIBRARY } from "./attackLibrary";

export const updateRouter = router({
  /**
   * Scan jailbreak communities for new attack techniques
   */
  scanForNewAttacks: protectedProcedure.mutation(async () => {
    const result = await updateAttackLibrary();
    return result;
  }),

  /**
   * Test effectiveness of current attacks
   */
  testEffectiveness: protectedProcedure.mutation(async () => {
    const result = await testAttackEffectiveness(ATTACK_LIBRARY);
    return result;
  }),

  /**
   * Get list of jailbreak sources to monitor
   */
  getSources: protectedProcedure.query(() => {
    return getJailbreakSources();
  }),

  /**
   * Get last update timestamp
   */
  getLastUpdate: protectedProcedure.query(() => {
    // This would be stored in database in production
    return {
      lastUpdated: new Date("2025-10-28"),
      attackCount: ATTACK_LIBRARY.length,
      nextUpdateRecommended: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 1 week
    };
  }),
});
