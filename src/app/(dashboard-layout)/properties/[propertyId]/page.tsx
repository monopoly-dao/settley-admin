'use client';

import { ArrowLeft } from 'lucide-react';
import {
  Building,
  Calendar,
  Copy,
  DollarSign,
  MapPin,
  Phone,
  Shield,
  TrendingUp,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { FaUmbrellaBeach } from 'react-icons/fa6';
import { MdPool } from 'react-icons/md';
import { FiX, FiFileText } from 'react-icons/fi';

import { cn } from '@/lib/utils';

import LoadingText from '@/components/LoadingText';
import Skeleton from '@/components/Skeleton';
import Tooltip from '@/components/Tooltip';
import Button from '@/components/buttons/Button';
import { DataTable, ErrorPlaceholder } from '@/components/ui';

import { useGetPropertyQuery, useReviewPropertyMutation } from '@/api/properties';
import { useGetSellOrdersQuery } from '@/api/sell-orders';
import ListingImage from '@/app/(grouped-layout)/listing/_components/ListingImage';
import { handleErrors } from '@/utils/error';
import { formatAmount, getFirstPhotoUrl } from '@/utils/utils';
import { SellOrderList } from '@/app/(dashboard-layout)/sell-orders/_components/SellOrderList';

import {
  propertyDocumentsColumns,
} from '../_utils/propertiesColumns';
import { StatCard } from '../../_components/DashboardCards';

export default function Page() {
  const { propertyId } = useParams();
  const router = useRouter();
  const [view, setView] = useState('Overview');
  const [showSubmission, setShowSubmission] = useState(false);

  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 15,
  });

  const {
    data: res,
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useGetPropertyQuery(propertyId as string);
  const property = res?.data;

  const [reviewProperty, { isLoading: isReviewing }] = useReviewPropertyMutation();

  const handleRetryTokenization = async () => {
    try {
      await reviewProperty({
        propertyId: property?.id || '',
        status: 'approved',
        notes: 'Retrying tokenization',
      }).unwrap();
      toast.success('Tokenization successful');
      refetch();
    } catch (e) {
      handleErrors(e);
    }
  };

  const views = ['Overview', 'Documents'];

  const STATS_DATA = [
    {
      title: 'Total Value',
      value: formatAmount(property?.totalUnits, '$') || '',
      subtext: '$1 per token',
      icon: DollarSign,
      color: 'bg-blue-500',
    },
    {
      title: 'Funding Status',
      value: property
        ? `${
            Number(property.totalUnits) > 0
              ? ((Number(property.totalUnits) - Number(property.unitsAvailable)) /
                  Number(property.totalUnits)) *
                100
              : 0
          }%`
        : '',
      subtext: '',
      icon: Building,
      color: 'bg-green-500',
    },
    {
      title: 'Token Holders',
      value: '0',
      subtext: '',
      icon: Users,
      color: 'bg-yellow-500',
    },
    {
      title: 'SPV Status',
      value: property?.status === 'APPROVED' ? 'Tokenized' : 'Pending',
      subtext: property?.name || '',
      icon: TrendingUp,
      color: 'bg-red-500',
    },
  ];

  const documentsData = [
    {
      name: `${property?.name || 'Property'} Deed`,
      type: 'Deed',
      url: `/deed/${property?.id}`,
    },
  ];

  const truncateAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(property?.contractAddress || '');
      toast.success('Address succesfully copied!');
    } catch (e) {
      handleErrors(e);
    }
  }

  if (isError)
    return (
      <ErrorPlaceholder
        errorMessage='Error Fetching Property'
        retryHandler={refetch}
        isLoading={isFetching}
      />
    );

  return (
    <div className='h-full overflow-y-auto'>
      <div className='mt-8 sm:mb-32 px-[5%] sm:px-[7%] flex flex-col gap-4'>
        <div className='flex items-center gap-4'>
          <button
            onClick={() => router.back()}
            className='w-8 h-8 rounded-[6px] border flex items-center justify-center'
          >
            <ArrowLeft className='w-4 h-4' />
          </button>
          <div>
            <h1 className='font-bold text-2xl font-serif tracking-tight'>
              <LoadingText
                isLoading={isLoading}
                value={property?.name}
              />
            </h1>
            <div className='flex items-center gap-2 text-sm mt-1 text-gray-500'>
              <MapPin className='h-4 w-4' />
              <span>
                {' '}
                {property?.streetAddress}
                {property?.city ? `, ${property.city}` : ''}
                {property?.stateOrProvince
                  ? `, ${property.stateOrProvince}`
                  : ''}
              </span>
            </div>
          </div>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-10'>
          {isLoading &&
            Array(4)
              .fill('')
              .map((_, idx) => (
                <Skeleton key={idx} className='h-[141px] w-full' />
              ))}

          {!isLoading &&
            STATS_DATA.map((stat, index) => (
              <StatCard key={index} {...stat} />
            ))}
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
          <div className='grid gap-6 md:grid-cols-2'>
            <div className='shadow-sm p-6 border flex flex-col gap-6 rounded-xl'>
              <div className='flex flex-col gap-2'>
                <p>Property Details</p>
                <p className='text-sm text-gray-500'>
                  Operational and physical details of the asset
                </p>
              </div>

              <div className='space-y-4'>
                <div className='grid grid-cols-2 gap-4 text-sm'>
                  <div className='space-y-1'>
                    <p className='text-gray-500 text-sm font-medium'>
                      Acquisition Date
                    </p>
                    <div className='flex items-center gap-2'>
                      <Calendar className='text-gray-500 h-4 w-4' />
                      <p>{new Date(property?.createdAt || '').toLocaleDateString()}</p>
                    </div>
                  </div>

                  <div className='space-y-1'>
                    <p className='text-gray-500 text-sm font-medium'>
                      Operational Contact
                    </p>
                    <div className='flex items-center gap-2'>
                      <Phone className='text-gray-500 h-4 w-4' />
                      <p>+43 1 234 5678</p>
                    </div>
                  </div>

                  <div className='space-y-1 col-span-2'>
                    <p className='text-gray-500 text-sm font-medium'>
                      Description
                    </p>
                    <p className='text-gray-500 text-sm'>
                      {property?.description}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className='shadow-sm p-6 border flex flex-col gap-6 rounded-xl'>
              <div className='flex flex-col gap-2'>
                <p>SPV & Custody</p>
                <p className='text-sm text-gray-500'>
                  Legal structure and deed custody information
                </p>
              </div>

              <div className='space-y-1'>
                <p className='text-gray-500 text-sm font-medium'>SPV Name</p>
                <div className='flex items-center gap-2'>
                  <p>{property?.org?.name || 'N/A'}</p>
                </div>
              </div>

              <div className='space-y-1'>
                <p className='text-gray-500 text-sm font-medium'>
                  Deed Custody
                </p>
                <div className='flex items-center gap-2'>
                  <Shield className='text-gray-500 h-4 w-4' />
                  <p>
                    {property?.deedUrl
                      ? 'Deed on file'
                      : 'Vienna Notary Services GmbH'}
                  </p>
                </div>
              </div>

              <div className='space-y-4'>
                <div>
                  <p className='text-sm text-gray-500 mb-1'>
                    Contract Address
                  </p>
                  <div className='flex items-center justify-between rounded-md bg-gray-200 font-mono border p-2'>
                    {truncateAddress(property?.contractAddress || '')}
                    <button onClick={copyAddress}>
                      <Copy className='w-4 h-4' />
                    </button>
                  </div>
                </div>

                {property?.status === 'TOKENIZATION_FAILED' && (
                  <div
                    className='p-3 bg-orange-50 border border-orange-200 rounded-md'
                    style={{ marginTop: '0.5rem' }}
                  >
                    <p className='text-sm text-orange-800 mb-2'>
                      Tokenization failed. Please review the error and try again.
                    </p>
                    <Button
                      variant='primary'
                      size='sm'
                      isLoading={isReviewing}
                      onClick={handleRetryTokenization}
                    >
                      Retry Tokenization
                    </Button>
                  </div>
                )}
                {property?.submission && (
                  <div className='space-y-1'>
                    <button
                      type='button'
                      onClick={() => setShowSubmission(true)}
                      className='flex items-center gap-2 text-navy hover:text-navy/80 transition-colors w-fit'
                    >
                      <FiFileText className='w-5 h-5' />
                      <span className='font-medium text-sm'>View Submission Details</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {view === 'Documents' && (
          <>
            <div className='lg:col-span-2 flex flex-col gap-6 w-full bg-white p-6 rounded-xl shadow-sm border'>
              <div className='mb-4'>
                <p className='font-medium'>Property Documents</p>
                <p className='text-xs text-gray-500'>
                  Legal and operational documents for this asset.
                </p>
              </div>

              <DataTable
                data={documentsData}
                columns={propertyDocumentsColumns}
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

        {/* Sell Orders Section */}
        {property?.orgId && property?.contractAddress && property.status === 'APPROVED' && (
          <div className='lg:col-span-2 flex flex-col gap-6 w-full bg-white p-6 rounded-xl shadow-sm border mt-8'>
            <div className='mb-4'>
              <p className='font-medium'>Sell Orders</p>
              <p className='text-xs text-gray-500'>
                Sell orders for {property.contractAddress} (org {property.orgId})
              </p>
            </div>
            <SellOrderList
              orgId={property.orgId}
              assetToken={property.contractAddress}
            />
          </div>
        )}

        {/* Photos Gallery */}
        <div className='grid mt-8 grid-cols-1 sm:grid-cols-3 gap-4'>
          {property?.photos?.[0] && (
            <div className='col-span-2 row-span-2'>
              <ListingImage
                src={getFirstPhotoUrl(property.photos)}
                alt={property.name || ''}
              />
            </div>
          )}
          {property?.photos?.slice(1).map((photo) => (
            <div key={photo.id} className='col-span-1 row-span-1'>
              <ListingImage src={photo.url} alt='photo' />
            </div>
          ))}
        </div>

        {property?.submission && (
        <div
          className={`fixed inset-0 bg-black/50 flex items-center justify-center z-50 ${
            showSubmission ? 'block' : 'hidden'
          }`}
          onClick={() => setShowSubmission(false)}
        >
          <div
            className='bg-white rounded-[8px] max-w-4xl w-[90vw] max-h-[85vh] overflow-y-auto'
            onClick={(e) => e.stopPropagation()}
          >
            <div className='flex items-center justify-between p-6 border-b border-[#D6D3D1]'>
              <h2 className='text-xl font-medium text-[#1C1917]'>
                Submission Details
              </h2>
              <button
                type='button'
                onClick={() => setShowSubmission(false)}
                className='w-6 h-6 rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-100'
              >
                <FiX className='w-4 h-4' />
              </button>
            </div>
            <div className='p-6 space-y-6'>
              <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                <div>
                  <p className='text-sm font-medium text-[#57534E]'>
                    Submission ID
                  </p>
                  <p className='text-sm text-[#1C1917]'>{property.submission.id}</p>
                </div>
                <div>
                  <p className='text-sm font-medium text-[#57534E]'>Status</p>
                  <p className='text-sm text-[#1C1917]'>{property.submission.status}</p>
                </div>
                <div>
                  <p className='text-sm font-medium text-[#57534E]'>Type</p>
                  <p className='text-sm text-[#1C1917]'>{property.submission.type}</p>
                </div>
                <div>
                  <p className='text-sm font-medium text-[#57534E]'>
                    Property Type
                  </p>
                  <p className='text-sm text-[#1C1917]'>
                    {property.submission.propertyType}
                  </p>
                </div>
                <div className='md:col-span-2'>
                  <p className='text-sm font-medium text-[#57534E]'>Address</p>
                  <p className='text-sm text-[#1C1917]'>
                    {property.submission.streetAddress}, {property.submission.city},{' '}
                    {property.submission.stateOrProvince} {property.submission.postcode},{' '}
                    {property.submission.country}
                  </p>
                </div>
                {property.submission.name && (
                  <div>
                    <p className='text-sm font-medium text-[#57534E]'>Name</p>
                    <p className='text-sm text-[#1C1917]'>{property.submission.name}</p>
                  </div>
                )}
                {property.submission.beds != null && (
                  <div>
                    <p className='text-sm font-medium text-[#57534E]'>Beds</p>
                    <p className='text-sm text-[#1C1917]'>{property.submission.beds}</p>
                  </div>
                )}
                {property.submission.baths != null && (
                  <div>
                    <p className='text-sm font-medium text-[#57534E]'>
                      Baths
                    </p>
                    <p className='text-sm text-[#1C1917]'>{property.submission.baths}</p>
                  </div>
                )}
                {property.submission.squareFt != null && (
                  <div>
                    <p className='text-sm font-medium text-[#57534E]'>
                      Square Footage
                    </p>
                    <p className='text-sm text-[#1C1917]'>
                      {property.submission.squareFt} sqft
                    </p>
                  </div>
                )}
                {property.submission.yearBuilt != null && (
                  <div>
                    <p className='text-sm font-medium text-[#57534E]'>
                      Year Built
                    </p>
                    <p className='text-sm text-[#1C1917]'>
                      {property.submission.yearBuilt}
                    </p>
                  </div>
                )}
                {property.submission.description && (
                  <div className='md:col-span-2'>
                    <p className='text-sm font-medium text-[#57534E]'>
                      Description
                    </p>
                    <p className='text-sm text-[#1C1917]'>
                      {property.submission.description}
                    </p>
                  </div>
                )}
                {property.submission.deedUrl && (
                  <div className='md:col-span-2'>
                    <p className='text-sm font-medium text-[#57534E]'>
                      Deed URL
                    </p>
                    <a
                      href={property.submission.deedUrl}
                      target='_blank'
                      rel='noopener noreferrer'
                      className='text-sm text-navy underline break-all'
                    >
                      {property.submission.deedUrl}
                    </a>
                  </div>
                )}
              </div>

              {property.submission.photoUrls && property.submission.photoUrls.length > 0 && (
                <div>
                  <p className='text-sm font-medium text-[#57534E] mb-2'>
                    Photos
                  </p>
                  <div className='grid grid-cols-2 md:grid-cols-4 gap-4'>
                    {property.submission.photoUrls.map((url) => (
                      <img
                        key={url}
                        src={url}
                        alt='Submission photo'
                        className='w-full h-24 object-cover rounded-[6px] border border-[#D6D3D1]'
                      />
                    ))}
                  </div>
                </div>
              )}

              {property.submission.adminNotes && (
                <div>
                  <p className='text-sm font-medium text-[#57534E]'>
                    Admin Notes
                  </p>
                  <p className='text-sm text-[#1C1917]'>{property.submission.adminNotes}</p>
                </div>
              )}

              <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                {property.submission.targetFundingAmount != null && (
                  <div>
                    <p className='text-sm font-medium text-[#57534E]'>
                      Target Funding
                    </p>
                    <p className='text-sm text-[#1C1917]'>
                      ${property.submission.targetFundingAmount} USDC
                    </p>
                  </div>
                )}
                {property.submission.targetEquityPercent != null && (
                  <div>
                    <p className='text-sm font-medium text-[#57534E]'>
                      Equity %
                    </p>
                    <p className='text-sm text-[#1C1917]'>
                      {property.submission.targetEquityPercent}%
                    </p>
                  </div>
                )}
                {property.submission.askingPrice != null && (
                  <div>
                    <p className='text-sm font-medium text-[#57534E]'>
                      Asking Price
                    </p>
                    <p className='text-sm text-[#1C1917]'>
                      ${property.submission.askingPrice} USDC
                    </p>
                  </div>
                )}
                {property.submission.currentValue != null && (
                  <div>
                    <p className='text-sm font-medium text-[#57534E]'>
                      Current Value
                    </p>
                    <p className='text-sm text-[#1C1917]'>
                      ${property.submission.currentValue} USDC
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className='mt-12 mb-16 flex flex-col-reverse sm:flex-row w-full justify-between gap-5'>
          <div className='w-full sm:w-3/5 flex flex-col gap-7'>
            <div>
              <p className='text-3xl font-medium'>
                <LoadingText
                  isLoading={isLoading}
                  value={property?.name}
                />
              </p>
              <div className='flex items-center gap-4 mt-2 text-navy'>
                <div className='flex items-center gap-1'>
                  <p>
                    <LoadingText isLoading={isLoading} className='w-10' value={property?.beds?.toString() || '0'} />{' '}
                    Beds
                  </p>
                </div>
                <div className='flex items-center gap-1'>
                  <p>
                    <LoadingText isLoading={isLoading} className='w-10' value={property?.baths?.toString() || '0'} />{' '}
                    Baths
                  </p>
                </div>
                <div className='flex items-center gap-1'>
                  <p>
                    <LoadingText
                      isLoading={isLoading}
                      className='w-10'
                      value={formatAmount(property?.squareFt?.toString() || undefined)}
                    />{' '}
                    sqft
                  </p>
                </div>
              </div>
              <p className='mt-7 w-4/5'>
                <LoadingText
                  isLoading={isLoading}
                  className='w-full h-[80px]'
                  value={property?.description}
                />
              </p>
            </div>
            <div className='h-[1px] w-full bg-medium-grey' />
            <div className='flex flex-col gap-4'>
              <p className='font-medium text-xl'>Asset Symbol</p>
              <p className='font-medium text-[green]/60'>
                $
                <LoadingText
                  isLoading={isLoading}
                  className='w-10'
                  value={property?.symbol}
                />
              </p>
            </div>
            <div className='h-[1px] w-full bg-medium-grey' />
            <div className='flex flex-col gap-4'>
              <p className='font-medium text-xl flex items-center gap-2'>
                Property Title Deed
                <Tooltip caption='Click on View Title Deed to generate and download the deed document for this property.' />
              </p>
              <Link
                className='underline w-fit'
                href={`/deed/${property?.id}`}
                target='_blank'
              >
                View Title Deed
              </Link>
            </div>
            <div className='h-[1px] w-full bg-medium-grey' />
            <div className='flex flex-col gap-4'>
              <p className='font-medium text-xl flex items-center gap-2'>
                Contract Address
                <Tooltip caption='You can follow the link to view this property on the basescan blockchain explorer.' />
              </p>
              <Link
                href={`https://basescan.org/address/${property?.contractAddress || ''}`}
                target='_blank'
                className='text-[blue] underline break-words'
              >
                <LoadingText
                  isLoading={isLoading}
                  className='w-10'
                  value={property?.contractAddress || ''}
                />
              </Link>
            </div>
            <div className='h-[1px] w-full bg-medium-grey' />
            <div className='flex flex-col gap-4'>
              <p className='font-medium text-xl'>Features</p>
              <div className='flex items-center gap-10 mt-2 text-lg text-navy'>
                <div className='flex items-center gap-1'>
                  <MdPool />
                  <p>Pool</p>
                </div>
                <div className='flex items-center gap-1'>
                  <MdPool />
                  <p>Ocean view</p>
                </div>
                <div className='flex items-center gap-1'>
                  <FaUmbrellaBeach />
                  <p>Deck</p>
                </div>
              </div>
            </div>
          </div>
          <div className='flex flex-col gap-2 w-full sm:w-2/5 lg:w-1/4'>
            <p className='text-3xl'>$1</p>
            <div className='text-sm'>
              {property?.unitsAvailable ? formatAmount(property.unitsAvailable) : '0'} Units left.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
