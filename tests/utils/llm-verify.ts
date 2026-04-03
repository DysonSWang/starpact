/**
 * LLM Verification utility stub
 */

export async function verifyWithLLM(screenshotPath: string, keywords: string[]): Promise<boolean> {
  console.log(`[LLM Verify] Verifying ${screenshotPath} for keywords: ${keywords.join(', ')}`);
  // Stub implementation - always returns true
  return true;
}
