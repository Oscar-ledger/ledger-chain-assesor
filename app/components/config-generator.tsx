'use client';

import { useState } from 'react';
import { 
  EVM_CONFIGS, 
  COSMOS_CONFIGS, 
  generateEVMConfig, 
  generateCosmosConfig, 
  generatePRDescription,
  getConfigByTicker,
  EVMChainConfig,
  CosmosChainConfig
} from '@/app/lib/cal-config-generator';
import { lookupChain } from '@/app/lib/chainlist-lookup';

type ChainType = 'evm' | 'cosmos' | 'custom';

interface CustomEVMConfig {
  ticker: string;
  name: string;
  chainId: string;
  rpcUrl: string;
  explorerUrl: string;
  symbol: string;
  decimals: string;
}

export default function ConfigGenerator() {
  const [chainType, setChainType] = useState<ChainType>('evm');
  const [selectedTicker, setSelectedTicker] = useState('');
  const [generatedConfig, setGeneratedConfig] = useState('');
  const [prDescription, setPrDescription] = useState('');
  const [copied, setCopied] = useState<'config' | 'pr' | null>(null);
  
  const [customConfig, setCustomConfig] = useState<CustomEVMConfig>({
    ticker: '',
    name: '',
    chainId: '',
    rpcUrl: '',
    explorerUrl: '',
    symbol: '',
    decimals: '18',
  });
  const [lookingUp, setLookingUp] = useState(false);
  const [lookupSource, setLookupSource] = useState<'chainlist' | 'manual' | 'fallback' | null>(null);

  const handleChainLookup = async (chainName: string) => {
    if (!chainName.trim()) return;
    setLookingUp(true);
    try {
      const info = await lookupChain(chainName);
      setLookupSource(info.source);
      setCustomConfig(prev => ({
        ...prev,
        name: prev.name || info.name || chainName,
        chainId: prev.chainId || (info.chainId?.toString() || ''),
        rpcUrl: prev.rpcUrl || (info.rpc?.[0] || ''),
        explorerUrl: prev.explorerUrl || (info.explorers?.[0] || ''),
        symbol: prev.symbol || (info.nativeCurrency?.symbol || ''),
        decimals: prev.decimals || (info.nativeCurrency?.decimals?.toString() || '18'),
      }));
    } catch (e) {
      console.log('Lookup failed, continuing with manual input');
    }
    setLookingUp(false);
  };

  const handleSelectChain = (ticker: string) => {
    setSelectedTicker(ticker);
    const config = getConfigByTicker(ticker);
    if (config) {
      if (config.type === 'EVM') {
        setGeneratedConfig(generateEVMConfig(config as EVMChainConfig));
        setPrDescription(generatePRDescription(config));
      } else {
        setGeneratedConfig(generateCosmosConfig(config as CosmosChainConfig));
        setPrDescription(generatePRDescription(config));
      }
    }
  };

  const handleGenerateCustom = () => {
    const ticker = customConfig.ticker?.toUpperCase() || 'CUSTOM';
    const name = customConfig.name || customConfig.ticker || 'Custom Chain';
    const chainId = parseInt(customConfig.chainId) || 0;
    
    const config: EVMChainConfig = {
      type: 'EVM',
      ticker,
      name,
      chainId,
      rpcUrl: customConfig.rpcUrl || '',
      explorerUrl: customConfig.explorerUrl || '',
      nativeCurrency: {
        name: customConfig.symbol || name,
        symbol: customConfig.symbol || ticker,
        decimals: parseInt(customConfig.decimals) || 18,
      },
    };

    setGeneratedConfig(generateEVMConfig(config));
    setPrDescription(generatePRDescription(config));
  };

  const copyToClipboard = (text: string, type: 'config' | 'pr') => {
    navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-semibold text-gray-900">CAL Config Generator</h1>
              <p className="text-sm text-gray-500">Generate Crypto Asset List configs for EVM & Cosmos chains</p>
            </div>
            <a href="/" className="text-sm text-gray-500 hover:text-gray-900">Back</a>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left: Input */}
          <div className="space-y-6">
            {/* Chain Type Selector */}
            <div className="bg-gray-50 rounded-lg border border-gray-200 p-4">
              <h2 className="font-medium text-gray-900 mb-3">1. Select Chain Type</h2>
              <div className="flex gap-2">
                {(['evm', 'cosmos', 'custom'] as const).map((type) => (
                  <button
                    key={type}
                    onClick={() => {
                      setChainType(type);
                      setSelectedTicker('');
                      setGeneratedConfig('');
                      setPrDescription('');
                    }}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      chainType === type
                        ? 'bg-gray-900 text-white'
                        : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    {type.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            {/* Chain Selection */}
            {chainType !== 'custom' && (
              <div className="bg-gray-50 rounded-lg border border-gray-200 p-4">
                <h2 className="font-medium text-gray-900 mb-3">2. Select Chain</h2>
                <div className="grid grid-cols-3 gap-2 max-h-60 overflow-y-auto">
                  {(chainType === 'evm' ? EVM_CONFIGS : COSMOS_CONFIGS).map((config) => (
                    <button
                      key={config.ticker}
                      onClick={() => handleSelectChain(config.ticker)}
                      className={`px-3 py-2 text-sm rounded-lg border text-left transition-colors ${
                        selectedTicker === config.ticker
                          ? 'bg-gray-900 text-white border-gray-900'
                          : 'bg-white border-gray-200 hover:bg-gray-100'
                      }`}
                    >
                      <div className="font-medium">{config.ticker}</div>
                      <div className="text-xs opacity-60">{config.name}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Custom Config */}
            {chainType === 'custom' && (
              <div className="bg-gray-50 rounded-lg border border-gray-200 p-4">
                <h2 className="font-medium text-gray-900 mb-3">2. Enter Chain Details</h2>
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Chain Name (e.g., Monad)"
                      value={customConfig.name}
                      onChange={(e) => setCustomConfig(prev => ({ ...prev, name: e.target.value }))}
                      onBlur={(e) => handleChainLookup(e.target.value)}
                      className="flex-1 px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-gray-300"
                    />
                    {lookingUp && <span className="px-2 py-2 text-xs text-gray-500">Looking up...</span>}
                  </div>
                  
                  {lookupSource && (
                    <div className={`text-xs px-2 py-1 rounded ${
                      lookupSource === 'chainlist' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                    }`}>
                      {lookupSource === 'chainlist' ? 'Auto-filled from ChainList' : 'Manual entry required'}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Ticker (e.g., MON)"
                      value={customConfig.ticker}
                      onChange={(e) => setCustomConfig(prev => ({ ...prev, ticker: e.target.value }))}
                      className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-gray-300"
                    />
                    <input
                      type="text"
                      placeholder="Chain ID"
                      value={customConfig.chainId}
                      onChange={(e) => setCustomConfig(prev => ({ ...prev, chainId: e.target.value }))}
                      className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-gray-300"
                    />
                  </div>

                  <input
                    type="text"
                    placeholder="RPC URL"
                    value={customConfig.rpcUrl}
                    onChange={(e) => setCustomConfig(prev => ({ ...prev, rpcUrl: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-gray-300"
                  />

                  <input
                    type="text"
                    placeholder="Explorer URL"
                    value={customConfig.explorerUrl}
                    onChange={(e) => setCustomConfig(prev => ({ ...prev, explorerUrl: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-gray-300"
                  />

                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Native Symbol"
                      value={customConfig.symbol}
                      onChange={(e) => setCustomConfig(prev => ({ ...prev, symbol: e.target.value }))}
                      className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-gray-300"
                    />
                    <input
                      type="text"
                      placeholder="Decimals (default: 18)"
                      value={customConfig.decimals}
                      onChange={(e) => setCustomConfig(prev => ({ ...prev, decimals: e.target.value }))}
                      className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-gray-300"
                    />
                  </div>

                  <button
                    onClick={handleGenerateCustom}
                    className="w-full py-2 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors"
                  >
                    Generate Config
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right: Output */}
          <div className="space-y-6">
            {/* Generated Config */}
            <div className="bg-gray-50 rounded-lg border border-gray-200 p-4">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-medium text-gray-900">CAL Config (JSON)</h2>
                {generatedConfig && (
                  <button
                    onClick={() => copyToClipboard(generatedConfig, 'config')}
                    className="text-xs text-gray-500 hover:text-gray-900"
                  >
                    {copied === 'config' ? 'Copied!' : 'Copy'}
                  </button>
                )}
              </div>
              <pre className="bg-white rounded-lg p-3 text-xs font-mono text-gray-700 overflow-x-auto border border-gray-200 min-h-32 max-h-64 overflow-y-auto">
                {generatedConfig || '// Select a chain or enter custom details to generate'}
              </pre>
            </div>

            {/* PR Description */}
            <div className="bg-gray-50 rounded-lg border border-gray-200 p-4">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-medium text-gray-900">PR Description</h2>
                {prDescription && (
                  <button
                    onClick={() => copyToClipboard(prDescription, 'pr')}
                    className="text-xs text-gray-500 hover:text-gray-900"
                  >
                    {copied === 'pr' ? 'Copied!' : 'Copy'}
                  </button>
                )}
              </div>
              <pre className="bg-white rounded-lg p-3 text-xs font-mono text-gray-700 overflow-x-auto border border-gray-200 min-h-24 max-h-48 overflow-y-auto whitespace-pre-wrap">
                {prDescription || '// Generated PR description will appear here'}
              </pre>
            </div>

            {/* Quick Actions */}
            {generatedConfig && (
              <div className="flex gap-3">
                <a
                  href="https://github.com/LedgerHQ/crypto-assets/tree/main/cal"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2 text-center text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Open CAL Repo
                </a>
                <button
                  onClick={() => {
                    copyToClipboard(generatedConfig, 'config');
                    copyToClipboard(prDescription, 'pr');
                  }}
                  className="flex-1 py-2 text-center text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-gray-800 transition-colors"
                >
                  Copy Both
                </button>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
