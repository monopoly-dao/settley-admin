import { ColumnDef } from '@tanstack/react-table';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { IoIosArrowRoundForward } from 'react-icons/io';
import { IoCopyOutline } from 'react-icons/io5';

import { UserResponse } from '@/api/users/users-type.server';
import { handleErrors } from '@/utils/error';

async function copyAddress(address: string) {
  try {
    await navigator.clipboard.writeText(address);
    toast.success('Address successfully copied!');
  } catch (e) {
    handleErrors(e);
  }
}

export const usersColumns: ColumnDef<UserResponse>[] = [
  {
    header: 'Name',
    accessorFn: (row) => `${row.firstName} ${row.lastName}`,
  },

  {
    header: 'Email',
    accessorKey: 'email',
  },

  {
    header: 'Role',
    accessorFn: (row) => row.role,
    cell: (info) => (
      <span
        className={`px-2 py-1 rounded-full text-xs font-medium ${
          info.getValue() === 'ADMIN'
            ? 'bg-purple-100 text-purple-800'
            : 'bg-gray-100 text-gray-800'
        }`}
      >
        {info.getValue() as string}
      </span>
    ),
  },

  {
    header: 'Wallet Address',
    cell: (info) => {
      const row = info.row.original;
      const address = row.walletAddress;
      return address ? (
        <div
          className='flex items-center cursor-pointer gap-5'
          onClick={() => copyAddress(address)}
        >
          <p>
            {address.slice(0, 8)}...{address.slice(-3)}
          </p>
          <IoCopyOutline />
        </div>
      ) : (
        <span className='text-gray-400'>No wallet</span>
      );
    },
  },

  {
    header: 'Wallet Status',
    accessorKey: 'walletStatus',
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
