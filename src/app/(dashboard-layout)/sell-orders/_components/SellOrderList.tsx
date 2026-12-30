'use client';

import { useState } from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { toast } from 'react-hot-toast';

import Button from '@/components/buttons/Button';
import { DataTable } from '@/components/ui';
import { useGetSellOrdersQuery } from '@/api/sell-orders';
import { handleErrors } from '@/utils/error';

interface SellOrderListProps {
  orgId: string;
  assetToken: string;
}

export function SellOrderList({ orgId, assetToken }: SellOrderListProps) {
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 10,
  });
  const [confirmOrder, setConfirmOrder] = useState<{ id: string } | null>(null);
  const [cancelOrder, setCancelOrder] = useState<{ id: string } | null>(null);

  const {
    data,
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useGetSellOrdersQuery(
    { orgId, assetToken, page: pagination.pageIndex + 1, pageSize: pagination.pageSize },
    { skip: !orgId || !assetToken },
  );

  const columns: ColumnDef<any>[] = [
    {
      header: 'Order ID',
      accessorFn: (row) => row.id.slice(0, 8),
    },
    {
      header: 'Amount',
      accessorFn: (row) => row.amount,
    },
    {
      header: 'Price / unit',
      accessorFn: (row) => row.pricePerUnit,
    },
    {
      header: 'Status',
      cell: (info: any) => {
        const status = info.row.original.status;
        const badgeClass =
          status === 'OPEN'
            ? 'bg-green-100 text-green-800'
            : status === 'PARTIALLY_FILLED'
            ? 'bg-blue-100 text-blue-800'
            : status === 'FILLED'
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
      header: 'Created',
      accessorFn: (row: any) =>
        new Date(row.createdAt).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        }),
    },
    {
      header: 'Actions',
      cell: (info: any) => {
        const order = info.row.original;
        const actions: { label: string; selectHandler(): void }[] = [];
        if (order.status === 'PENDING') {
          actions.push({
            label: 'Confirm',
            selectHandler: () => setConfirmOrder({ id: order.id }),
          });
        }
        if (order.status === 'PENDING' || order.status === 'OPEN') {
          actions.push({
            label: 'Cancel',
            selectHandler: () => setCancelOrder({ id: order.id }),
          });
        }
        return (
          <div className='flex items-center gap-1'>
            {actions.map((a, i) => (
              <Button
                key={i}
                variant='outline'
                size='sm'
                onClick={a.selectHandler}
                className='px-3 py-1.5 text-xs'
              >
                {a.label}
              </Button>
            ))}
          </div>
        );
      },
    },
  ];

  return (
    <div className='w-full'>
      {isError && <div className='text-red-600 text-sm mb-2'>Error loading sell orders</div>}
      <DataTable
        data={data?.data ?? []}
        columns={columns}
        pagination={pagination}
        setPagination={setPagination}
        pageCount={data?.meta?.totalPages ?? 0}
        totalItems={data?.meta?.count ?? 0}
        isLoading={isLoading}
        isError={isError}
        isFetching={isFetching}
        refetch={refetch}
        noDataComponent={
          <div className='p-4 text-center text-gray-500 text-sm'>
            No sell orders for this property.
          </div>
        }
      />
    </div>
  );
}
