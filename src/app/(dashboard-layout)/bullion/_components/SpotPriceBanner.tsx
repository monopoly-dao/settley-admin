'use client';

import { RefreshCw, TrendingUp } from 'lucide-react';

import type { SpotPriceResponse } from '@/api/bullion';

type Props = {
  spot?: SpotPriceResponse | null;
  isFetching?: boolean;
  onRefresh?: () => void;
};

export function SpotPriceBanner({ spot, isFetching, onRefresh }: Props) {
  return (
    <div className='flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-white px-5 py-4 shadow-sm'>
      <div className='flex items-center gap-3'>
        <div className='flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 text-gray-700'>
          <TrendingUp className='h-5 w-5' />
        </div>
        <div>
          <p className='text-[11px] font-semibold uppercase tracking-wider text-gray-500'>
            Live Silver Spot ({spot?.symbol ?? 'XAG'} / USD)
          </p>
          {spot?.pricePerOzUsd != null ? (
            <p className='mt-0.5 text-lg font-bold tabular-nums text-gray-900'>
              ${spot.pricePerOzUsd.toFixed(2)}{' '}
              <span className='text-xs font-normal text-gray-500'>
                / troy oz
                {spot.pricePerGramUsd != null
                  ? ` ($${spot.pricePerGramUsd.toFixed(2)} / g)`
                  : ''}
              </span>
            </p>
          ) : (
            <p className='mt-0.5 text-sm text-gray-500'>
              Live spot quote unavailable
            </p>
          )}
        </div>
      </div>

      <div className='flex items-center gap-3 text-xs text-gray-500'>
        {spot?.stale && (
          <span className='rounded-full bg-amber-100 px-2 py-0.5 text-amber-800'>
            Cached
          </span>
        )}
        {onRefresh && (
          <button
            type='button'
            onClick={onRefresh}
            disabled={isFetching}
            className='inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50'
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isFetching ? 'animate-spin' : ''}`}
            />
            Refresh
          </button>
        )}
      </div>
    </div>
  );
}
