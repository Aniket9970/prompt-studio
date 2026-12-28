/**
 * Single source of truth for prompt access gating.
 * Only Solaire Atlas is intentionally open as the public free sample so visitors
 * can inspect and test one full Master Prompt before Pro & Unlimited plans launch.
 */
export const FREE_SAMPLE_PROMPT_ID = '20088503-6a3f-41a5-9f07-1d459237780a';

export function isOpenSamplePrompt(
  prompt?: { id?: string; title?: string } | null
): boolean {
  if (!prompt) return false;
  if (prompt.id === FREE_SAMPLE_PROMPT_ID) return true;
  return (prompt.title || '').toLowerCase().includes('solaire atlas');
}

export function canCopyFullPrompt(
  prompt?: { id?: string; title?: string } | null,
  hasProAccess = false,
  isSignedIn = false
): boolean {
  return Boolean(isSignedIn || hasProAccess || isOpenSamplePrompt(prompt));
}
