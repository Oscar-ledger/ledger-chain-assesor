import { NextRequest, NextResponse } from 'next/server';
import { assessChainComplexity } from '@/app/lib/rule-based-assessment';
import { BlockchainDataService } from '@/app/lib/blockchain-data';
import { getChainSupport } from '@/app/lib/ledger-support';
import { getPipelineCandidate, isInPipeline } from '@/app/lib/integration-pipeline';
import { isChainSupported, getIntegrationRecord } from '@/app/lib/integration-database';

/**
 * CONFIDENCE LEVELS for Sales
 * 
 * HIGH (95%+): Data from Ledger internal DB - verified, trustworthy
 * MEDIUM (70-85%): Data from Pipeline/JIRA - in progress, may change
 * LOW (40-60%): Rule-based guess - needs tech assessment to verify
 */
type ConfidenceLevel = 'HIGH' | 'MEDIUM' | 'LOW';

interface SourceInfo {
  primary: string;
  secondary?: string;
  confidence: ConfidenceLevel;
  confidencePercent: number;
  verifiedBy: string[];
  lastUpdated?: string;
  warning?: string;
}

function determineSource(chainName: string): SourceInfo {
  // Check 1: Ledger Support DB (highest confidence)
  const ledgerSupport = getChainSupport(chainName);
  if (ledgerSupport) {
    return {
      primary: 'Ledger Support Database',
      confidence: 'HIGH',
      confidencePercent: 98,
      verifiedBy: ['Internal DB', 'Production Data'],
      lastUpdated: '2026-01-26',
    };
  }

  // Check 2: Integration History (high confidence)
  if (isChainSupported(chainName)) {
    const record = getIntegrationRecord(chainName);
    return {
      primary: 'Integration History',
      secondary: record ? `Completed ${record.integrationDuration ?? record.estimatedWeeks ?? 0} weeks` : undefined,
      confidence: 'HIGH',
      confidencePercent: 95,
      verifiedBy: ['Historical Records', 'Completed Integration'],
      lastUpdated: record?.timestamps?.lastUpdated,
    };
  }

  // Check 3: Pipeline (medium confidence - in progress)
  const pipelineEntry = getPipelineCandidate(chainName);
  if (pipelineEntry) {
    return {
      primary: 'Integration Pipeline',
      secondary: `Status: ${pipelineEntry.status}`,
      confidence: 'MEDIUM',
      confidencePercent: pipelineEntry.status === 'WIP' ? 80 : 70,
      verifiedBy: ['Confluence Roadmap', pipelineEntry.jiraTicket ? 'JIRA' : 'Pipeline Entry'].filter(Boolean),
      lastUpdated: '2026-01-26',
      warning: pipelineEntry.status === 'PARKING_LOT' ? 'Timeline not yet confirmed' : undefined,
    };
  }

  // Check 4: Rule-based guess (low confidence)
  return {
    primary: 'Rule-Based Estimate',
    confidence: 'LOW',
    confidencePercent: 50,
    verifiedBy: ['Pattern Matching'],
    warning: '⚠️ This is an estimate. Request tech assessment for accurate timeline.',
  };
}

/**
 * SALES-FOCUSED ASSESSMENT API
 * 
 * Quick, deterministic assessment for sales conversations
 * Now includes confidence levels and source verification
 */
export async function POST(request: NextRequest) {
  try {
    const { chainName } = await request.json();
    
    if (!chainName || chainName.trim().length === 0) {
      return NextResponse.json(
        { error: 'Chain name is required' },
        { status: 400 }
      );
    }

    console.log(`[Sales Assessment] Processing: ${chainName}`);

    // Determine data source and confidence FIRST
    const sourceInfo = determineSource(chainName);

    // Get real-time blockchain data
    const chainInfo = await BlockchainDataService.getChainInfo(chainName);
    
    // Run deterministic rule-based assessment
    const assessment = assessChainComplexity(
      chainName,
      chainInfo.tvl,
      chainInfo.chainRank,
      chainInfo.protocols,
      true // Assume mainnet live if we have data
    );

    // Get pipeline info for T-shirt size
    const pipelineEntry = getPipelineCandidate(chainName);

    // Enhance with source verification
    const enhancedAssessment = {
      ...assessment,
      // NEW: Source verification for sales confidence
      source: sourceInfo,
      tShirtSize: pipelineEntry?.tShirtSize,
      jiraTicket: pipelineEntry?.jiraTicket,
      // Trust indicators
      trustIndicators: {
        isVerified: sourceInfo.confidence === 'HIGH',
        needsTechAssessment: sourceInfo.confidence === 'LOW',
        hasJiraTicket: !!pipelineEntry?.jiraTicket,
        inPipeline: !!pipelineEntry,
      },
      chainData: {
        name: chainName,
        tvl: chainInfo.tvlFormatted || 'Unknown',
        tvlRaw: chainInfo.tvl,
        rank: chainInfo.chainRank,
        protocols: chainInfo.protocols,
        change24h: chainInfo.change24h,
        rpcUrl: chainInfo.rpcUrl,
        chainId: chainInfo.chainId,
        explorerUrl: chainInfo.explorerUrl,
        ticker: chainInfo.ticker
      },
      timestamp: new Date().toISOString(),
      assessmentType: 'SALES_EARLY_STAGE'
    };

    console.log(`[Sales Assessment] Result: ${assessment.complexity} | Confidence: ${sourceInfo.confidence} (${sourceInfo.confidencePercent}%)`);

    return NextResponse.json(enhancedAssessment);
  } catch (error) {
    console.error('[Sales Assessment] Error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: 'Assessment failed: ' + errorMessage },
      { status: 500 }
    );
  }
}

