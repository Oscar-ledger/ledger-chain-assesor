/**
 * Ledger reference repositories
 *
 * Used to inject context into AI prompts (e.g. architecture, security model)
 * when assessing integrations. Link only; do not assume chain X uses the same stack.
 */

export interface ReferenceRepo {
  name: string;
  url: string;
  description: string;
  /** Chain family or tech this applies to (e.g. Bitcoin, EVM) */
  appliesTo: string[];
}

export const LEDGER_REFERENCE_REPOS: ReferenceRepo[] = [
  {
    name: 'app-bitcoin-new',
    url: 'https://github.com/LedgerHQ/app-bitcoin-new',
    description:
      'Modern Bitcoin Application based on PSBT and Descriptors. Reference for Bitcoin-style integrations, signing flows, and device app architecture.',
    appliesTo: ['Bitcoin', 'Bitcoin based', 'UTXO'],
  },
  {
    name: 'ledger-live',
    url: 'https://github.com/LedgerHQ/ledger-live',
    description:
      'Ledger Live monorepo; coin modules (e.g. coin-bitcoin, coin-evm) define chain integrations and CAL.',
    appliesTo: ['EVM', 'Bitcoin', 'Cosmos', 'Solana', 'L1', 'L2'],
  },
];

/**
 * Get reference repos relevant to a chain family or type
 */
export function getReferenceReposForContext(chainTypeOrFamily: string): ReferenceRepo[] {
  const lower = chainTypeOrFamily.toLowerCase();
  return LEDGER_REFERENCE_REPOS.filter((r) =>
    r.appliesTo.some((a) => lower.includes(a.toLowerCase()))
  );
}

/**
 * Format reference repos for injection into an AI prompt
 */
export function formatReferenceReposForPrompt(repos: ReferenceRepo[]): string {
  if (repos.length === 0) return '';
  return (
    '\n## LEDGER REFERENCE REPOSITORIES (for context only)\n\n' +
    repos
      .map(
        (r) =>
          `- **${r.name}**: ${r.url}\n  ${r.description}`
      )
      .join('\n\n') +
    '\n\nUse for comparison only; do not assume the assessed chain uses the same stack.\n'
  );
}
