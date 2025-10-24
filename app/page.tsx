'use client';

import { useState } from 'react';
import { WalletResult } from '@/lib/types';

export default function Home() {
  const [wallets, setWallets] = useState('');
  const [results, setResults] = useState<WalletResult[]>([]);
  const [loading, setLoading] = useState(false);

  const handleCheck = async () => {
    const rawAddresses = wallets
      .split('\n')
      .map(addr => addr.trim())
      .filter(addr => addr.length > 0);

    if (rawAddresses.length === 0) {
      alert('Please enter at least one wallet address');
      return;
    }

    const validAddresses = rawAddresses.filter(addr => {
      const isEVM = /^0x[a-fA-F0-9]{40}$/.test(addr);
      const isAllora = addr.startsWith('allo') && addr.length > 4;
      return isEVM || isAllora;
    });

    if (validAddresses.length === 0) {
      alert('No valid wallet addresses found. Please check your input.');
      return;
    }

    const uniqueAddresses = [...new Set(validAddresses.map(addr => addr.toLowerCase()))];

    setLoading(true);
    setResults([]);

    try {
      const response = await fetch('/api/check-points', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ addresses: uniqueAddresses }),
      });

      const data = await response.json();
      
      if (response.ok) {
        setResults(data.results);
      } else {
        alert(`Error: ${data.error}`);
      }
    } catch (error) {
      alert(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const getTotalPoints = (result: WalletResult) => {
    if (!result.success || !result.data) return 0;
    return (
      (result.data.allora_leaderboard_stats?.total_points || 0) +
      (result.data.evm_leaderboard_stats?.total_points || 0)
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <div className="flex-1 p-3 sm:p-16 pb-16">
        <div className="max-w-4xl mx-auto">
        <div className="text-center mb-4">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-1">
            Allora Points Checker
          </h1>
          <p className="text-gray-600 text-xs sm:text-sm">
            Check points for multiple wallets
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-3 sm:p-4 mb-4">
          <label className="block text-gray-700 font-semibold mb-2 text-xs sm:text-sm">
            Wallet Addresses <span className="text-gray-400 font-normal">(one per line)</span>
          </label>
          <textarea
            value={wallets}
            onChange={(e) => setWallets(e.target.value)}
            placeholder="0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb&#10;allo1234567890abcdef..."
            className="w-full h-24 sm:h-28 px-2.5 py-2 bg-gray-50 text-gray-900 rounded-md border border-gray-300 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500/20 resize-none font-mono text-xs transition-all"
          />
          <div className="flex items-center justify-between mt-3">
            <p className="text-xs text-gray-500">
              {wallets.split('\n').filter(w => w.trim()).length} wallet(s)
            </p>
            <button
              onClick={handleCheck}
              disabled={loading}
              className="bg-blue-600 cursor-pointer hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium py-1.5 px-5 rounded-md transition-all disabled:cursor-not-allowed shadow-sm hover:shadow text-xs sm:text-sm"
            >
              {loading ? (
                <span className="flex items-center gap-1.5">
                  <svg className="animate-spin h-3 w-3" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Checking...
                </span>
              ) : (
                'Check Points'
              )}
            </button>
          </div>
        </div>

        {results.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-base sm:text-lg font-bold text-gray-900">
                Results ({results.length})
              </h2>
              <div className="text-xs text-gray-600">
                {results.filter(r => r.success).length} successful
              </div>
            </div>
            
            <div className="space-y-3">
              {results.map((result, index) => (
                <div
                  key={index}
                  className={`bg-white rounded-lg shadow-sm border transition-all hover:shadow ${
                    result.success
                      ? 'border-green-200'
                      : 'border-red-200'
                  }`}
                >
                  <div className="p-3 sm:p-4">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 sm:gap-3 mb-3">
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] text-gray-500 mb-0.5 uppercase tracking-wide font-medium">
                          Wallet
                        </p>
                        <p className="text-gray-900 font-mono text-xs break-all">
                          {result.address}
                        </p>
                      </div>
                      {result.success && result.data && (
                        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-md px-3 py-2 text-center min-w-[100px] shadow-sm">
                          <p className="text-blue-100 text-[10px] font-medium">Total Points</p>
                          <p className="text-white text-xl sm:text-2xl font-bold">
                            {getTotalPoints(result).toFixed(2)}
                          </p>
                        </div>
                      )}
                    </div>

                    {result.success && result.data ? (
                      <div className="space-y-2.5">
                        {result.data.evm_leaderboard_stats && (
                          <div className="bg-gray-50 rounded-md p-2.5 border border-gray-200">
                            <p className="text-gray-700 font-semibold mb-2 text-xs flex items-center gap-1.5">
                              <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z"/>
                              </svg>
                              EVM Stats
                            </p>
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <p className="text-gray-500 text-[10px] mb-0.5">Points</p>
                                <p className="text-gray-900 font-bold text-sm">
                                  {result.data.evm_leaderboard_stats.total_points.toFixed(2)}
                                </p>
                              </div>
                              <div>
                                <p className="text-gray-500 text-[10px] mb-0.5">Rank</p>
                                <p className="text-gray-900 font-bold text-sm">
                                  #{result.data.evm_leaderboard_stats.rank.toLocaleString()}
                                </p>
                              </div>
                            </div>
                          </div>
                        )}

                        {result.data.campaign_points && result.data.campaign_points.length > 0 && (
                          <div>
                            <p className="text-gray-700 font-semibold mb-2 text-xs flex items-center gap-1.5">
                              <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd"/>
                              </svg>
                              Campaigns
                            </p>
                            <div className="space-y-1.5">
                              {result.data.campaign_points.map((campaign, idx) => (
                                <div
                                  key={idx}
                                  className="flex justify-between items-center bg-gray-50 hover:bg-gray-100 rounded-md p-2 border border-gray-200 transition-colors"
                                >
                                  <span className="text-gray-700 text-xs font-medium capitalize">
                                    {campaign.campaign_slug.replace(/-/g, ' ')}
                                  </span>
                                  <span className="text-blue-600 font-bold text-xs">
                                    {campaign.points.toFixed(2)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="bg-red-50 border border-red-200 rounded-md p-2.5">
                        <div className="flex items-start gap-1.5">
                          <svg className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd"/>
                          </svg>
                          <div>
                            <p className="text-red-800 font-semibold text-xs">Error</p>
                            <p className="text-red-700 text-xs mt-0.5">
                              {result.error}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>

      <footer className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 py-3 px-4 shadow-lg">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-xs text-gray-600">
            Built by{' '}
            <a
              href="https://x.com/0xsyncroot"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:text-blue-700 font-semibold hover:underline transition-colors"
            >
              @0xSyncroot
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
