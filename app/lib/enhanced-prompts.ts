/**
 * ENHANCED AI PROMPTS
 * 
 * Injects historical context from past integrations into AI assessments
 * Improves accuracy by learning from past mistakes and successes
 */

import { 
  getIntegrationRecord, 
  getSimilarIntegrations, 
  getLessonsLearned, 
  getCommonBlockers,
  getAverageIntegrationTime,
  IntegrationRecord 
} from './integration-database';
import { RuleBasedAssessment } from './rule-based-assessment';
import {
  getReferenceReposForContext,
  formatReferenceReposForPrompt,
} from '@/app/config/reference-repos';

/**
 * Build enhanced assessment prompt with historical context
 */
export function buildEnhancedAssessmentPrompt(
  chainName: string,
  assessment: RuleBasedAssessment,
  chainData?: {
    tvl?: number;
    rank?: number;
    protocols?: number;
  }
): string {
  // Check if already supported
  const existingRecord = getIntegrationRecord(chainName);
  if (existingRecord?.status === 'SUPPORTED') {
    return buildAlreadySupportedPrompt(chainName, existingRecord);
  }
  
  // Find similar past integrations
  const similarIntegrations = getSimilarIntegrations(
    chainName,
    assessment.chainType as any,
    undefined
  );
  
  // Get lessons learned
  const lessonsLearned = getLessonsLearned(chainName);
  
  // Get common blockers
  const commonBlockers = getCommonBlockers(chainName);
  
  // Get average integration time
  const avgTime = getAverageIntegrationTime(assessment.complexity);
  
  // Build historical context section
  let historicalContext = '';
  
  if (similarIntegrations.length > 0) {
    historicalContext += `\n\n## HISTORICAL CONTEXT FROM PAST INTEGRATIONS:\n\n`;
    
    similarIntegrations.forEach(integration => {
      const timeDiff = integration.integrationDuration && integration.estimatedWeeks
        ? integration.integrationDuration - integration.estimatedWeeks
        : 0;
      
      historicalContext += `### ${integration.chainName} (${integration.family} ${integration.architecture}):\n`;
      historicalContext += `- **Estimated**: ${integration.initialComplexityEstimate} complexity (${integration.estimatedWeeks} weeks)\n`;
      historicalContext += `- **Actual**: ${integration.actualComplexity || integration.initialComplexityEstimate} complexity (${integration.integrationDuration} weeks)\n`;
      
      if (timeDiff > 0) {
        historicalContext += `- ⚠️ **TOOK ${timeDiff} WEEKS LONGER THAN EXPECTED**\n`;
      } else if (timeDiff < 0) {
        historicalContext += `- ✅ **COMPLETED ${Math.abs(timeDiff)} WEEKS EARLIER**\n`;
      } else {
        historicalContext += `- ✅ **ON TIME**\n`;
      }
      
      if (integration.lessonsLearned && integration.lessonsLearned.length > 0) {
        historicalContext += `- **Key Lessons**: ${integration.lessonsLearned.join('; ')}\n`;
      }
      
      if (integration.blockers && integration.blockers.length > 0) {
        historicalContext += `- **Blockers**: ${integration.blockers.join('; ')}\n`;
      }
      
      if (integration.keyChallenges && integration.keyChallenges.length > 0) {
        historicalContext += `- **Challenges**: ${integration.keyChallenges.join('; ')}\n`;
      }
      
      historicalContext += `\n`;
    });
  }
  
  // Add lessons learned summary
  if (lessonsLearned.length > 0) {
    historicalContext += `\n## LESSONS LEARNED FROM SIMILAR INTEGRATIONS:\n`;
    lessonsLearned.forEach(lesson => {
      historicalContext += `- ${lesson}\n`;
    });
    historicalContext += `\n`;
  }
  
  // Add common blockers
  if (commonBlockers.length > 0) {
    historicalContext += `\n## COMMON BLOCKERS TO WATCH FOR:\n`;
    commonBlockers.forEach(blocker => {
      historicalContext += `- ${blocker}\n`;
    });
    historicalContext += `\n`;
  }
  
  // Add average time context
  if (avgTime) {
    historicalContext += `\n## AVERAGE INTEGRATION TIME:\n`;
    historicalContext += `- Similar ${assessment.complexity} complexity integrations average: **${avgTime} weeks**\n`;
    historicalContext += `- Your estimate: **${assessment.estimatedWeeks} weeks**\n`;
    
    if (assessment.estimatedWeeks < avgTime) {
      historicalContext += `- ⚠️ **WARNING**: Your estimate is ${(avgTime - assessment.estimatedWeeks).toFixed(1)} weeks below average. Consider padding.\n`;
    } else if (assessment.estimatedWeeks > avgTime * 1.2) {
      historicalContext += `- ℹ️ **NOTE**: Your estimate is ${(assessment.estimatedWeeks - avgTime).toFixed(1)} weeks above average. May be conservative.\n`;
    }
    historicalContext += `\n`;
  }
  
  // Build complexity rules section
  const complexityRules = `
## COMPLEXITY CLASSIFICATION RULES:

**LOW Complexity (2-5 weeks)**:
- EVM L1 chains (Polygon, Avalanche, BSC, Fantom, Moonbeam, Celo, Gnosis, Aurora, Sonic, Flare, Berachain, Monad, etc.)
- EVM L2/Rollups (Base, Optimism, Arbitrum, zkSync, Linea, Scroll, Blast, Mode, Zora, Mantle, Manta, Metis, etc.)
- Bitcoin forks (Litecoin, Dogecoin, Bitcoin Cash, Zcash, etc.)
- Standard implementations with mature tooling
- Well-documented, established SDKs
- Minimal custom development required

**MEDIUM Complexity (6-10 weeks)**:
- Cosmos SDK chains (Osmosis, Juno, Stargaze, Akash, Celestia, dYdX, Injective, Sei, Noble, etc.)
- Solana ecosystem
- Move-based chains (Aptos, Sui, Movement)
- Substrate-based chains (Polkadot, Kusama, Moonriver, Astar, etc.)
- Alt-L1s with unique features (Near, Algorand, Hedera, IOTA, Cardano, Tezos, Flow, Hyperliquid, Fuel, etc.)
- StarkNet ecosystem (Cairo VM)
- Custom but standardized architectures
- Good documentation, growing ecosystem
- Moderate custom development required

**HIGH Complexity (10-16 weeks)**:
- Privacy-focused chains (Monero, Zcash, Iron Fish, Aleo, Penumbra)
- Experimental/cutting-edge tech (Mina, Fuel, Aztec, Noir)
- Enterprise/permissioned blockchains (Hyperledger, Corda, Quorum, Canton)
- Custom VMs and novel consensus mechanisms
- New programming paradigms
- Limited documentation
- Significant R&D required
- Novel security models

**CRITICAL ANTI-HALLUCINATION RULES**:
- ONLY reference actual historical data from the integration database provided above
- DO NOT invent, assume, or make up integration details
- If historical data is not available, clearly state "No historical data available" rather than inventing details
- Only reference chains that are explicitly mentioned in the historical context section
- Do not claim knowledge of integrations that are not documented in the provided data
- When comparing to past integrations, only use the specific examples provided in the historical context
- If you are uncertain about any detail, state that clearly rather than guessing`;

  // Build the enhanced prompt
  const prompt = `You are a senior blockchain integration specialist at Ledger with 10+ years of experience. Analyze the integration complexity for ${chainName} blockchain.

${complexityRules}

## CURRENT ASSESSMENT SUMMARY:
- **Complexity**: ${assessment.complexity} (${assessment.complexityScore}/100)
- **Estimated Timeline**: ${assessment.estimatedWeeks} weeks
- **Estimated Cost**: ${assessment.estimatedCost}
- **Market Opportunity**: ${assessment.marketOpportunity}
- **Priority**: ${assessment.recommendedPriority}
${assessment.firmwareRelevance != null ? `- **Firmware relevance**: ${assessment.firmwareRelevance}` : ''}
${assessment.requiresFirmwareSignOff ? '- **Requires engineering sign-off**: Yes (device app / secure element / new crypto)' : ''}

## TECHNICAL FACTORS:
${assessment.keyTechnicalFactors.map(f => `- ${f}`).join('\n')}

## BUSINESS OPPORTUNITY:
${assessment.businessOpportunity.map(o => `- ${o}`).join('\n')}

${historicalContext}
${formatReferenceReposForPrompt(getReferenceReposForContext(assessment.chainType))}

## LEDGER INTEGRATION REQUIREMENTS:
- Hardware wallet compatibility and security requirements
- Ledger Live integration complexity
- Transaction signing mechanisms and key management
- Multi-signature and account recovery support
- Token standard compliance (ERC-20, ERC-721, SPL, etc.)
- Network reliability and uptime requirements
- Developer documentation and community support
- Testing and auditing requirements
- **Firmware / device app**: If the integration touches device firmware, new cryptography, or secure element usage, state the firmware impact (none/low/medium/high) and that **engineering sign-off is required** before production.

## ANALYSIS REQUIREMENTS:

1. **Compare with historical data**: How does this compare to similar past integrations? (ONLY use data provided above)
2. **Identify risks**: Based on past blockers, what could go wrong? (ONLY reference blockers mentioned in historical context)
3. **Apply lessons learned**: What patterns from similar integrations apply here? (ONLY use lessons from provided historical data)
4. **Validate estimate**: Is the ${assessment.estimatedWeeks}-week estimate realistic given historical data? (ONLY compare to actual historical timelines provided)

## CRITICAL ANALYSIS FOCUS:
- Technical architecture and consensus mechanism
- Security model and attack vectors
- Development ecosystem maturity
- Integration complexity with Ledger hardware
- Timeline and resource requirements (validate against historical data - ONLY use provided data)
- Risk factors and mitigation strategies (learn from past blockers - ONLY reference provided blockers)

Provide a detailed assessment in this exact JSON format:
{
  "complexity": "LOW|MEDIUM|HIGH",
  "estimatedTimeframe": "X weeks/months",
  "technicalReasoning": "In 2-4 sentences, explain why you chose this complexity level (LOW/MEDIUM/HIGH), citing specific technical factors (VM type, signing model, docs, tooling) and, if possible, comparison to similar past integrations from the data above. ONLY reference data provided above.",
  "actionChecklist": ["Specific, actionable tasks - consider past blockers from historical data"],
  "redFlags": ["Critical issues - reference similar past blockers from provided historical context"],
  "recommendations": ["Strategic recommendations - apply lessons learned from provided historical data"],
  "confidence": 85,
  "historicalComparison": "How this compares to similar past integrations (ONLY reference integrations mentioned in historical context above)",
  "riskFactors": ["Risks based on past blockers and challenges from provided historical data"],
  "firmwareImpact": "none|low|medium|high - likelihood and scope of firmware/secure-element changes",
  "requiresEngineeringSignOff": true|false
}

**REMEMBER**: Only reference actual historical data provided above. Do not invent or assume any integration details. If historical data is not available, state that clearly.`;

  return prompt;
}

/**
 * Build prompt for already-supported chains
 */
function buildAlreadySupportedPrompt(
  chainName: string,
  record: IntegrationRecord
): string {
  return `You are analyzing ${chainName} for Ledger integration.

## IMPORTANT: This chain is already SUPPORTED in Ledger Live!

**Integration Details:**
- Status: ${record.status}
- Launch Date: ${record.launchDate}
- Ledger Live Version: ${record.ledgerLiveVersion || 'N/A'}
- Hardware Support: ${record.hardwareSupport?.join(', ') || 'N/A'}
- Repository: ${record.repositoryUrl || 'N/A'}

**Historical Data:**
- Initial Estimate: ${record.initialComplexityEstimate} complexity (${record.estimatedWeeks} weeks)
- Actual Result: ${record.actualComplexity || record.initialComplexityEstimate} complexity (${record.integrationDuration} weeks)
- Engineers: ${record.engineersAssigned || 'N/A'}
- Cost: $${record.actualCost?.toLocaleString() || record.estimatedCost?.toLocaleString() || 'N/A'}

${record.lessonsLearned && record.lessonsLearned.length > 0 ? `**Lessons Learned:**\n${record.lessonsLearned.map(l => `- ${l}`).join('\n')}\n` : ''}

${record.blockers && record.blockers.length > 0 ? `**Blockers Encountered:**\n${record.blockers.map(b => `- ${b}`).join('\n')}\n` : ''}

**This assessment is for reference only - the chain is already integrated.**`;
}

/**
 * Get historical context summary for similar integrations
 */
export function getHistoricalContextSummary(chainName: string): string {
  const record = getIntegrationRecord(chainName);
  if (record?.status === 'SUPPORTED') {
    return `Already supported since ${record.launchDate}`;
  }
  
  const similar = getSimilarIntegrations(chainName);
  if (similar.length === 0) {
    return 'No similar past integrations found';
  }
  
  const avgTime = similar
    .filter(s => s.integrationDuration)
    .reduce((sum, s) => sum + (s.integrationDuration || 0), 0) / similar.length;
  
  return `${similar.length} similar integrations found. Average time: ${avgTime.toFixed(1)} weeks.`;
}

/**
 * Generate foundation questions based on assessment
 */
export function generateFoundationQuestions(
  chainName: string,
  assessment: RuleBasedAssessment,
  missingInfo?: string[]
): string[] {
  const questions: string[] = [];

  // General questions
  questions.push(`What is the current status of ${chainName} mainnet?`);
  questions.push(`What is the recommended RPC endpoint for production use?`);
  questions.push(`Are there any known stability issues with the network?`);

  // Complexity-specific questions
  if (assessment.complexity === 'LOW') {
    questions.push(`Is ${chainName} fully EVM-compatible? Any deviations from standard EVM?`);
    questions.push(`What is the chain ID for mainnet?`);
    questions.push(`Are there any custom transaction types or opcodes?`);
  } else if (assessment.complexity === 'MEDIUM') {
    questions.push(`What is the consensus mechanism used by ${chainName}?`);
    questions.push(`Are there SDKs or libraries available for integration?`);
    questions.push(`What are the token standards supported (e.g., SPL, IBC, custom)?`);
    questions.push(`How does transaction signing work? Any special requirements?`);
  } else {
    questions.push(`What is the technical architecture of ${chainName}?`);
    questions.push(`What programming language/runtime does ${chainName} use?`);
    questions.push(`Are there any security audits completed?`);
    questions.push(`What is the development roadmap and timeline?`);
    questions.push(`Are there any known technical challenges or limitations?`);
  }

  // Questions based on missing information
  if (missingInfo) {
    missingInfo.forEach(info => {
      questions.push(`Can you provide information about: ${info}?`);
    });
  }

  // Questions based on historical blockers
  const blockers = getCommonBlockers(chainName);
  if (blockers.length > 0) {
    blockers.slice(0, 2).forEach(blocker => {
      questions.push(`Have you encountered issues with: ${blocker}?`);
    });
  }

  // Technical questions
  questions.push(`What documentation is available for developers?`);
  questions.push(`Are there testnet environments available for testing?`);
  questions.push(`What is the expected transaction throughput and latency?`);

  return questions;
}

