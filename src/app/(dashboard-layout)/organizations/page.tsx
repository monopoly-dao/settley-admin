'use client';

import { Building2, CheckCircle2, Plus, Save } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';

import Button from '@/components/buttons/Button';
import { ErrorPlaceholder } from '@/components/ui';

import {
  type CreateOrganizationDto,
  useCreateOrganizationMutation,
  useGetOrganizationsQuery,
  useSetOrganizationWalletMutation,
  useVerifyOrganizationMutation,
} from '@/api/organizations';
import { handleErrors } from '@/utils/error';

export default function OrganizationsPage() {
  const {
    data: orgsRes,
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useGetOrganizationsQuery();

  const [createOrg, { isLoading: creating }] = useCreateOrganizationMutation();
  const [verifyOrg] = useVerifyOrganizationMutation();
  const [setOrgWallet] = useSetOrganizationWalletMutation();

  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [walletDrafts, setWalletDrafts] = useState<Record<string, string>>({});

  // Create SPV form state
  const [name, setName] = useState('');
  const [type, setType] = useState<CreateOrganizationDto['type']>('LLC');
  const [jurisdiction, setJurisdiction] = useState('Switzerland');
  const [walletAddress, setWalletAddress] = useState('');

  const orgs = orgsRes?.data ?? [];

  async function handleCreateOrg(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      const res = await createOrg({
        name: name.trim(),
        type,
        jurisdiction: jurisdiction.trim() || undefined,
        walletAddress: walletAddress.trim() || undefined,
        verified: true,
      }).unwrap();
      toast.success(`Created issuing organization "${res.data.name}".`);
      setName('');
      setWalletAddress('');
    } catch (err) {
      handleErrors(err);
    }
  }

  async function handleVerify(orgId: string) {
    setBusyKey(`verify:${orgId}`);
    try {
      await verifyOrg({ orgId }).unwrap();
      toast.success('Organization verified.');
    } catch (err) {
      handleErrors(err);
    } finally {
      setBusyKey(null);
    }
  }

  async function handleSaveWallet(orgId: string, currentWallet: string | null) {
    const addr = (walletDrafts[orgId] ?? currentWallet ?? '').trim();
    if (!addr) {
      toast.error('Enter a valid 0x EVM treasury wallet address.');
      return;
    }
    setBusyKey(`wallet:${orgId}`);
    try {
      await setOrgWallet({ orgId, walletAddress: addr }).unwrap();
      toast.success('Treasury wallet updated.');
    } catch (err) {
      handleErrors(err);
    } finally {
      setBusyKey(null);
    }
  }

  const inputClass =
    'w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy';

  return (
    <section className='h-full overflow-y-auto px-[5%] pb-12 lg:px-10 xl:px-20'>
      <div className='mx-auto max-w-7xl space-y-6'>
        <div className='mt-4 lg:mt-0'>
          <h1 className='font-serif text-3xl font-bold tracking-tight text-gray-900'>
            Issuing Organizations
          </h1>
          <p className='text-sm text-gray-500'>
            Manage verified SPV issuers and treasury wallets that receive minted
            ERC-20 token supply on deployment
          </p>
        </div>

        {/* Create Issuing Organization */}
        <div className='rounded-xl border bg-white p-6 shadow-sm space-y-4'>
          <div className='flex items-center gap-2'>
            <Plus className='h-4 w-4 text-gray-700' />
            <h2 className='text-base font-semibold text-gray-900'>
              Create Issuing Organization / SPV
            </h2>
          </div>

          <form
            onSubmit={handleCreateOrg}
            className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'
          >
            <div>
              <label
                htmlFor='new-org-name'
                className='mb-1 block text-xs font-medium text-gray-700'
              >
                Entity Name
              </label>
              <input
                id='new-org-name'
                placeholder='Settley Bullion AG'
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputClass}
                required
              />
            </div>

            <div>
              <label
                htmlFor='new-org-type'
                className='mb-1 block text-xs font-medium text-gray-700'
              >
                Entity Type
              </label>
              <select
                id='new-org-type'
                value={type}
                onChange={(e) =>
                  setType(e.target.value as CreateOrganizationDto['type'])
                }
                className={inputClass}
              >
                <option value='LLC'>LLC</option>
                <option value='LTD'>LTD</option>
                <option value='C_CORP'>C-Corp</option>
                <option value='OTHER'>Other / AG</option>
              </select>
            </div>

            <div>
              <label
                htmlFor='new-org-jurisdiction'
                className='mb-1 block text-xs font-medium text-gray-700'
              >
                Jurisdiction
              </label>
              <input
                id='new-org-jurisdiction'
                placeholder='Switzerland'
                value={jurisdiction}
                onChange={(e) => setJurisdiction(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor='new-org-wallet'
                className='mb-1 block text-xs font-medium text-gray-700'
              >
                Treasury Wallet (0x...)
              </label>
              <input
                id='new-org-wallet'
                placeholder='0x... receives minted supply'
                value={walletAddress}
                onChange={(e) => setWalletAddress(e.target.value)}
                className={`${inputClass} font-mono text-xs`}
              />
            </div>

            <div className='sm:col-span-2 lg:col-span-4'>
              <Button type='submit' variant='primary' size='sm' isLoading={creating}>
                <Building2 className='h-3.5 w-3.5' />
                Create Verified Issuer
              </Button>
            </div>
          </form>
        </div>

        {/* Organizations Table */}
        <div className='rounded-xl border bg-white p-6 shadow-sm space-y-4'>
          <h2 className='text-base font-semibold text-gray-900'>
            Issuing Organizations ({orgs.length})
          </h2>

          {isError ? (
            <ErrorPlaceholder
              errorMessage='Error loading organizations'
              retryHandler={refetch}
              isLoading={isFetching}
            />
          ) : isLoading ? (
            <p className='py-8 text-center text-sm text-gray-500'>
              Loading organizations…
            </p>
          ) : orgs.length === 0 ? (
            <p className='py-8 text-center text-sm text-gray-500'>
              No issuing organizations yet. Create one above to begin issuing
              tokenized bullion.
            </p>
          ) : (
            <div className='overflow-x-auto'>
              <table className='w-full text-left text-sm'>
                <thead>
                  <tr className='border-b text-xs uppercase tracking-wider text-gray-500'>
                    <th className='py-3 pr-4 font-medium'>Organization</th>
                    <th className='py-3 pr-4 font-medium'>Status</th>
                    <th className='py-3 pr-4 font-medium'>
                      Treasury Wallet (receives deployed supply)
                    </th>
                    <th className='py-3 text-right font-medium'>Verification</th>
                  </tr>
                </thead>
                <tbody className='divide-y'>
                  {orgs.map((org) => {
                    const draft =
                      walletDrafts[org.id] ?? org.walletAddress ?? '';
                    return (
                      <tr key={org.id} className='align-middle'>
                        <td className='py-3.5 pr-4'>
                          <p className='font-medium text-gray-900'>{org.name}</p>
                          <p className='text-xs text-gray-500'>
                            {org.type}
                            {org.jurisdiction ? ` · ${org.jurisdiction}` : ''}
                          </p>
                        </td>

                        <td className='py-3.5 pr-4'>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                              org.status === 'VERIFIED'
                                ? 'bg-green-100 text-green-800'
                                : 'bg-gray-100 text-gray-700'
                            }`}
                          >
                            {org.status}
                          </span>
                        </td>

                        <td className='py-3.5 pr-4'>
                          <div className='flex max-w-md items-center gap-2'>
                            <input
                              value={draft}
                              onChange={(e) =>
                                setWalletDrafts((prev) => ({
                                  ...prev,
                                  [org.id]: e.target.value,
                                }))
                              }
                              placeholder='0x... treasury wallet'
                              className='w-full rounded-md border border-gray-300 px-2.5 py-1.5 font-mono text-xs'
                            />
                            <Button
                              size='sm'
                              variant='outline'
                              isLoading={busyKey === `wallet:${org.id}`}
                              disabled={busyKey !== null}
                              onClick={() =>
                                handleSaveWallet(org.id, org.walletAddress)
                              }
                            >
                              <Save className='h-3.5 w-3.5' />
                            </Button>
                          </div>
                        </td>

                        <td className='py-3.5 text-right'>
                          {org.status === 'VERIFIED' ? (
                            <span className='inline-flex items-center gap-1 text-xs font-medium text-green-600'>
                              <CheckCircle2 className='h-3.5 w-3.5' />
                              Verified
                            </span>
                          ) : (
                            <Button
                              size='sm'
                              variant='outline'
                              isLoading={busyKey === `verify:${org.id}`}
                              disabled={busyKey !== null}
                              onClick={() => handleVerify(org.id)}
                            >
                              Verify
                            </Button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
