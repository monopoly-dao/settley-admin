'use client';

import { Building2, Coins, Rocket, Sparkles } from 'lucide-react';
import { useState } from 'react';

import { cn } from '@/lib/utils';

import Button from '@/components/buttons/Button';
import { ErrorPlaceholder } from '@/components/ui';

import {
  useGetAdminListingsQuery,
  useGetSpotPriceQuery,
} from '@/api/bullion';
import { useGetOrganizationsQuery } from '@/api/organizations';

import { BullionHoldingsPanel } from './_components/BullionHoldingsPanel';
import { IssueAssetStudio } from './_components/IssueAssetStudio';
import { SpotPriceBanner } from './_components/SpotPriceBanner';

type BullionView = 'Holdings' | 'Issue Asset';

export default function BullionPage() {
  const [view, setView] = useState<BullionView>('Holdings');

  const {
    data: listingsRes,
    isLoading: listingsLoading,
    isError: listingsError,
    isFetching: listingsFetching,
    refetch: refetchListings,
  } = useGetAdminListingsQuery();

  const { data: orgsRes } = useGetOrganizationsQuery();
  const {
    data: spotRes,
    isFetching: spotFetching,
    refetch: refetchSpot,
  } = useGetSpotPriceQuery('silver');

  const listings = listingsRes?.data ?? [];
  const orgs = orgsRes?.data ?? [];
  const spot = spotRes?.data ?? null;

  const tokenizedCount = listings.filter((l) =>
    Boolean(l.contractAddress),
  ).length;
  const draftCount = listings.filter(
    (l) => !l.contractAddress && l.status !== 'REJECTED',
  ).length;
  const readyOrgsCount = orgs.filter(
    (o) => o.status === 'VERIFIED' && Boolean(o.walletAddress),
  ).length;

  return (
    <section className='h-full overflow-y-auto px-[5%] pb-12 lg:px-10 xl:px-20'>
      <div className='mx-auto max-w-7xl space-y-6'>
        {/* Header */}
        <div className='mt-4 flex flex-wrap items-center justify-between gap-4 lg:mt-0'>
          <div>
            <h1 className='font-serif text-3xl font-bold tracking-tight text-gray-900'>
              Bullion Asset Issuance
            </h1>
            <p className='text-sm text-gray-500'>
              Issue ERC-20 silver &amp; gold bullion tokens via AssetFactory,
              publish on-chain spot NAV, and open lending vaults
            </p>
          </div>
          <Button variant='primary' onClick={() => setView('Issue Asset')}>
            <Rocket className='h-4 w-4' />
            Issue Tokenized Asset
          </Button>
        </div>

        {/* KPI Cards */}
        <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
          <div className='flex items-center justify-between rounded-xl border bg-white p-4 shadow-sm'>
            <div>
              <p className='text-xs text-gray-500'>Tokenized On-Chain</p>
              <p className='mt-1 text-2xl font-bold tabular-nums text-gray-900'>
                {tokenizedCount}
              </p>
            </div>
            <Sparkles className='h-5 w-5 text-gray-400' />
          </div>

          <div className='flex items-center justify-between rounded-xl border bg-white p-4 shadow-sm'>
            <div>
              <p className='text-xs text-gray-500'>Pending Drafts</p>
              <p className='mt-1 text-2xl font-bold tabular-nums text-gray-900'>
                {draftCount}
              </p>
            </div>
            <Coins className='h-5 w-5 text-gray-400' />
          </div>

          <div className='flex items-center justify-between rounded-xl border bg-white p-4 shadow-sm'>
            <div>
              <p className='text-xs text-gray-500'>Ready Issuers</p>
              <p className='mt-1 text-2xl font-bold tabular-nums text-gray-900'>
                {readyOrgsCount}
                <span className='text-sm font-normal text-gray-400'>
                  {' '}
                  / {orgs.length}
                </span>
              </p>
            </div>
            <Building2 className='h-5 w-5 text-gray-400' />
          </div>

          <div className='flex items-center justify-between rounded-xl border bg-white p-4 shadow-sm'>
            <div>
              <p className='text-xs text-gray-500'>Total Bullion Holdings</p>
              <p className='mt-1 text-2xl font-bold tabular-nums text-gray-900'>
                {listings.length}
              </p>
            </div>
            <Rocket className='h-5 w-5 text-gray-400' />
          </div>
        </div>

        {/* Live Spot Banner */}
        <SpotPriceBanner
          spot={spot}
          isFetching={spotFetching}
          onRefresh={() => void refetchSpot()}
        />

        {/* View Switcher */}
        <div className='inline-flex h-10 w-fit items-center justify-center rounded-lg bg-[#F2F2F2] p-[3px]'>
          {(['Holdings', 'Issue Asset'] as const).map((tab) => (
            <button
              key={tab}
              type='button'
              onClick={() => setView(tab)}
              className={cn(
                'rounded-[6px] border border-transparent bg-transparent px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-white/60',
                view === tab &&
                  'border-white bg-white text-gray-900 shadow-sm',
              )}
            >
              {tab === 'Holdings' ? `Holdings (${listings.length})` : tab}
            </button>
          ))}
        </div>

        {listingsError ? (
          <ErrorPlaceholder
            errorMessage='Error loading bullion listings'
            retryHandler={refetchListings}
            isLoading={listingsFetching}
          />
        ) : view === 'Holdings' ? (
          <BullionHoldingsPanel
            listings={listings}
            isLoading={listingsLoading}
            onStartIssuance={() => setView('Issue Asset')}
          />
        ) : (
          <IssueAssetStudio
            orgs={orgs}
            spot={spot}
            onIssued={() => void refetchListings()}
          />
        )}
      </div>
    </section>
  );
}
