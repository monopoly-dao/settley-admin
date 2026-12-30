import { ColumnDef } from '@tanstack/react-table';
import moment from 'moment';
import Link from 'next/link';
import { IoIosArrowRoundForward } from 'react-icons/io';

import { UserResponse } from '@/api/users/users-type.server';

type Holding = NonNullable<UserResponse['holdings']>[number];

export const holdingsColumns: ColumnDef<Holding>[] = [
  {
    header: 'Name',
    accessorKey: 'property.name',
    enableSorting: true,
    sortingFn: 'alphanumeric',
  },

  {
    header: 'Ticker',
    accessorKey: 'property.symbol',
  },

  {
    header: 'Contract Address',
    cell: (info) => info.getValue(),
    accessorFn: (row) =>
      row.property.contractAddress ? (
        <Link
          href={`https://basescan.org/address/${row.property.contractAddress}`}
          target='_blank'
          className='underline'
        >
          {row.property.contractAddress.slice(0, 6)}...
          {row.property.contractAddress.slice(-3)}
        </Link>
      ) : (
        <span className='text-gray-400'>Pending</span>
      ),
  },

  {
    header: 'No of Units Held',
    accessorKey: 'units',
  },

  {
    header: 'Actions',
    cell: (info) => info.getValue(),
    accessorFn: (row) => (
      <Link
        href={`/properties/${row.property.id}`}
        className='text-[#231F20CC] p-0 !text-[14px] cursor-pointer flex items-center gap-2'
      >
        View
        <IoIosArrowRoundForward />
      </Link>
    ),
  },
];

export const transactionsColumns: ColumnDef<any>[] = [
  {
    header: 'Transaction ID',
    accessorKey: 'id',
  },

  {
    header: 'Property Name',
    accessorKey: 'property.name',
  },

  {
    header: 'Ticker',
    accessorKey: 'property.symbol',
  },

  {
    header: 'Amount',
    cell: (info) => info.getValue(),
    accessorFn: (row) => <p>${row.amount}</p>,
  },

  {
    header: 'Tx Hash',
    cell: (info) => info.getValue(),
    accessorFn: (row) => (
      <Link
        href={`https://basescan.org/tx/${row.txHash}`}
        target='_blank'
        className='underline'
      >
        {row.txHash.slice(0, 6)}...
        {row.txHash.slice(-3)}
      </Link>
    ),
  },

  {
    header: 'Date',
    cell: (info) => info.getValue(),
    accessorFn: (row) => (
      <p>{moment(row.created_at || row.createdAt).format('DD MMM, YYYY - HH:MM A')}</p>
    ),
  },

  {
    header: 'Actions',
    cell: (info) => info.getValue(),
    accessorFn: (row) => (
      <Link
        href={`/properties/${row.property.id}`}
        className='text-[#231F20CC] p-0 !text-[14px] cursor-pointer flex items-center gap-2'
      >
        View
        <IoIosArrowRoundForward />
      </Link>
    ),
  },
];
