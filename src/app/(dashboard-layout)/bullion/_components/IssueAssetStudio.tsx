'use client';

import {
  AlertTriangle,
  CheckCircle2,
  Circle,
  ExternalLink,
  Loader2,
  Rocket,
  Save,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';

import Button from '@/components/buttons/Button';

import {
  type SpotPriceResponse,
  useCreateAdminListingMutation,
  usePublishSpotNavMutation,
  useReviewAdminListingMutation,
} from '@/api/bullion';
import type { OrganizationResponse } from '@/api/organizations';
import { useCreateVaultMutation } from '@/api/vaults';
import { parseError } from '@/utils/error';

import {
  DEFAULT_MOCK_USDC_ADDRESS,
  formatCurrency,
  PUBLIC_WEB_URL,
  slugifySymbol,
  truncateAddress,
} from '../_utils/format';

type Props = {
  orgs: OrganizationResponse[];
  spot?: SpotPriceResponse | null;
  onIssued: () => void;
};

type StepStatus = 'idle' | 'running' | 'done' | 'error';

type IssuanceStep = {
  id: string;
  label: string;
  status: StepStatus;
  detail?: string;
};

type IssuanceReceipt = {
  idOrSlug: string;
  name: string;
  symbol: string;
  contractAddress: string | null;
  navTxHash?: string;
  navValueUsd?: number;
  vaultCreated?: boolean;
};

export function IssueAssetStudio({ orgs, spot, onIssued }: Props) {
  const [createListing] = useCreateAdminListingMutation();
  const [reviewListing] = useReviewAdminListingMutation();
  const [publishSpotNav] = usePublishSpotNavMutation();
  const [createVault] = useCreateVaultMutation();

  const defaultOrg = useMemo(
    () =>
      orgs.find((o) => o.walletAddress && o.status === 'VERIFIED') ?? orgs[0],
    [orgs],
  );

  // Form state
  const [orgId, setOrgId] = useState(defaultOrg?.id ?? '');
  const [metalType, setMetalType] = useState<'SILVER' | 'GOLD'>('SILVER');
  const [name, setName] = useState('Silver bullion');
  const [symbol, setSymbol] = useState('');
  const [slug, setSlug] = useState('');
  const [weightOz, setWeightOz] = useState('5');
  const [purity, setPurity] = useState('.999 Fine Silver');
  const [totalUnits, setTotalUnits] = useState('100');
  const [listingPrice, setListingPrice] = useState('');
  const [listingCurrency, setListingCurrency] = useState('CHF');
  const [refiner, setRefiner] = useState('');
  const [serialNumber, setSerialNumber] = useState('');
  const [custodian, setCustodian] = useState('');
  const [vaultLocation, setVaultLocation] = useState('');
  const [acquisitionDate, setAcquisitionDate] = useState(
    new Date().toISOString().slice(0, 10),
  );
  const [deedUrl, setDeedUrl] = useState('');
  const [photoUrlsText, setPhotoUrlsText] = useState(
    'https://settley.co/images/asset-editorial.webp',
  );
  const [description, setDescription] = useState('');

  // Post-deploy automation toggles
  const [autoPublishNav, setAutoPublishNav] = useState(true);
  const [autoCreateVault, setAutoCreateVault] = useState(false);
  const [vaultMaxLtv, setVaultMaxLtv] = useState('60');

  // Execution state
  const [submitting, setSubmitting] = useState(false);
  const [steps, setSteps] = useState<IssuanceStep[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<IssuanceReceipt | null>(null);

  const selectedOrg = orgs.find((o) => o.id === orgId) ?? defaultOrg ?? null;
  const effectiveOrgId = selectedOrg?.id ?? '';
  const effectiveSlug =
    slug.trim() || slugifySymbol(symbol, metalType) || undefined;

  const parsedWeight = Number.parseFloat(weightOz);
  const parsedSupply = Number.parseFloat(totalUnits);
  const parsedPrice = Number.parseFloat(listingPrice);
  const grams =
    Number.isFinite(parsedWeight) && parsedWeight > 0
      ? (parsedWeight * 31.1035).toFixed(1)
      : null;
  const unitPrice =
    Number.isFinite(parsedPrice) &&
    parsedPrice > 0 &&
    Number.isFinite(parsedSupply) &&
    parsedSupply > 0
      ? parsedPrice / parsedSupply
      : null;
  const liveSpotUsd =
    metalType === 'SILVER' &&
    spot?.pricePerOzUsd != null &&
    Number.isFinite(parsedWeight) &&
    parsedWeight > 0
      ? spot.pricePerOzUsd * parsedWeight
      : null;

  const canDeployOnChain = Boolean(selectedOrg?.walletAddress);

  function handleMetalChange(next: 'SILVER' | 'GOLD') {
    setMetalType(next);
    if (name === 'Silver bullion' || name === 'Gold bullion') {
      setName(next === 'SILVER' ? 'Silver bullion' : 'Gold bullion');
    }
    if (purity === '.999 Fine Silver' || purity === '.9999 Fine Gold') {
      setPurity(next === 'SILVER' ? '.999 Fine Silver' : '.9999 Fine Gold');
    }
  }

  function updateStep(id: string, patch: Partial<IssuanceStep>) {
    setSteps((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    );
  }

  async function runIssuance(deployOnChain: boolean) {
    setErrorMessage(null);
    setReceipt(null);

    if (!effectiveOrgId) {
      setErrorMessage('Create and select an issuing organization first.');
      return;
    }
    if (!name.trim() || !symbol.trim() || !totalUnits.trim()) {
      setErrorMessage('Title, ticker symbol, and token supply are required.');
      return;
    }
    if (deployOnChain && !canDeployOnChain) {
      setErrorMessage(
        'The selected issuing organization needs a treasury wallet address before deploying tokens on-chain.',
      );
      return;
    }

    const photoUrls = photoUrlsText
      .split(/[\n,]/)
      .map((u) => u.trim())
      .filter(Boolean);

    const plannedSteps: IssuanceStep[] = [
      { id: 'create', label: 'Create asset record in registry', status: 'idle' },
      ...(deployOnChain
        ? [
            {
              id: 'deploy',
              label: 'Deploy ERC-20 PropertyToken via AssetFactory',
              status: 'idle' as StepStatus,
            },
            ...(autoPublishNav
              ? [
                  {
                    id: 'nav',
                    label: 'Publish initial live spot NAV on-chain',
                    status: 'idle' as StepStatus,
                  },
                ]
              : []),
            ...(autoCreateVault
              ? [
                  {
                    id: 'vault',
                    label: `Open ${vaultMaxLtv || '60'}% LTV lending vault`,
                    status: 'idle' as StepStatus,
                  },
                ]
              : []),
          ]
        : []),
    ];

    setSteps(plannedSteps);
    setSubmitting(true);

    try {
      // Step 1: Create record
      updateStep('create', { status: 'running' });
      const createdRes = await createListing({
        orgId: effectiveOrgId,
        slug: effectiveSlug,
        name: name.trim(),
        symbol: symbol.trim().toUpperCase(),
        totalUnits: totalUnits.trim(),
        metalType,
        weightOz: Number.isFinite(parsedWeight) ? parsedWeight : undefined,
        purity: purity.trim() || undefined,
        refiner: refiner.trim() || undefined,
        serialNumber: serialNumber.trim() || undefined,
        custodian: custodian.trim() || undefined,
        vaultLocation: vaultLocation.trim() || undefined,
        acquisitionDate: acquisitionDate
          ? new Date(`${acquisitionDate}T00:00:00.000Z`).toISOString()
          : undefined,
        listingPrice: Number.isFinite(parsedPrice) ? parsedPrice : undefined,
        listingCurrency: listingCurrency.trim().toUpperCase() || 'CHF',
        deedUrl: deedUrl.trim() || undefined,
        description: description.trim() || undefined,
        photoUrls: photoUrls.length > 0 ? photoUrls : undefined,
      }).unwrap();

      const created = createdRes.data;
      const idOrSlug = created.slug ?? created.id;
      updateStep('create', {
        status: 'done',
        detail: `${created.symbol} (${idOrSlug})`,
      });

      let deployedAddress: string | null = created.contractAddress ?? null;
      let navTxHash: string | undefined;
      let navValueUsd: number | undefined;
      let vaultCreated = false;

      // Step 2: Deploy ERC-20 via AssetFactory
      if (deployOnChain) {
        updateStep('deploy', { status: 'running' });
        const reviewedRes = await reviewListing({
          idOrSlug,
          status: 'approved',
          notes: 'Issued & deployed via settley-admin Bullion Issuance Studio',
        }).unwrap();
        deployedAddress = reviewedRes.data.contractAddress;
        updateStep('deploy', {
          status: 'done',
          detail: deployedAddress
            ? truncateAddress(deployedAddress)
            : 'Deployed',
        });

        // Step 3 (optional): Publish live spot NAV
        if (autoPublishNav && deployedAddress) {
          updateStep('nav', { status: 'running' });
          try {
            const navRes = await publishSpotNav({ idOrSlug }).unwrap();
            navTxHash = navRes.data.txHash;
            navValueUsd = navRes.data.spotValueUsd;
            updateStep('nav', {
              status: 'done',
              detail: `$${navRes.data.spotValueUsd} (${truncateAddress(navRes.data.txHash)})`,
            });
          } catch (navErr) {
            updateStep('nav', {
              status: 'error',
              detail: parseError(navErr),
            });
          }
        }

        // Step 4 (optional): Open lending vault
        if (autoCreateVault && deployedAddress) {
          updateStep('vault', { status: 'running' });
          try {
            const ltvNum = Math.min(
              85,
              Math.max(10, Number.parseInt(vaultMaxLtv, 10) || 60),
            );
            await createVault({
              propertyId: created.id,
              collateralToken: deployedAddress,
              stablecoinToken: DEFAULT_MOCK_USDC_ADDRESS,
              maxLtvRatio: ltvNum,
            }).unwrap();
            vaultCreated = true;
            updateStep('vault', {
              status: 'done',
              detail: `${ltvNum}% max LTV`,
            });
          } catch (vaultErr) {
            updateStep('vault', {
              status: 'error',
              detail: parseError(vaultErr),
            });
          }
        }
      }

      setReceipt({
        idOrSlug,
        name: created.name,
        symbol: created.symbol,
        contractAddress: deployedAddress,
        navTxHash,
        navValueUsd,
        vaultCreated,
      });
      toast.success(
        deployedAddress
          ? `${created.symbol} issued on-chain!`
          : `${created.symbol} draft saved`,
      );
      setSymbol('');
      setSlug('');
      setSerialNumber('');
      onIssued();
    } catch (err) {
      const msg = parseError(err);
      setErrorMessage(msg);
      toast.error(msg);
      setSteps((prev) =>
        prev.map((s) =>
          s.status === 'running' ? { ...s, status: 'error', detail: msg } : s,
        ),
      );
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    'w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy';
  const labelClass = 'block text-xs font-medium text-gray-700 mb-1';

  return (
    <div className='grid gap-6 lg:grid-cols-3'>
      {/* Left 2 columns: Issuance Form */}
      <div className='space-y-6 lg:col-span-2'>
        {/* Step 1: Issuing Entity & Treasury */}
        <div className='rounded-xl border bg-white p-6 shadow-sm space-y-4'>
          <h2 className='text-base font-semibold text-gray-900'>
            1. Issuing Entity &amp; Treasury Wallet
          </h2>

          {orgs.length === 0 ? (
            <div className='flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900'>
              <span>
                No issuing organizations exist yet. Create an SPV with a
                treasury wallet first.
              </span>
              <Link
                href='/organizations'
                className='rounded-md border border-amber-400 bg-white px-3 py-1.5 text-xs font-medium text-amber-900 hover:bg-amber-50'
              >
                Create Organization
              </Link>
            </div>
          ) : (
            <>
              <div>
                <label htmlFor='issue-org' className={labelClass}>
                  Issuing Organization / SPV
                </label>
                <select
                  id='issue-org'
                  value={effectiveOrgId}
                  onChange={(e) => setOrgId(e.target.value)}
                  className={inputClass}
                >
                  {orgs.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.name} ({o.status})
                      {o.walletAddress
                        ? ` — ${truncateAddress(o.walletAddress)}`
                        : ' — No treasury wallet'}
                    </option>
                  ))}
                </select>
              </div>

              {selectedOrg?.walletAddress ? (
                <div className='flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-xs text-green-800'>
                  <ShieldCheck className='h-4 w-4 shrink-0' />
                  <span>
                    Treasury ready:{' '}
                    <code className='font-mono'>
                      {selectedOrg.walletAddress}
                    </code>{' '}
                    will receive 100% of minted supply on deployment.
                  </span>
                </div>
              ) : (
                <div className='flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900'>
                  <span className='flex items-center gap-1.5'>
                    <AlertTriangle className='h-4 w-4 shrink-0' />
                    Set a treasury wallet on{' '}
                    <strong>{selectedOrg?.name}</strong> before deploying
                    on-chain.
                  </span>
                  <Link
                    href='/organizations'
                    className='rounded-md border border-amber-400 bg-white px-2.5 py-1 text-xs font-medium text-amber-900 hover:bg-amber-50'
                  >
                    Configure Treasury →
                  </Link>
                </div>
              )}
            </>
          )}
        </div>

        {/* Step 2: Asset Specification & Token Supply */}
        <div className='rounded-xl border bg-white p-6 shadow-sm space-y-4'>
          <h2 className='text-base font-semibold text-gray-900'>
            2. Asset Specification &amp; Token Supply
          </h2>

          <div className='grid gap-4 sm:grid-cols-2'>
            <div>
              <label htmlFor='issue-metal' className={labelClass}>
                Precious Metal
              </label>
              <select
                id='issue-metal'
                value={metalType}
                onChange={(e) =>
                  handleMetalChange(e.target.value as 'SILVER' | 'GOLD')
                }
                className={inputClass}
              >
                <option value='SILVER'>Silver (XAG)</option>
                <option value='GOLD'>Gold (XAU)</option>
              </select>
            </div>

            <div>
              <label htmlFor='issue-name' className={labelClass}>
                Asset Title
              </label>
              <input
                id='issue-name'
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputClass}
                required
              />
            </div>

            <div>
              <label htmlFor='issue-symbol' className={labelClass}>
                Asset ID / Token Symbol
              </label>
              <input
                id='issue-symbol'
                placeholder='SETT-002'
                value={symbol}
                onChange={(e) => setSymbol(e.target.value)}
                className={inputClass}
                required
              />
            </div>

            <div>
              <label htmlFor='issue-slug' className={labelClass}>
                URL Slug (auto if blank)
              </label>
              <input
                id='issue-slug'
                placeholder={slugifySymbol(symbol, metalType) || 'silver-002'}
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor='issue-weight' className={labelClass}>
                Weight (troy oz){grams ? ` · ${grams} g` : ''}
              </label>
              <input
                id='issue-weight'
                type='number'
                step='any'
                min='0.01'
                value={weightOz}
                onChange={(e) => setWeightOz(e.target.value)}
                className={inputClass}
                required
              />
            </div>

            <div>
              <label htmlFor='issue-purity' className={labelClass}>
                Purity
              </label>
              <input
                id='issue-purity'
                value={purity}
                onChange={(e) => setPurity(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor='issue-supply' className={labelClass}>
                Total Token Supply (units)
              </label>
              <input
                id='issue-supply'
                type='number'
                min='1'
                value={totalUnits}
                onChange={(e) => setTotalUnits(e.target.value)}
                className={inputClass}
                required
              />
            </div>

            <div className='grid grid-cols-3 gap-2'>
              <div className='col-span-2'>
                <label htmlFor='issue-price' className={labelClass}>
                  Listing Price
                </label>
                <input
                  id='issue-price'
                  type='number'
                  step='any'
                  placeholder='235.50'
                  value={listingPrice}
                  onChange={(e) => setListingPrice(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor='issue-ccy' className={labelClass}>
                  Currency
                </label>
                <select
                  id='issue-ccy'
                  value={listingCurrency}
                  onChange={(e) => setListingCurrency(e.target.value)}
                  className={inputClass}
                >
                  <option value='CHF'>CHF</option>
                  <option value='USD'>USD</option>
                  <option value='EUR'>EUR</option>
                  <option value='GBP'>GBP</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Step 3: Custody, Provenance & Documentation */}
        <div className='rounded-xl border bg-white p-6 shadow-sm space-y-4'>
          <h2 className='text-base font-semibold text-gray-900'>
            3. Custody, Provenance &amp; Documentation
          </h2>

          <div className='grid gap-4 sm:grid-cols-2'>
            <div>
              <label htmlFor='issue-refiner' className={labelClass}>
                Refiner / Mint (optional)
              </label>
              <input
                id='issue-refiner'
                placeholder='PAMP Suisse / Valcambi'
                value={refiner}
                onChange={(e) => setRefiner(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor='issue-serial' className={labelClass}>
                Bar Serial Number (optional)
              </label>
              <input
                id='issue-serial'
                placeholder='C019482'
                value={serialNumber}
                onChange={(e) => setSerialNumber(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor='issue-custodian' className={labelClass}>
                Custodian (optional)
              </label>
              <input
                id='issue-custodian'
                placeholder='Loomis International'
                value={custodian}
                onChange={(e) => setCustodian(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor='issue-vault-loc' className={labelClass}>
                Vault Location (optional)
              </label>
              <input
                id='issue-vault-loc'
                placeholder='Zurich, Switzerland'
                value={vaultLocation}
                onChange={(e) => setVaultLocation(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor='issue-acq-date' className={labelClass}>
                Acquisition Date
              </label>
              <input
                id='issue-acq-date'
                type='date'
                value={acquisitionDate}
                onChange={(e) => setAcquisitionDate(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor='issue-deed' className={labelClass}>
                Assay / Custody Proof URL (optional)
              </label>
              <input
                id='issue-deed'
                placeholder='https://...'
                value={deedUrl}
                onChange={(e) => setDeedUrl(e.target.value)}
                className={inputClass}
              />
            </div>

            <div className='sm:col-span-2'>
              <label htmlFor='issue-photos' className={labelClass}>
                Photo URL(s) (one per line or comma-separated)
              </label>
              <input
                id='issue-photos'
                value={photoUrlsText}
                onChange={(e) => setPhotoUrlsText(e.target.value)}
                className={inputClass}
              />
            </div>

            <div className='sm:col-span-2'>
              <label htmlFor='issue-desc' className={labelClass}>
                Asset Notes / Description
              </label>
              <textarea
                id='issue-desc'
                rows={2}
                placeholder='Verified physical silver bar held in segregated custody...'
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Right column: Live On-Chain Preview & Actions */}
      <div>
        <div className='sticky top-6 rounded-xl border bg-white p-6 shadow-sm space-y-4'>
          <div className='flex items-center gap-2'>
            <Sparkles className='h-4 w-4 text-gray-700' />
            <h2 className='text-base font-semibold text-gray-900'>
              On-Chain Issuance Preview
            </h2>
          </div>

          <div className='space-y-2 rounded-lg border bg-gray-50 p-3.5 text-xs'>
            <div className='flex justify-between gap-2'>
              <span className='text-gray-500'>Token</span>
              <span className='font-medium text-gray-900'>
                {name || '—'} ({symbol.trim().toUpperCase() || 'TICKER'})
              </span>
            </div>
            <div className='flex justify-between gap-2'>
              <span className='text-gray-500'>Route</span>
              <span className='font-mono text-gray-900'>
                /listing/{effectiveSlug || '...'}
              </span>
            </div>
            <div className='flex justify-between gap-2'>
              <span className='text-gray-500'>Contract</span>
              <span>ERC-20 (18 decimals)</span>
            </div>
            <div className='flex justify-between gap-2'>
              <span className='text-gray-500'>Total Supply</span>
              <span className='font-mono'>
                {totalUnits || '0'} {symbol.trim().toUpperCase() || 'tokens'}
              </span>
            </div>
            {unitPrice != null && (
              <div className='flex justify-between gap-2'>
                <span className='text-gray-500'>Price / Token</span>
                <span className='font-medium tabular-nums'>
                  {formatCurrency(unitPrice, listingCurrency)}
                </span>
              </div>
            )}
            {liveSpotUsd != null && (
              <div className='flex justify-between gap-2'>
                <span className='text-gray-500'>Live Spot Value</span>
                <span className='font-medium tabular-nums'>
                  {formatCurrency(liveSpotUsd, 'USD')}
                </span>
              </div>
            )}
            <div className='flex justify-between gap-2'>
              <span className='text-gray-500'>Treasury Mint</span>
              <span className='font-mono'>
                {selectedOrg?.walletAddress
                  ? truncateAddress(selectedOrg.walletAddress)
                  : 'Not set'}
              </span>
            </div>
            <div className='flex justify-between gap-2'>
              <span className='text-gray-500'>Compliance</span>
              <span className='rounded-full border bg-white px-2 py-0.5 text-[10px] font-medium'>
                EligibilityNFT Gated
              </span>
            </div>
          </div>

          {/* Post-deployment toggles */}
          <div className='space-y-2.5 text-xs'>
            <p className='font-medium text-gray-500'>Post-Deployment Steps</p>
            <label className='flex cursor-pointer items-center gap-2'>
              <input
                type='checkbox'
                checked={autoPublishNav}
                onChange={(e) => setAutoPublishNav(e.target.checked)}
                className='rounded border-gray-300'
              />
              <span>Publish initial live spot NAV on-chain</span>
            </label>
            <label className='flex cursor-pointer items-center gap-2'>
              <input
                type='checkbox'
                checked={autoCreateVault}
                onChange={(e) => setAutoCreateVault(e.target.checked)}
                className='rounded border-gray-300'
              />
              <span>Open USDC lending vault</span>
            </label>
            {autoCreateVault && (
              <div className='flex items-center gap-2 pl-6'>
                <label htmlFor='issue-ltv' className='text-xs text-gray-600'>
                  Max LTV %
                </label>
                <input
                  id='issue-ltv'
                  type='number'
                  min='10'
                  max='85'
                  value={vaultMaxLtv}
                  onChange={(e) => setVaultMaxLtv(e.target.value)}
                  className='w-20 rounded border px-2 py-1 text-xs'
                />
              </div>
            )}
          </div>

          <div className='space-y-2 pt-1'>
            <Button
              variant='primary'
              fullWidth
              isLoading={submitting}
              disabled={submitting || !canDeployOnChain}
              onClick={() => void runIssuance(true)}
            >
              <Rocket className='h-4 w-4' />
              Issue &amp; Deploy On-Chain
            </Button>

            <Button
              variant='outline'
              fullWidth
              disabled={submitting || !effectiveOrgId}
              onClick={() => void runIssuance(false)}
            >
              <Save className='h-4 w-4' />
              Save Off-Chain Draft
            </Button>
          </div>

          {steps.length > 0 && (
            <div className='space-y-2 rounded-lg border p-3 text-xs'>
              {steps.map((s) => (
                <div key={s.id} className='flex items-start gap-2'>
                  {s.status === 'done' ? (
                    <CheckCircle2 className='mt-0.5 h-3.5 w-3.5 shrink-0 text-green-600' />
                  ) : s.status === 'running' ? (
                    <Loader2 className='mt-0.5 h-3.5 w-3.5 shrink-0 animate-spin text-navy' />
                  ) : s.status === 'error' ? (
                    <AlertTriangle className='mt-0.5 h-3.5 w-3.5 shrink-0 text-red-600' />
                  ) : (
                    <Circle className='mt-0.5 h-3.5 w-3.5 shrink-0 text-gray-400' />
                  )}
                  <div className='min-w-0 flex-1'>
                    <p className='font-medium text-gray-900'>{s.label}</p>
                    {s.detail && (
                      <p className='truncate font-mono text-[11px] text-gray-500'>
                        {s.detail}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {errorMessage && (
            <div className='rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700'>
              {errorMessage}
            </div>
          )}

          {receipt && (
            <div className='space-y-2 rounded-lg border border-green-200 bg-green-50 p-3 text-xs text-green-900'>
              <p className='font-semibold'>
                {receipt.contractAddress
                  ? `${receipt.symbol} Issued On-Chain`
                  : `${receipt.symbol} Draft Saved`}
              </p>
              {receipt.contractAddress && (
                <a
                  href={`https://sepolia.arbiscan.io/address/${receipt.contractAddress}`}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='inline-flex items-center gap-1 font-mono underline'
                >
                  Token: {truncateAddress(receipt.contractAddress)}
                  <ExternalLink className='h-3 w-3' />
                </a>
              )}
              {receipt.navTxHash && (
                <p className='font-mono'>
                  NAV: ${receipt.navValueUsd} (
                  {truncateAddress(receipt.navTxHash)})
                </p>
              )}
              <div>
                <a
                  href={`${PUBLIC_WEB_URL}/listing/${receipt.idOrSlug}`}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='inline-flex items-center gap-1 font-medium underline'
                >
                  View public listing
                  <ExternalLink className='h-3 w-3' />
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
