'use client';

import { useState } from 'react';
import Link from 'next/link';

import Button from '@/components/buttons/Button';
import { DataTable, ErrorPlaceholder } from '@/components/ui';

import { useGetSubmissionsQuery } from '@/api/submissions';

import { submissionsColumns } from './_utils/submissionsColumns';

export default function Page() {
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
  } = useGetSubmissionsQuery({
    limit: pagination.pageSize,
    page: pagination.pageIndex + 1,
  });

  return (
    <section className='h-full overflow-y-auto px-[5%] lg:px-10 xl:px-20'>
      <div className='flex justify-between items-center mb-6 mt-4 lg:mt-0'>
        <h1 className='text-3xl font-serif tracking-tight font-bold text-gray-900'>
          Submissions
        </h1>
        <Link href='/submissions/create'>
          <Button variant='primary' size='sm'>
            Create Submission
          </Button>
        </Link>
      </div>

      <div className='flex flex-col gap-6 w-full bg-white p-6 rounded-xl shadow-sm border'>
        <div className='mb-4'>
          <p className='font-medium'>All Submissions</p>
          <p className='text-xs text-gray-500'>
            Review and manage property submissions from users
          </p>
        </div>

        {isError && (
          <ErrorPlaceholder
            errorMessage='Error fetching submissions'
            retryHandler={refetch}
            isLoading={isFetching}
          />
        )}

        <DataTable
          data={res?.data || []}
          columns={submissionsColumns}
          pagination={pagination}
          setPagination={setPagination}
          pageCount={res?.meta?.totalPages || 1}
          totalItems={res?.meta?.count || 0}
          isLoading={isLoading}
          isError={isError}
          isFetching={isFetching}
          refetch={refetch}
        />
      </div>
    </section>
  );
}
