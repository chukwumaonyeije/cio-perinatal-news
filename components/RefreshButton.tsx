'use client';

import { useState } from 'react';

export default function RefreshButton() {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [message, setMessage] = useState('');

  const handleRefresh = async () => {
    setIsRefreshing(true);
    setMessage('');

    try {
      const response = await fetch('/api/ingest', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${process.env.NEXT_PUBLIC_CRON_SECRET || 'fc960d875a55eaae36f038fd74ef39b4bc34f0fe1fdf9b15845c17b075bf4e4a'}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        if (data.inserted > 0) {
          setMessage(`✅ Success! Added ${data.inserted} new items`);
          // Refresh the page after 1 second to show new items
          setTimeout(() => {
            window.location.reload();
          }, 1000);
        } else {
          setMessage(`ℹ️ No new items (${data.analyzed} analyzed, all duplicates or low scores)`);
        }
      } else {
        setMessage(`❌ Error: ${data.error || 'Failed to refresh'}`);
      }
    } catch (error) {
      setMessage(`❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={handleRefresh}
        disabled={isRefreshing}
        className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
      >
        {isRefreshing ? (
          <>
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            Refreshing...
          </>
        ) : (
          <>
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh News
          </>
        )}
      </button>
      {message && (
        <p className="text-sm font-medium text-gray-700">{message}</p>
      )}
    </div>
  );
}
