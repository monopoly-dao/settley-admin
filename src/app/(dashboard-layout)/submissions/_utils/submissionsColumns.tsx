import { ColumnDef } from '@tanstack/react-table';
import Link from 'next/link';
import { IoIosArrowRoundForward } from 'react-icons/io';

import { SubmissionResponse } from '@/api/submissions';

export const submissionsColumns: ColumnDef<SubmissionResponse>[] = [
  {
    header: 'ID',
    accessorFn: (row) => row.id.slice(0, 8),
  },
  {
    header: 'Type',
    accessorFn: (row) => row.type,
  },
  {
    header: 'Address',
    accessorFn: (row) => row.streetAddress,
  },
  {
    header: 'City',
    accessorFn: (row) => row.city,
  },
  {
    header: 'State',
    accessorFn: (row) => row.stateOrProvince,
  },
  {
    header: 'Status',
    cell: (info) => {
      const status = info.row.original.status;
      const badgeClass =
        status === 'APPROVED'
          ? 'bg-green-100 text-green-800'
          : status === 'REJECTED'
          ? 'bg-red-100 text-red-800'
          : status === 'ACTIVE'
          ? 'bg-blue-100 text-blue-800'
          : status === 'COMPLETED'
          ? 'bg-purple-100 text-purple-800'
          : status === 'CANCELLED'
          ? 'bg-gray-100 text-gray-600'
          : 'bg-yellow-100 text-yellow-800';
      return (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${badgeClass}`}>
          {status}
        </span>
      );
    },
  },
  {
    header: 'Token',
    cell: (info) => {
      const prop = info.row.original.property;
      if (!prop) return <span className='text-gray-400'>—</span>;
      if (prop.contractAddress)
        return <span className='text-green-800'>Tokenized</span>;
      if (prop.status === 'TOKENIZATION_FAILED')
        return <span className='text-orange-800'>Failed</span>;
      return <span className='text-yellow-800'>Pending</span>;
    },
  },
  {
    header: 'Submitted',
    accessorFn: (row) =>
      new Date(row.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }),
  },
  {
    header: 'Actions',
    cell: (info) => (
      <Link
        href={`/submissions/${info.row.original.id}`}
        className='text-[#231F20CC] p-0 !text-[14px] cursor-pointer flex items-center gap-2'
      >
        Review
        <IoIosArrowRoundForward />
      </Link>
    ),
  },
];
