/**
 * TECH ASSESSMENT FORM
 * 
 * Synced from Confluence: Tech assessment form
 * Source: https://ledgerhq.atlassian.net/wiki/spaces/BI/pages/6188728367
 * 
 * This defines the questions and structure for technical assessments
 * of new blockchain integrations.
 */

export interface TechAssessmentField {
  id: string;
  label: string;
  description: string;
  type: 'text' | 'select' | 'boolean' | 'multiline' | 'url';
  required: boolean;
  options?: string[];
  placeholder?: string;
}

export interface TechAssessmentSection {
  id: string;
  title: string;
  fields: TechAssessmentField[];
}

/**
 * TECH ASSESSMENT FORM SCHEMA
 * 
 * Based on Confluence "Tech assessment form" page
 */
export const TECH_ASSESSMENT_FORM: TechAssessmentSection[] = [
  {
    id: 'basic',
    title: 'Basic Chain Information',
    fields: [
      {
        id: 'chain_type',
        label: 'Chain Type',
        description: 'Is it account-based? UTXO-based?',
        type: 'select',
        required: true,
        options: ['Account-based', 'UTXO-based', 'Hybrid', 'Other'],
      },
      {
        id: 'elliptic_curve',
        label: 'Elliptic Curve',
        description: 'How are the transactions signed? Which curves are used? Are there specific algorithms used?',
        type: 'multiline',
        required: true,
        placeholder: 'e.g., secp256k1, ed25519, sr25519...',
      },
      {
        id: 'blockchain_framework',
        label: 'Blockchain Framework',
        description: 'Is it using a blockchain framework?',
        type: 'select',
        required: true,
        options: ['EVM', 'Substrate', 'Cosmos-SDK', 'Move', 'Custom', 'Other'],
      },
    ],
  },
  {
    id: 'development',
    title: 'Development Resources',
    fields: [
      {
        id: 'existing_wallet',
        label: 'Existing Wallet',
        description: 'Is there any wallet that we can use to test the chain and compare our implementation? Ideal: open source and in TypeScript.',
        type: 'multiline',
        required: true,
        placeholder: 'Wallet name, URL, and whether it\'s open source...',
      },
      {
        id: 'typescript_sdk',
        label: 'TypeScript SDK',
        description: 'Is there a prod-ready TypeScript SDK available?',
        type: 'select',
        required: true,
        options: ['Yes - Production ready', 'Yes - Beta', 'No - Other language only', 'No SDK available'],
      },
      {
        id: 'typescript_sdk_url',
        label: 'TypeScript SDK URL',
        description: 'Link to the SDK repository or documentation',
        type: 'url',
        required: false,
        placeholder: 'https://github.com/...',
      },
    ],
  },
  {
    id: 'infrastructure',
    title: 'Infrastructure',
    fields: [
      {
        id: 'node_access',
        label: 'Node Access',
        description: 'Could you provide an API Key to an official public node? Or is there a node provider we could use?',
        type: 'multiline',
        required: true,
        placeholder: 'Node URL, provider name, API key availability...',
      },
      {
        id: 'transaction_history',
        label: 'Transaction History (Node/Indexer)',
        description: 'Is history available directly on the node (archive node)? Does it get pruned regularly? Is there an indexing client ready or can someone provide this service?',
        type: 'multiline',
        required: true,
        placeholder: 'Archive node availability, indexer service...',
      },
      {
        id: 'public_explorer',
        label: 'Public Explorer',
        description: 'Which URL can we use to redirect users for details?',
        type: 'url',
        required: true,
        placeholder: 'e.g., https://etherscan.io/tx/$hash',
      },
    ],
  },
  {
    id: 'transactions',
    title: 'Transactions',
    fields: [
      {
        id: 'account_deployment',
        label: 'Account Deployment',
        description: 'Can we deduce a user address by deriving their seed? (Examples where not: Hedera, Canton)',
        type: 'select',
        required: true,
        options: ['Yes - Standard derivation', 'No - Requires on-chain deployment', 'No - Other mechanism'],
      },
      {
        id: 'transaction_size',
        label: 'Transaction Size',
        description: 'What is the average payload size of a transaction?',
        type: 'text',
        required: true,
        placeholder: 'e.g., ~500 bytes',
      },
      {
        id: 'broadcast',
        label: 'Broadcast',
        description: 'Can we track a transaction status in another way than fetching the history?',
        type: 'multiline',
        required: true,
        placeholder: 'WebSocket subscriptions, polling endpoints...',
      },
      {
        id: 'gas_fees',
        label: 'Gas Fees',
        description: 'Can we get an accurate fee estimation before broadcasting? Is there a simulation/dryrun endpoint?',
        type: 'multiline',
        required: true,
        placeholder: 'Fee estimation API, simulation support...',
      },
    ],
  },
  {
    id: 'units_balance',
    title: 'Units & Balance',
    fields: [
      {
        id: 'units',
        label: 'Units',
        description: 'How many decimals does the main coin support? Is it the same for all assets?',
        type: 'text',
        required: true,
        placeholder: 'e.g., 18 decimals for ETH, varies for tokens',
      },
      {
        id: 'balance_states',
        label: 'Balance States',
        description: 'List all possible states of your assets if they can be in different ones.',
        type: 'multiline',
        required: true,
        placeholder: 'e.g., available, locked, staked, unbonding...',
      },
      {
        id: 'minimum_reserve',
        label: 'Minimum Reserve',
        description: 'Is there a minimum reserve for an account to be active? Do we need to broadcast a specific transaction to "kill" the account?',
        type: 'multiline',
        required: true,
        placeholder: 'e.g., XRP has 10 XRP reserve, Polkadot has existential deposit...',
      },
    ],
  },
  {
    id: 'staking',
    title: 'Staking',
    fields: [
      {
        id: 'staking_type',
        label: 'Staking Type',
        description: 'Is staking built into the protocol or using smart contracts/second level implementation?',
        type: 'select',
        required: true,
        options: ['Native protocol staking', 'Smart contract staking', 'Liquid staking only', 'No staking', 'Multiple mechanisms'],
      },
      {
        id: 'staking_states',
        label: 'Staking States',
        description: 'How many states does a stake have?',
        type: 'multiline',
        required: false,
        placeholder: 'e.g., active, inactive, unbonding, withdrawn...',
      },
    ],
  },
  {
    id: 'tokens',
    title: 'Tokens & Assets',
    fields: [
      {
        id: 'token_standard',
        label: 'Token Standard',
        description: 'Are tokens and main currency using the same token standard?',
        type: 'select',
        required: true,
        options: ['Yes - Same standard', 'No - Different standards', 'No tokens supported'],
      },
      {
        id: 'token_balance_retrieval',
        label: 'Token Balance Retrieval',
        description: 'How can we retrieve user balance for main currency/tokens? Do we need to parse past smart contract interactions?',
        type: 'multiline',
        required: true,
        placeholder: 'API endpoints, indexer requirements...',
      },
    ],
  },
  {
    id: 'testing',
    title: 'Testing & Reliability',
    fields: [
      {
        id: 'local_testing',
        label: 'Local Testing',
        description: 'Can we run a local node tool in order to test our integration?',
        type: 'select',
        required: true,
        options: ['Yes - Local devnet available', 'Yes - Docker image', 'Testnet only', 'No local testing'],
      },
      {
        id: 'reorg_possible',
        label: 'Reorg Possible',
        description: 'Is a blockchain reorg possible?',
        type: 'select',
        required: true,
        options: ['Yes - Possible', 'Yes - But very rare', 'No - Finality guarantee'],
      },
    ],
  },
  {
    id: 'device_app',
    title: 'Device App (if already supported)',
    fields: [
      {
        id: 'derivation_paths',
        label: 'Supported Derivation Paths',
        description: 'Derivation path supported by the app? Is it BIP44? BIP-32?',
        type: 'multiline',
        required: false,
        placeholder: 'e.g., BIP44, m/44\'/501\'/0\'/0\'',
      },
      {
        id: 'clear_signing',
        label: 'Clear Signing Support',
        description: 'Can it clear sign all kinds of transactions?',
        type: 'select',
        required: false,
        options: ['Yes - Full clear signing', 'Partial - Some transaction types', 'No - Blind signing only'],
      },
    ],
  },
  {
    id: 'firmware_signoff',
    title: 'Firmware & Engineering Sign-off',
    fields: [
      {
        id: 'firmware_impact',
        label: 'Firmware Impact',
        description: 'Does this integration require device firmware changes, new cryptography, or secure element usage?',
        type: 'select',
        required: true,
        options: ['None - CAL/app only', 'Low - Minor firmware touchpoints', 'Medium - New curves or signing path', 'High - New crypto or secure element'],
      },
      {
        id: 'engineering_sign_off_required',
        label: 'Engineering Sign-off Required',
        description: 'Device app and security-sensitive integrations require engineering sign-off before production.',
        type: 'boolean',
        required: true,
      },
    ],
  },
];

/**
 * Tech Assessment Response
 */
export interface TechAssessmentResponse {
  chainName: string;
  submittedBy?: string;
  submittedAt: string;
  responses: Record<string, string | boolean>;
  overallScore?: number;
  complexityEstimate?: 'LOW' | 'MEDIUM' | 'HIGH';
  notes?: string;
}

/**
 * Get all required fields
 */
export function getRequiredFields(): TechAssessmentField[] {
  const required: TechAssessmentField[] = [];
  TECH_ASSESSMENT_FORM.forEach(section => {
    section.fields.forEach(field => {
      if (field.required) required.push(field);
    });
  });
  return required;
}

/**
 * Validate a tech assessment response
 */
export function validateAssessment(
  response: TechAssessmentResponse
): { valid: boolean; missingFields: string[] } {
  const missingFields: string[] = [];
  const requiredFields = getRequiredFields();
  
  requiredFields.forEach(field => {
    if (!response.responses[field.id]) {
      missingFields.push(field.label);
    }
  });
  
  return {
    valid: missingFields.length === 0,
    missingFields,
  };
}

/**
 * Calculate complexity score from assessment
 */
export function calculateComplexityFromAssessment(
  response: TechAssessmentResponse
): { score: number; complexity: 'LOW' | 'MEDIUM' | 'HIGH'; factors: string[] } {
  let score = 0;
  const factors: string[] = [];
  
  // Framework-based scoring
  const framework = response.responses['blockchain_framework'];
  if (framework === 'EVM') {
    score += 10;
    factors.push('EVM-compatible (+10)');
  } else if (framework === 'Cosmos-SDK' || framework === 'Substrate') {
    score += 25;
    factors.push(`${framework} framework (+25)`);
  } else if (framework === 'Custom') {
    score += 50;
    factors.push('Custom VM (+50)');
  }
  
  // SDK availability
  const sdk = response.responses['typescript_sdk'];
  if (sdk === 'Yes - Production ready') {
    factors.push('Production SDK available (-5)');
    score -= 5;
  } else if (sdk === 'No SDK available') {
    score += 20;
    factors.push('No SDK available (+20)');
  }
  
  // Account deployment complexity
  const accountDeployment = response.responses['account_deployment'];
  if (accountDeployment !== 'Yes - Standard derivation') {
    score += 15;
    factors.push('Non-standard account derivation (+15)');
  }
  
  // Staking complexity
  const stakingType = response.responses['staking_type'];
  if (stakingType === 'Multiple mechanisms') {
    score += 15;
    factors.push('Multiple staking mechanisms (+15)');
  } else if (stakingType === 'Smart contract staking') {
    score += 10;
    factors.push('Smart contract staking (+10)');
  }
  
  // Reorg handling
  const reorg = response.responses['reorg_possible'];
  if (reorg === 'Yes - Possible') {
    score += 10;
    factors.push('Reorg handling required (+10)');
  }
  
  // Local testing availability
  const localTesting = response.responses['local_testing'];
  if (localTesting === 'No local testing') {
    score += 10;
    factors.push('No local testing available (+10)');
  }
  
  // Determine complexity level
  let complexity: 'LOW' | 'MEDIUM' | 'HIGH';
  if (score < 30) {
    complexity = 'LOW';
  } else if (score < 60) {
    complexity = 'MEDIUM';
  } else {
    complexity = 'HIGH';
  }
  
  return { score, complexity, factors };
}

/**
 * Generate prompt context from assessment
 */
export function generateAssessmentContext(response: TechAssessmentResponse): string {
  const lines: string[] = [
    `# Technical Assessment for ${response.chainName}`,
    '',
  ];
  
  TECH_ASSESSMENT_FORM.forEach(section => {
    lines.push(`## ${section.title}`);
    section.fields.forEach(field => {
      const value = response.responses[field.id];
      if (value) {
        lines.push(`- **${field.label}**: ${value}`);
      }
    });
    lines.push('');
  });
  
  return lines.join('\n');
}

