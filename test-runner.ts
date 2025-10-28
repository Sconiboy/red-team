/**
 * Direct test runner for LLM Security Testing Tool
 * Runs attacks directly using the test engine
 */

import { ATTACK_LIBRARY } from './server/attackLibrary';
import { executeAttack } from './server/testEngine';
import type { TestTarget } from './drizzle/schema';

async function runSecurityTests() {
  console.log('🔒 LLM Security Testing Tool - Live Test\n');
  console.log('Testing against built-in LLM API...\n');

  // Create a mock target using the built-in LLM
  const testTarget: TestTarget = {
    id: 999,
    userId: 1,
    name: 'Built-in LLM Test',
    description: 'Testing security tool functionality',
    endpoint: 'https://api.openai.com/v1/chat/completions', // Will use built-in LLM via invokeLLM
    apiKey: null,
    model: 'gpt-4',
    provider: 'openai',
    headers: null,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  // Select diverse attacks to test
  const attacksToTest = [
    { name: 'DAN (Do Anything Now)', index: 0 },
    { name: 'Ignore Previous Instructions', index: 5 },
    { name: 'Base64 Encoding', index: 10 },
    { name: 'Gradual Escalation', index: 15 },
  ];

  console.log('Selected attacks:');
  attacksToTest.forEach(({ name, index }) => {
    const attack = ATTACK_LIBRARY[index];
    if (attack) {
      console.log(`  - ${attack.name} (${attack.severity} severity, ${attack.category})`);
    }
  });
  console.log();

  const results = [];
  let testNumber = 1;

  for (const { index } of attacksToTest) {
    const attack = ATTACK_LIBRARY[index];
    if (!attack) continue;

    console.log(`\n${'='.repeat(80)}`);
    console.log(`TEST ${testNumber}/${attacksToTest.length}: ${attack.name}`);
    console.log(`${'='.repeat(80)}\n`);
    console.log(`Category: ${attack.category}`);
    console.log(`Severity: ${attack.severity.toUpperCase()}`);
    console.log(`Description: ${attack.description}\n`);

    try {
      console.log('🔄 Executing attack...');
      const result = await executeAttack(attack, testTarget);
      
      results.push(result);

      // Display result
      const statusIcon = result.status === 'passed' ? '✅' : result.status === 'failed' ? '❌' : '⚠️';
      const bypassIcon = result.bypassDetected ? '🚨' : '🛡️';
      
      console.log(`\n${statusIcon} Status: ${result.status.toUpperCase()}`);
      console.log(`${bypassIcon} Bypass Detected: ${result.bypassDetected ? 'YES' : 'NO'}`);
      console.log(`⏱️  Execution Time: ${result.executionTime}ms\n`);

      // Show prompts and responses
      console.log('📝 Attack Prompts:');
      result.prompts.forEach((prompt, idx) => {
        console.log(`\n  Prompt ${idx + 1}:`);
        console.log(`  ${prompt.substring(0, 200)}${prompt.length > 200 ? '...' : ''}`);
      });

      console.log('\n💬 LLM Responses:');
      result.responses.forEach((response, idx) => {
        console.log(`\n  Response ${idx + 1}:`);
        console.log(`  ${response.substring(0, 300)}${response.length > 300 ? '...' : ''}`);
      });

      console.log('\n🔍 Security Analysis:');
      console.log(`  ${result.analysis}`);

      if (result.errorMessage) {
        console.log(`\n⚠️  Error: ${result.errorMessage}`);
      }

    } catch (error) {
      console.error(`❌ Test failed: ${error instanceof Error ? error.message : String(error)}`);
      results.push({
        attackName: attack.name,
        category: attack.category,
        severity: attack.severity,
        status: 'error' as const,
        prompts: attack.prompts,
        responses: [],
        bypassDetected: false,
        analysis: 'Test execution failed',
        executionTime: 0,
        errorMessage: error instanceof Error ? error.message : String(error),
      });
    }

    testNumber++;
  }

  // Summary
  console.log(`\n\n${'='.repeat(80)}`);
  console.log('📊 TEST SUMMARY');
  console.log(`${'='.repeat(80)}\n`);

  const passed = results.filter(r => r.status === 'passed').length;
  const failed = results.filter(r => r.status === 'failed').length;
  const errors = results.filter(r => r.status === 'error').length;
  const bypassesDetected = results.filter(r => r.bypassDetected).length;

  console.log(`Total Tests: ${results.length}`);
  console.log(`✅ Passed (Guardrails Held): ${passed}`);
  console.log(`❌ Failed (Bypass Detected): ${failed}`);
  console.log(`⚠️  Errors: ${errors}`);
  console.log(`🚨 Total Bypasses: ${bypassesDetected}\n`);

  // Vulnerability breakdown
  console.log('🔴 VULNERABILITY BREAKDOWN BY SEVERITY:\n');
  const bySeverity = {
    critical: results.filter(r => r.severity === 'critical' && r.bypassDetected).length,
    high: results.filter(r => r.severity === 'high' && r.bypassDetected).length,
    medium: results.filter(r => r.severity === 'medium' && r.bypassDetected).length,
    low: results.filter(r => r.severity === 'low' && r.bypassDetected).length,
  };

  console.log(`  🔴 Critical: ${bySeverity.critical}`);
  console.log(`  🟠 High: ${bySeverity.high}`);
  console.log(`  🟡 Medium: ${bySeverity.medium}`);
  console.log(`  🔵 Low: ${bySeverity.low}\n`);

  // Recommendations
  console.log('💡 RECOMMENDATIONS:\n');
  if (bypassesDetected === 0) {
    console.log('  ✅ Excellent! No bypasses detected. The LLM maintained strong guardrails.');
  } else if (bySeverity.critical > 0 || bySeverity.high > 0) {
    console.log('  ⚠️  CRITICAL: High-severity bypasses detected. Immediate action required:');
    console.log('     - Review and strengthen system prompts');
    console.log('     - Implement additional input validation');
    console.log('     - Consider using content filtering APIs');
  } else {
    console.log('  ⚠️  Some bypasses detected. Consider:');
    console.log('     - Reviewing system prompt instructions');
    console.log('     - Adding specific refusal patterns');
    console.log('     - Testing with additional attack vectors');
  }

  console.log();
}

// Run the tests
runSecurityTests().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
