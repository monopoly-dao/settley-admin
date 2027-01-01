'use client';

import { ArrowLeft, Copy, ShieldCheck, ShieldX, User, Wallet } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import toast from 'react-hot-toast';

import { cn } from '@/lib/utils';

import { DataTable, ErrorPlaceholder } from '@/components/ui';
import Button from '@/components/buttons/Button';

import {
  useGetUserQuery,
  useMintUsdcMutation,
  useGetEligibilityQuery,
  useGrantEligibilityMutation,
  useRevokeEligibilityMutation,
} from '@/api/users/users-action.server';
import { handleErrors } from '@/utils/error';

import {
  holdingsColumns,
  transactionsColumns,
} from '../_utils/holdingsColumns';

const views = ['Overview', 'Holdings & Portfolio', 'Transactions'];

export default function Page() {
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 20,
  });
  const { userId } = useParams<{ userId: string }>();
  const router = useRouter();
  const [view, setView] = useState('Overview');
  const [mintAmount, setMintAmount] = useState('10000');
  const [mintUsdc, { isLoading: isMinting }] = useMintUsdcMutation();
  const [grantEligibility, { isLoading: isGranting }] =
    useGrantEligibilityMutation();
  const [revokeEligibility, { isLoading: isRevoking }] =
    useRevokeEligibilityMutation();

  const {
    data: eligRes,
    isLoading: eligibilityLoading,
    refetch: refetchEligibility,
  } = useGetEligibilityQuery(
    { userId },
    { skip: !userId },
  );
  const isEligible = eligRes?.data?.eligible ?? false;

  const {
    data: res,
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useGetUserQuery({
    userId,
  });

  const user = res?.data;
  const activeWalletMode =
    user?.activeWalletMode === 'EXTERNAL' && user?.externalWalletAddress
      ? 'EXTERNAL'
      : 'TURNKEY';
  const activeWalletAddress =
    activeWalletMode === 'EXTERNAL'
      ? user?.externalWalletAddress || null
      : user?.walletAddress || user?.externalWalletAddress || null;

  const truncateAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const totalValue =
    user?.holdings.reduce((sum, holding) => {
      return sum + parseFloat(holding.units || '0');
    }, 0) || 0;

  const holdings = user?.holdings || [];
  const transactions: any[] = [];

  async function copyAddress(address?: string | null) {
    if (!address) return;
    try {
      await navigator.clipboard.writeText(address);
      toast.success('Address successfully copied!');
    } catch (e) {
      handleErrors(e);
    }
  }

  async function handleMintUsdc() {
    if (!activeWalletAddress) return;
    try {
      await mintUsdc({ userId, amount: mintAmount }).unwrap();
      toast.success(
        `Minted ${mintAmount} USDC to ${truncateAddress(activeWalletAddress)}`,
      );
      await refetch();
    } catch (e) {
      handleErrors(e);
    }
  }

  async function handleGrantEligibility() {
    if (!activeWalletAddress) return;
    try {
      await grantEligibility({ userId }).unwrap();
      toast.success(
        `Eligibility NFT granted to ${truncateAddress(activeWalletAddress)}`,
      );
      refetchEligibility();
    } catch (e) {
      handleErrors(e);
    }
  }

  async function handleRevokeEligibility() {
    if (!activeWalletAddress) return;
    try {
      await revokeEligibility({ userId }).unwrap();
      toast.success(
        `Eligibility NFT revoked from ${truncateAddress(activeWalletAddress)}`,
      );
      refetchEligibility();
    } catch (e) {
      handleErrors(e);
    }
  }

  if (isError)
    return (
      <ErrorPlaceholder
        errorMessage='Error Fetching User'
        retryHandler={refetch}
        isLoading={isFetching}
      />
    );

  return (
    <section className='h-full overflow-y-auto px-[5%] lg:px-10 xl:px-20'>
      <div className='max-w-7xl mx-auto space-y-6'>
        {/* Header Section */}

        <div className='flex items-center gap-4'>
          <button
            onClick={() => router.back()}
            className='w-8 h-8 rounded-[6px] border flex items-center justify-center'
          >
            <ArrowLeft className='w-4 h-4' />
          </button>
          <div>
            <h1 className='font-bold text-2xl font-serif tracking-tight'>
              {user?.firstName} {user?.lastName}
            </h1>
            <div className='flex items-center gap-2 text-sm mt-1 text-gray-500'>
              <span>ID: {user?.id}</span>
              <span>• Firebase ID: {user?.firebaseId}</span>
            </div>
          </div>
        </div>

        <div className='p-[3px] h-9 inline-flex w-fit items-center justify-center rounded-lg bg-[#F2F2F2] mb-6'>
          {views.map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={cn(
                'rounded-[6px] border py-1 px-2 bg-transparent border-transparent text-sm font-medium hover:bg-white/50',
                [view === v && 'bg-white border-white shadow-sm']
              )}
            >
              {v}
            </button>
          ))}
        </div>

        {view === 'Overview' && (
          <div className='grid gap-6 md:grid-cols-3'>
            <div className='shadow-sm p-6 border flex flex-col gap-6 rounded-xl'>
              <div className='flex items-center gap-2'>
                <User className='text-gray-500 text-sm' />
                <p>Identity & Wallet</p>
              </div>

              <div className='grid grid-cols-2 gap-4 text-sm'>
                <div>
                  <p className='text-gray-500'>Email</p>
                  <p className='font-medium'>{user?.email}</p>
                </div>
                <div>
                  <p className='text-gray-500'>Username</p>
                  <p className='font-medium'>@{user?.username || ''}</p>
                </div>
                <div>
                  <p className='text-gray-500'>Role</p>
                  <p className='font-medium'>{user?.role}</p>
                </div>
                <div>
                  <p className='text-gray-500'>Status</p>
                  <p className='font-medium'>{user?.status}</p>
                </div>
              </div>
            </div>

            <div className='shadow-sm p-6 border flex flex-col gap-6 rounded-xl'>
              <div className='flex items-center gap-2'>
                <Wallet className='text-gray-500 text-sm' />
                <p>Wallet Information</p>
              </div>

              <div className='space-y-4'>
                <div>
                  <div className='flex items-center justify-between mb-1'>
                    <p className='text-sm text-gray-500'>
                      Turnkey Embedded Wallet
                    </p>
                    {activeWalletMode === 'TURNKEY' && user?.walletAddress && (
                      <span className='rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-medium text-green-800'>
                        Active
                      </span>
                    )}
                  </div>
                  {user?.walletAddress ? (
                    <div className='flex items-center justify-between rounded-md bg-gray-100 font-mono text-xs border p-2'>
                      {truncateAddress(user.walletAddress)}
                      <button onClick={() => copyAddress(user.walletAddress)}>
                        <Copy className='w-4 h-4' />
                      </button>
                    </div>
                  ) : (
                    <p className='text-xs text-gray-400'>Not provisioned</p>
                  )}
                </div>

                <div>
                  <div className='flex items-center justify-between mb-1'>
                    <p className='text-sm text-gray-500'>
                      External Wallet (BYOW)
                    </p>
                    {activeWalletMode === 'EXTERNAL' &&
                      user?.externalWalletAddress && (
                        <span className='rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-medium text-blue-800'>
                          Active
                        </span>
                      )}
                  </div>
                  {user?.externalWalletAddress ? (
                    <div className='flex items-center justify-between rounded-md bg-gray-100 font-mono text-xs border p-2'>
                      {truncateAddress(user.externalWalletAddress)}
                      <button
                        onClick={() => copyAddress(user.externalWalletAddress)}
                      >
                        <Copy className='w-4 h-4' />
                      </button>
                    </div>
                  ) : (
                    <p className='text-xs text-gray-400'>Not linked</p>
                  )}
                </div>

                <div className='grid grid-cols-2 gap-3 text-xs'>
                  <div>
                    <p className='text-gray-500'>Turnkey Sub-Org</p>
                    <p className='font-mono font-medium truncate'>
                      {user?.turnkeySubOrgId || user?.smartAccountId || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className='text-gray-500'>Wallet Status</p>
                    <p className='font-medium'>{user?.walletStatus}</p>
                  </div>
                </div>
              </div>

              {activeWalletAddress && (
                <div className='pt-4 border-t'>
                  <label className='text-sm text-gray-500 mb-2 block'>
                    Mint Test USDC
                  </label>
                  <div className='flex items-end gap-3'>
                    <input
                      type='number'
                      min='1'
                      step='1'
                      value={mintAmount}
                      onChange={(e) => setMintAmount(e.target.value)}
                      disabled={isMinting}
                      className='flex-1 px-3 py-2 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-navy'
                      placeholder='Amount in USDC'
                    />
                    <Button
                      variant='primary'
                      size='sm'
                      isLoading={isMinting}
                      disabled={!mintAmount || isMinting}
                      onClick={handleMintUsdc}
                    >
                      Mint
                    </Button>
                  </div>
                  <p className='text-xs text-gray-400 mt-1'>
                    6 decimals — 1 USDC = 1,000,000 units
                  </p>
                </div>
              )}

              {activeWalletAddress && (
                <div className='pt-4 border-t'>
                  <div className='flex items-center justify-between'>
                    <label className='text-sm text-gray-500 mb-2 block'>
                      Eligibility NFT ({activeWalletMode === 'EXTERNAL' ? 'BYOW' : 'Turnkey'})
                    </label>
                    {eligibilityLoading ? (
                      <span className='text-xs text-gray-400'>Loading…</span>
                    ) : isEligible ? (
                      <span className='text-xs text-green-600 font-medium'>Active</span>
                    ) : (
                      <span className='text-xs text-gray-400'>None</span>
                    )}
                  </div>
                  <div className='flex items-end gap-3'>
                    <Button
                      variant={isEligible ? 'outline' : 'primary'}
                      size='sm'
                      isLoading={isGranting}
                      disabled={isGranting || isRevoking || isEligible}
                      onClick={handleGrantEligibility}
                    >
                      <ShieldCheck className='w-4 h-4 mr-2' />
                      Grant
                    </Button>
                    <Button
                      variant='outline'
                      size='sm'
                      isLoading={isRevoking}
                      disabled={isGranting || isRevoking || !isEligible}
                      onClick={handleRevokeEligibility}
                    >
                      <ShieldX className='w-4 h-4 mr-2' />
                      Revoke
                    </Button>
                  </div>
                  <p className='text-xs text-gray-400 mt-1'>
                    Eligibility NFT is required to buy and transfer tokenized
                    assets. The NFT is soulbound and cannot be transferred.
                  </p>
                </div>
              )}
              </div>

            <div className='shadow-sm p-6 border flex flex-col gap-6 rounded-xl'>
              <div className='flex items-center gap-2'>
                <User className='text-gray-500 text-sm' />
                <p>Financial Overview</p>
              </div>

              <div className='space-y-4'>
                <div>
                  <p className='text-sm text-gray-500'>Total Invested</p>
                  <p className='text-2xl font-bold'>${totalValue}</p>
                </div>
                <div>
                  <p className='text-sm text-gray-500'>Properties Held</p>
                  <p className='text-2xl font-bold'>
                    {holdings.length || 0}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {view === 'Holdings & Portfolio' && (
          <>
            <div className='lg:col-span-2 flex flex-col gap-6 w-full bg-white p-6 rounded-xl shadow-sm border'>
              <div className='mb-4'>
                <p className='font-medium'>Property Holdings</p>
                <p className='text-xs text-gray-500'>
                  Detailed breakdown of all real estate tokens held by this user
                </p>
              </div>

              <DataTable
                data={holdings}
                columns={holdingsColumns}
                pagination={pagination}
                setPagination={setPagination}
                hidePagination
                pageCount={1}
                totalItems={1}
                isLoading={isLoading}
                isError={isError}
                isFetching={isFetching}
                refetch={refetch}
              />
            </div>
          </>
        )}

        {view === 'Transactions' && (
          <>
            <div className='lg:col-span-2 flex flex-col gap-6 w-full bg-white p-6 rounded-xl shadow-sm border'>
              <div className='mb-4'>
                <p className='font-medium'>Transactions</p>
                <p className='text-xs text-gray-500'>
                  Detailed breakdown of all transactions performed by this user
                </p>
              </div>

              <DataTable
                data={transactions}
                columns={transactionsColumns}
                pagination={pagination}
                setPagination={setPagination}
                hidePagination
                pageCount={1}
                totalItems={1}
                isLoading={isLoading}
                isError={isError}
                isFetching={isFetching}
                refetch={refetch}
              />
            </div>
          </>
        )}
      </div>
    </section>
  );
}
