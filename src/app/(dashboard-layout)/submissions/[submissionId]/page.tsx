'use client';

import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { useGetSubmissionQuery } from '@/api/submissions';

import ReviewSubmissionForm from './_components/ReviewSubmissionForm';

export default function Page({ params }: { params: { submissionId: string } }) {
  const { submissionId } = params;

  const {
    data: res,
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useGetSubmissionQuery(submissionId);
  const submission = res?.data;

  if (isError || (!isLoading && !submission)) {
    notFound();
  }

  if (isLoading || !submission) {
    return (
      <div className='mt-8 px-[5%] sm:px-[7%]'>
        <div className='animate-pulse space-y-4'>
          <div className='h-8 w-48 bg-gray-200 rounded' />
          <div className='h-4 w-32 bg-gray-200 rounded' />
        </div>
      </div>
    );
  }

  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      EQUITY_SALE: 'Equity Sale',
      FULL_SALE: 'Full Sale',
      DEVELOPMENT: 'Development',
      DEBT_VAULT: 'Debt Vault',
    };
    return labels[type] || type;
  };

  return (
    <section className='h-full overflow-y-auto'>
      <div className='mt-8 px-[5%] sm:px-[7%] flex flex-col gap-6'>
        <div className='flex items-center gap-4'>
          <Link href='/submissions'>
            <button className='w-8 h-8 rounded-[6px] border flex items-center justify-center'>
              <ArrowLeft className='w-4 h-4' />
            </button>
          </Link>
          <h1 className='text-2xl font-serif tracking-tight font-bold text-gray-900'>
            Review Submission #{submissionId.slice(0, 8)}
          </h1>
        </div>

        {/* Submission Details Summary */}
        <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
          <div className='shadow-sm p-6 border flex flex-col gap-4 rounded-xl'>
            <h2 className='text-lg font-medium'>Submission Details</h2>
            <div className='grid grid-cols-2 gap-4 text-sm'>
              <div>
                <p className='text-gray-500'>Type</p>
                <p>{getTypeLabel(submission.type)}</p>
              </div>
              <div>
                <p className='text-gray-500'>Status</p>
                <p>{submission.status}</p>
              </div>
              <div>
                <p className='text-gray-500'>Property Type</p>
                <p>{submission.propertyType}</p>
              </div>
              <div>
                <p className='text-gray-500'>Year Built</p>
                <p>{submission.yearBuilt || 'N/A'}</p>
              </div>
              <div>
                <p className='text-gray-500'>Street Address</p>
                <p>{submission.streetAddress}</p>
              </div>
              <div>
                <p className='text-gray-500'>Postcode</p>
                <p>{submission.postcode}</p>
              </div>
              <div>
                <p className='text-gray-500'>City</p>
                <p>{submission.city}</p>
              </div>
              <div>
                <p className='text-gray-500'>State / Province</p>
                <p>{submission.stateOrProvince}</p>
              </div>
              <div>
                <p className='text-gray-500'>Country</p>
                <p>{submission.country}</p>
              </div>
              <div>
                <p className='text-gray-500'>Name</p>
                <p>{submission.name || 'N/A'}</p>
              </div>
              <div>
                <p className='text-gray-500'>Beds</p>
                <p>{submission.beds ?? 'N/A'}</p>
              </div>
              <div>
                <p className='text-gray-500'>Baths</p>
                <p>{submission.baths ?? 'N/A'}</p>
              </div>
              <div>
                <p className='text-gray-500'>Square Footage</p>
                <p>{submission.squareFt ?? 'N/A'}</p>
              </div>
              <div>
                <p className='text-gray-500'>Latitude</p>
                <p>{submission.lat ?? 'N/A'}</p>
              </div>
              <div>
                <p className='text-gray-500'>Longitude</p>
                <p>{submission.lon ?? 'N/A'}</p>
              </div>
              <div>
                <p className='text-gray-500'>Condition</p>
                <p>{submission.condition || 'N/A'}</p>
              </div>
              <div>
                <p className='text-gray-500'>Has Tenants</p>
                <p>{submission.hasTenants ? 'Yes' : 'No'}</p>
              </div>
              <div>
                <p className='text-gray-500'>Lease Status</p>
                <p>{submission.leaseStatus || 'N/A'}</p>
              </div>
              <div>
                <p className='text-gray-500'>Occupants</p>
                <p>{submission.occupants ?? 'N/A'}</p>
              </div>
              <div>
                <p className='text-gray-500'>Owner Occupied</p>
                <p>{submission.isOwnerOccupied ? 'Yes' : 'No'}</p>
              </div>
              <div>
                <p className='text-gray-500'>Development Status</p>
                <p>{submission.developmentStatus || 'N/A'}</p>
              </div>
              <div>
                <p className='text-gray-500'>Expected Completion</p>
                <p>
                  {submission.expectedCompletion
                    ? new Date(
                        submission.expectedCompletion
                      ).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })
                    : 'N/A'}
                </p>
              </div>
            </div>

            {/* Financial Parameters */}
            {(submission.askingPrice ||
              submission.targetFundingAmount ||
              submission.targetEquityPercent ||
              submission.minInvestment ||
              submission.maxInvestment ||
              submission.currentValue ||
              submission.mortgageBalance ||
              submission.ownershipPercent !== undefined) && (
              <div className='mt-4'>
                <p className='text-gray-500 text-sm font-medium mb-2'>
                  Financial Parameters
                </p>
                <div className='grid grid-cols-2 gap-4 text-sm'>
                  {(submission.askingPrice || submission.askingPrice === 0) && (
                    <div>
                      <p className='text-gray-500'>Asking Price</p>
                      <p>${submission.askingPrice.toLocaleString()}</p>
                    </div>
                  )}
                  {(submission.targetFundingAmount ||
                    submission.targetFundingAmount === 0) && (
                    <div>
                      <p className='text-gray-500'>Target Funding</p>
                      <p>${submission.targetFundingAmount.toLocaleString()}</p>
                    </div>
                  )}
                  {(submission.targetEquityPercent ||
                    submission.targetEquityPercent === 0) && (
                    <div>
                      <p className='text-gray-500'>Target Equity %</p>
                      <p>{submission.targetEquityPercent}%</p>
                    </div>
                  )}
                  {(submission.minInvestment ||
                    submission.minInvestment === 0) && (
                    <div>
                      <p className='text-gray-500'>Min Investment</p>
                      <p>${submission.minInvestment.toLocaleString()}</p>
                    </div>
                  )}
                  {(submission.maxInvestment ||
                    submission.maxInvestment === 0) && (
                    <div>
                      <p className='text-gray-500'>Max Investment</p>
                      <p>${submission.maxInvestment.toLocaleString()}</p>
                    </div>
                  )}
                  {(submission.currentValue ||
                    submission.currentValue === 0) && (
                    <div>
                      <p className='text-gray-500'>Current Value</p>
                      <p>${submission.currentValue.toLocaleString()}</p>
                    </div>
                  )}
                  {(submission.mortgageBalance ||
                    submission.mortgageBalance === 0) && (
                    <div>
                      <p className='text-gray-500'>Mortgage Balance</p>
                      <p>${submission.mortgageBalance.toLocaleString()}</p>
                    </div>
                  )}
                  {(submission.ownershipPercent ||
                    submission.ownershipPercent === 0) && (
                    <div>
                      <p className='text-gray-500'>Ownership %</p>
                      <p>{submission.ownershipPercent}%</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Additional Details */}
            {(submission.reasonForSelling || submission.timeline) && (
              <div className='mt-4'>
                <p className='text-gray-500 text-sm font-medium mb-2'>
                  Additional Details
                </p>
                <div className='space-y-2 text-sm'>
                  {submission.reasonForSelling && (
                    <div>
                      <p className='text-gray-500'>Reason for Selling</p>
                      <p>{submission.reasonForSelling}</p>
                    </div>
                  )}
                  {submission.timeline && (
                    <div>
                      <p className='text-gray-500'>Timeline</p>
                      <p>{submission.timeline}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {submission.description && (
              <div className='mt-4'>
                <p className='text-gray-500 text-sm font-medium mb-1'>
                  Description
                </p>
                <p className='text-sm'>{submission.description}</p>
              </div>
            )}

            {submission.deedUrl && (
              <div className='mt-4'>
                <p className='text-gray-500 text-sm font-medium mb-1'>
                  Deed URL
                </p>
                <a
                  href={submission.deedUrl}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='text-sm text-navy underline break-all'
                >
                  {submission.deedUrl}
                </a>
              </div>
            )}

            {submission.photoUrls && submission.photoUrls.length > 0 && (
              <div className='mt-4'>
                <p className='text-gray-500 text-sm font-medium mb-2'>Photos</p>
                <div className='grid grid-cols-2 md:grid-cols-4 gap-3'>
                  {submission.photoUrls.map((url, idx) => (
                    <img
                      key={idx}
                      src={url}
                      alt={`Submission photo ${idx + 1}`}
                      className='w-full h-20 object-cover rounded-[6px] border border-[#D6D3D1]'
                    />
                  ))}
                </div>
              </div>
            )}

            {submission.adminNotes && (
              <div className='mt-2'>
                <p className='text-gray-500 text-sm'>Admin Notes</p>
                <p className='text-sm'>{submission.adminNotes}</p>
              </div>
            )}
          </div>

          <div className='shadow-sm p-6 border flex flex-col gap-4 rounded-xl'>
            <h2 className='text-lg font-medium'>Organization</h2>
            <div className='grid grid-cols-2 gap-4 text-sm'>
              <div>
                <p className='text-gray-500'>Name</p>
                <p>{submission.org?.name || 'N/A'}</p>
              </div>
              <div>
                <p className='text-gray-500'>Status</p>
                <p>{submission.org?.status || 'N/A'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Review Form */}
        <div className='shadow-sm p-6 border flex flex-col gap-4 rounded-xl'>
          <h2 className='text-lg font-medium'>Review Decision</h2>
          <ReviewSubmissionForm submission={submission} />
        </div>
      </div>
    </section>
  );
}
