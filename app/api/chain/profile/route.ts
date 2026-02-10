import { NextRequest, NextResponse } from 'next/server';
import { getChainProfile } from '@/app/lib/chain-profiles';
import { getPipelineCandidate } from '@/app/lib/integration-pipeline';
import { getChainSupport } from '@/app/lib/ledger-support';

/**
 * GET /api/chain/profile?chainName=Monad
 *
 * Returns rich profile for a chain (phase, market cap, chain family,
 * smart contract language, history, documentation). Merges with pipeline
 * and ledger-support when present.
 */
export async function GET(request: NextRequest) {
  const chainName = request.nextUrl.searchParams.get('chainName')?.trim();
  if (!chainName) {
    return NextResponse.json(
      { error: 'chainName query parameter is required' },
      { status: 400 }
    );
  }

  const profile = getChainProfile(chainName);
  const pipeline = getPipelineCandidate(chainName);
  const ledger = getChainSupport(chainName);

  return NextResponse.json({
    chainName,
    profile: profile || null,
    pipeline: pipeline
      ? {
          status: pipeline.status,
          tier: pipeline.tier,
          deviceAppStatus: pipeline.deviceAppStatus,
          tShirtSize: pipeline.tShirtSize,
          notes: pipeline.notes,
          jiraTicket: pipeline.jiraTicket,
        }
      : null,
    ledger: ledger
      ? {
          category: ledger.category,
          ledgerWallet: ledger.ledgerWallet,
          deviceApp: ledger.deviceApp,
          enterprise: ledger.enterprise,
        }
      : null,
  });
}
