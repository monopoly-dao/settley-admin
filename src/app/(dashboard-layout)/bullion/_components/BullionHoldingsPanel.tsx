'use client';

import {
  Coins,
  ExternalLink,
  RefreshCw,
  Rocket,
  SlidersHorizontal,
  Vault,
  X,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { keccak256, toBytes } from 'viem';

import Button from '@/components/buttons/Button';

import {
  type AdminBullionListing,
  usePublishSpotNavMutation,
  useReviewAdminListingMutation,
} from '@/api/bullion';
import { usePublishCustomNavMutation } from '@/api/nav';
import { useCreateVaultMutation } from '@/api/vaults';
import { handleErrors } from '@/utils/error';

import {
  DEFAULT_MOCK_USDC_ADDRESS,
  formatCurrency,
  formatWeightOz,
  PUBLIC_WEB_URL,
  truncateAddress,
} from '../_utils/format';

type Props = {
  listings: AdminBullionListing[];
  isLoading: boolean;
  onStartIssuance: () => void;
};

type StatusFilter = 'ALL' | 'TOKENIZED' | 'PENDING' | 'REJECTED';

export function BullionHoldingsPanel({
  listings,
  isLoading,
  onStartIssuance,
}: Props) {
  const [filter, setFilter] = useState<StatusFilter>('ALL');
  const [busyId, setBusyId] = useState<string | null>(null);

  const [reviewListing] = useReviewAdminListingMutation();
  const [publishSpotNav] = usePublishSpotNavMutation();
  const [publishCustomNav] = usePublishCustomNavMutation();
  const [createVault] = useCreateVaultMutation();

  // Custom NAV modal state
  const [navTarget, setNavTarget] = useState<AdminBullionListing | null>(null);
  const [customNavUsd, setCustomNavUsd] = useState('');
  const [customNavNote, setCustomNavNote] = useState('');
  const [publishingNav, setPublishingNav] = useState(false);

  const filtered = listings.filter((item) => {
    if (filter === 'TOKENIZED') return Boolean(item.contractAddress);
    if (filter === 'PENDING')
      return !item.contractAddress && item.status !== 'REJECTED';
    if (filter === 'REJECTED') return item.status === 'REJECTED';
    return true;
  });

  async function runAction(key: string, fn: () => Promise<string>) {
    setBusyId(key);
    try {
      const msg = await fn();
      toast.success(msg);
    } catch (err) {
      handleErrors(err);
    } finally {
      setBusyId(null);
    }
  }

  async function handleCustomNavSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!navTarget?.contractAddress) return;
    const usd = Number.parseFloat(customNavUsd);
    if (!Number.isFinite(usd) || usd <= 0) {
      toast.error('Enter a positive USD valuation.');
      return;
    }

    setPublishingNav(true);
    try {
      const valueUsdc6 = BigInt(Math.round(usd * 1_000_000)).toString();
      const docHash = keccak256(
        toBytes(
          JSON.stringify({
            symbol: navTarget.symbol,
            usdValue: usd,
            note: customNavNote.trim() || 'Admin appraisal update',
            publishedAt: new Date().toISOString(),
          }),
        ),
      );
      const res = await publishCustomNav({
        assetToken: navTarget.contractAddress,
        value: valueUsdc6,
        docHash,
      }).unwrap();
      toast.success(
        `Published custom NAV ($${usd.toFixed(2)}) for ${navTarget.symbol} — tx ${truncateAddress(res.data.txHash)}`,
      );
      setNavTarget(null);
      setCustomNavUsd('');
      setCustomNavNote('');
    } catch (err) {
      handleErrors(err);
    } finally {
      setPublishingNav(false);
    }
  }

  return (
    <div className='rounded-xl border bg-white p-6 shadow-sm space-y-4'>
      <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
        <div className='flex items-center gap-2'>
          <Coins className='h-4 w-4 text-gray-700' />
          <h2 className='text-base font-semibold text-gray-900'>
            Issued &amp; Draft Bullion Assets ({filtered.length})
          </h2>
        </div>

        <div className='flex flex-wrap items-center gap-1.5'>
          {(
            [
              ['ALL', 'All'],
              ['TOKENIZED', 'Tokenized'],
              ['PENDING', 'Drafts'],
              ['REJECTED', 'Rejected'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type='button'
              onClick={() => setFilter(key)}
              className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                filter === key
                  ? 'border-navy bg-navy text-white'
                  : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <p className='py-8 text-center text-sm text-gray-500'>
          Loading bullion holdings…
        </p>
      ) : filtered.length === 0 ? (
        <div className='space-y-3 py-8 text-center'>
          <p className='text-sm text-gray-500'>
            No bullion assets match this filter.
          </p>
          <Button variant='primary' size='sm' onClick={onStartIssuance}>
            <Rocket className='h-3.5 w-3.5' />
            Issue Tokenized Asset
          </Button>
        </div>
      ) : (
        <div className='overflow-x-auto'>
          <table className='w-full text-left text-sm'>
            <thead>
              <tr className='border-b text-xs uppercase tracking-wider text-gray-500'>
                <th className='py-3 pr-4 font-medium'>Asset</th>
                <th className='py-3 pr-4 font-medium'>Issuer / Specs</th>
                <th className='py-3 pr-4 font-medium'>Supply &amp; Price</th>
                <th className='py-3 pr-4 font-medium'>Token Status</th>
                <th className='py-3 text-right font-medium'>Actions</th>
              </tr>
            </thead>
            <tbody className='divide-y'>
              {filtered.map((item) => {
                const idOrSlug = item.slug ?? item.id;
                const isRejected = item.status === 'REJECTED';
                const orgHasWallet = Boolean(item.org?.walletAddress);

                return (
                  <tr key={item.id} className='align-middle'>
                    <td className='py-3.5 pr-4'>
                      <a
                        href={`${PUBLIC_WEB_URL}/listing/${idOrSlug}`}
                        target='_blank'
                        rel='noopener noreferrer'
                        className='inline-flex items-center gap-1 font-medium text-gray-900 hover:underline'
                      >
                        {item.name}
                        <ExternalLink className='h-3 w-3 text-gray-400' />
                      </a>
                      <p className='font-mono text-xs text-gray-500'>
                        {item.symbol}
                        {item.slug ? ` · /${item.slug}` : ''}
                      </p>
                    </td>

                    <td className='py-3.5 pr-4 text-xs'>
                      <p className='font-medium text-gray-900'>
                        {item.org?.name ?? 'Unknown issuer'}
                      </p>
                      <p className='text-gray-500'>
                        {formatWeightOz(item.weightOz)}
                        {item.purity ? ` · ${item.purity}` : ''}
                      </p>
                    </td>

                    <td className='py-3.5 pr-4 text-xs tabular-nums'>
                      <p className='font-medium text-gray-900'>
                        {item.listingPrice != null
                          ? formatCurrency(
                              item.listingPrice,
                              item.listingCurrency ?? 'CHF',
                            )
                          : '—'}
                      </p>
                      <p className='text-gray-500'>{item.totalUnits} tokens</p>
                    </td>

                    <td className='py-3.5 pr-4'>
                      {item.contractAddress ? (
                        <div className='space-y-1'>
                          <a
                            href={`https://sepolia.arbiscan.io/address/${item.contractAddress}`}
                            target='_blank'
                            rel='noopener noreferrer'
                            className='inline-flex items-center gap-1 font-mono text-xs text-navy hover:underline'
                          >
                            {truncateAddress(item.contractAddress)}
                            <ExternalLink className='h-3 w-3' />
                          </a>
                          <div className='flex flex-wrap gap-1'>
                            <span className='rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-medium text-green-800'>
                              Tokenized
                            </span>
                            {item.vault && (
                              <span className='rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-medium text-blue-800'>
                                Vault {item.vault.maxLtvRatio}% LTV
                              </span>
                            )}
                          </div>
                        </div>
                      ) : isRejected ? (
                        <span className='rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-medium text-red-700'>
                          Rejected
                        </span>
                      ) : (
                        <div className='space-y-1'>
                          <span className='rounded-full border border-gray-300 px-2 py-0.5 text-[10px] font-medium text-gray-700'>
                            Draft · Untokenized
                          </span>
                          {!orgHasWallet && (
                            <p className='text-[11px] text-amber-600'>
                              Set org treasury wallet first
                            </p>
                          )}
                        </div>
                      )}
                    </td>

                    <td className='py-3.5 text-right'>
                      <div className='flex flex-wrap justify-end gap-1.5'>
                        {!item.contractAddress && !isRejected && (
                          <>
                            <Button
                              size='sm'
                              variant='primary'
                              isLoading={busyId === `deploy:${item.id}`}
                              disabled={
                                busyId !== null || !orgHasWallet
                              }
                              onClick={() =>
                                runAction(`deploy:${item.id}`, async () => {
                                  const res = await reviewListing({
                                    idOrSlug,
                                    status: 'approved',
                                    notes: 'Approved & deployed via settley-admin',
                                  }).unwrap();
                                  return `Deployed ${res.data.symbol} token at ${res.data.contractAddress ?? 'pending'}`;
                                })
                              }
                            >
                              <Rocket className='h-3.5 w-3.5' />
                              Deploy Token
                            </Button>

                            <Button
                              size='sm'
                              variant='outline'
                              isLoading={busyId === `reject:${item.id}`}
                              disabled={busyId !== null}
                              className='border-red-300 text-red-700'
                              onClick={() =>
                                runAction(`reject:${item.id}`, async () => {
                                  await reviewListing({
                                    idOrSlug,
                                    status: 'rejected',
                                    notes: 'Rejected via settley-admin',
                                  }).unwrap();
                                  return `Marked ${item.symbol} as rejected.`;
                                })
                              }
                            >
                              <XCircle className='h-3.5 w-3.5' />
                            </Button>
                          </>
                        )}

                        {item.contractAddress && (
                          <>
                            <Button
                              size='sm'
                              variant='outline'
                              isLoading={busyId === `nav:${item.id}`}
                              disabled={busyId !== null}
                              onClick={() =>
                                runAction(`nav:${item.id}`, async () => {
                                  const res = await publishSpotNav({
                                    idOrSlug,
                                  }).unwrap();
                                  return `Published spot NAV ($${res.data.spotValueUsd}) — tx ${truncateAddress(res.data.txHash)}`;
                                })
                              }
                            >
                              <RefreshCw className='h-3.5 w-3.5' />
                              Spot NAV
                            </Button>

                            <Button
                              size='sm'
                              variant='ghost'
                              disabled={busyId !== null}
                              onClick={() => {
                                setNavTarget(item);
                                setCustomNavUsd('');
                                setCustomNavNote('');
                              }}
                            >
                              <SlidersHorizontal className='h-3.5 w-3.5' />
                              Custom NAV
                            </Button>

                            {!item.vault && (
                              <Button
                                size='sm'
                                variant='dark'
                                isLoading={busyId === `vault:${item.id}`}
                                disabled={busyId !== null}
                                onClick={() => {
                                  const tokenAddress = item.contractAddress;
                                  if (!tokenAddress) return;
                                  void runAction(`vault:${item.id}`, async () => {
                                    await createVault({
                                      propertyId: item.id,
                                      collateralToken: tokenAddress,
                                      stablecoinToken:
                                        DEFAULT_MOCK_USDC_ADDRESS,
                                      maxLtvRatio: 60,
                                    }).unwrap();
                                    return `Created 60% LTV lending vault for ${item.symbol}`;
                                  });
                                }}
                              >
                                <Vault className='h-3.5 w-3.5' />
                                Open Vault
                              </Button>
                            )}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Custom NAV Modal */}
      {navTarget && (
        <div
          className='fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4'
          onClick={() => setNavTarget(null)}
        >
          <div
            className='w-full max-w-md rounded-xl bg-white p-6 shadow-xl space-y-4'
            onClick={(e) => e.stopPropagation()}
          >
            <div className='flex items-start justify-between'>
              <div>
                <h3 className='text-lg font-semibold text-gray-900'>
                  Publish Custom NAV — {navTarget.symbol}
                </h3>
                <p className='mt-1 text-xs text-gray-500'>
                  Push an appraiser valuation (USD / 6-decimal USDC) on-chain to
                  NavOracle for {navTarget.name}.
                </p>
              </div>
              <button
                type='button'
                onClick={() => setNavTarget(null)}
                className='rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600'
              >
                <X className='h-4 w-4' />
              </button>
            </div>

            <form onSubmit={handleCustomNavSubmit} className='space-y-4'>
              <div>
                <label
                  htmlFor='custom-nav-usd'
                  className='mb-1 block text-xs font-medium text-gray-700'
                >
                  Total Asset Valuation (USD)
                </label>
                <input
                  id='custom-nav-usd'
                  type='number'
                  step='any'
                  min='0.01'
                  placeholder='250.00'
                  value={customNavUsd}
                  onChange={(e) => setCustomNavUsd(e.target.value)}
                  className='w-full rounded-md border border-gray-300 px-3 py-2 text-sm'
                  required
                />
              </div>

              <div>
                <label
                  htmlFor='custom-nav-note'
                  className='mb-1 block text-xs font-medium text-gray-700'
                >
                  Appraisal Reference / Doc URL
                </label>
                <input
                  id='custom-nav-note'
                  placeholder='Q4 Zurich custody audit #104'
                  value={customNavNote}
                  onChange={(e) => setCustomNavNote(e.target.value)}
                  className='w-full rounded-md border border-gray-300 px-3 py-2 text-sm'
                />
              </div>

              <div className='flex justify-end gap-2'>
                <Button
                  type='button'
                  variant='outline'
                  size='sm'
                  onClick={() => setNavTarget(null)}
                >
                  Cancel
                </Button>
                <Button
                  type='submit'
                  variant='primary'
                  size='sm'
                  isLoading={publishingNav}
                >
                  Publish On-Chain NAV
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
