import { ColumnDef } from '@tanstack/react-table';
import Link from 'next/link';
import { IoIosArrowRoundForward } from 'react-icons/io';

import { Property } from '@/api/properties/propertiesApiTypes';

export const propertiesColumns: ColumnDef<Property>[] = [
  {
    header: 'Name',
    accessorKey: 'name',
    enableSorting: true,
    sortingFn: 'alphanumeric',
  },

  {
    header: 'Ticker',
    accessorKey: 'symbol',
  },

  {
    header: 'Address',
    accessorKey: 'streetAddress',
  },

  {
    header: 'State/Province',
    accessorFn: (row) => row.stateOrProvince || '-',
  },

  {
    header: 'Country',
    accessorFn: (row) => row.country || '-',
  },

  {
    header: 'Contract Address',
    cell: (info) => info.getValue(),
    accessorFn: (row) =>
      row.contractAddress ? (
        <Link
          href={`https://basescan.org/address/${row.contractAddress}`}
          target='_blank'
          className='underline'
        >
          {row.contractAddress.slice(0, 6)}...{row.contractAddress.slice(-3)}
        </Link>
      ) : row.status === 'TOKENIZATION_FAILED' ? (
        <span className='text-orange-500'>Tokenization Failed</span>
      ) : (
        <span className='text-gray-400'>Pending Token</span>
      ),
  },

  {
    header: 'Total Tokens',
    accessorFn: (row) => Number(row.totalUnits).toLocaleString(),
  },

  {
    header: 'Tokens Sold',
    accessorFn: (row) => {
      const sold = Number(row.totalUnits) - Number(row.unitsAvailable);
      return sold.toLocaleString();
    },
  },

  {
    header: 'Tokens Left',
    accessorFn: (row) => Number(row.unitsAvailable).toLocaleString(),
  },

  {
    header: 'Status',
    accessorFn: (row) => (
      <span
        className={`px-2 py-1 rounded-full text-xs font-medium ${
          row.status === 'APPROVED'
            ? 'bg-green-100 text-green-800'
            : row.status === 'REJECTED'
            ? 'bg-red-100 text-red-800'
            : row.status === 'TOKENIZATION_FAILED'
            ? 'bg-orange-100 text-orange-800'
            : 'bg-yellow-100 text-yellow-800'
        }`}
      >
        {row.status}
      </span>
    ),
  },

  {
    header: '% Funded',
    cell: (info) => info.getValue(),
    accessorFn: (row) => {
      const total = Number(row.totalUnits);
      const sold = Number(row.totalUnits) - Number(row.unitsAvailable);
      const pct = total > 0 ? (sold / total) * 100 : 0;
      return (
        <div className='h-2 bg-gray-200 w-[96px] rounded-full overflow-hidden'>
          <div
            className='h-full bg-navy rounded-full'
            style={{ width: `${pct}%` }}
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
          />
        </div>
      );
    },
  },

  {
    header: 'Actions',
    cell: (info) => info.getValue(),
    accessorFn: (row) => (
      <Link
        href={`/properties/${row.id}`}
        className='text-[#231F20CC] p-0 !text-[14px] cursor-pointer flex items-center gap-2'
      >
        View More
        <IoIosArrowRoundForward />
      </Link>
    ),
  },
];

export const propertyOwnersColumns: ColumnDef<any>[] = [
  {
    header: 'User ID',
    accessorKey: 'id',
  },
  {
    header: 'Wallet Address',
    cell: (info) => info.getValue(),
    accessorFn: (row) => row.walletAddress || '-',
  },
  {
    header: 'Actions',
    cell: (info) => info.getValue(),
    accessorFn: (row) => (
      <Link
        href={`/users/${row.id}`}
        className='text-[#231F20CC] p-0 !text-[14px] cursor-pointer flex items-center gap-2'
      >
        View More
        <IoIosArrowRoundForward />
      </Link>
    ),
  },
];

export const propertyDocumentsColumns: ColumnDef<{
  name: string;
  type: string;
  url: string;
}>[] = [
  {
    header: 'Document Name',
    cell: (info) => info.getValue(),
    accessorFn: (row) => (
      <div className='flex items-center gap-2'>
        <FileText className='w-4 h-4' />
        {row.name}
      </div>
    ),
  },
  {
    header: 'Type',
    accessorKey: 'type',
  },
  {
    header: 'Actions',
    cell: (info) => info.getValue(),
    accessorFn: (row) => (
      <Link href={row.url} target='_blank'>
        <Download className='w-4 h-4' />
      </Link>
    ),
  },
];

import { FileText, Download } from 'lucide-react';
