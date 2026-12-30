'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { ColumnDef } from '@tanstack/react-table';
import { toast } from 'react-hot-toast';

import Button from '@/components/buttons/Button';
import { DataTable, ErrorPlaceholder } from '@/components/ui';
import { useGetPropertiesQuery } from '@/api/properties';
import { useGetSellOrdersQuery } from '@/api/sell-orders';
import { handleErrors } from '@/utils/error';

import { SellOrderForm } from './_components/SellOrderForm';
import { ConfirmSellOrderDialog } from './_components/ConfirmSellOrderDialog';
import { CancelSellOrderDialog } from './_components/CancelSellOrderDialog';
import { SellOrderList } from './_components/SellOrderList';

export default function SellOrdersPage() {
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 15,
  });
  const [selectedOrgId, setSelectedOrgId] = useState<string>('');
  const [selectedAssetToken, setSelectedAssetToken] = useState<string>('');
  const [createOpen, setCreateOpen] = useState(false);
  const [confirmOrder, setConfirmOrder] = useState<{ id: string } | null>(null);
  const [cancelOrder, setCancelOrder] = useState<{ id: string } | null>(null);

  const {
    data: propertiesRes,
    isLoading: propertiesLoading,
    isError: propertiesError,
    refetch: refetchProperties,
  } = useGetPropertiesQuery({ limit: 100 });

  const properties: any[] = propertiesRes?.data ?? [];

  const orgs = useMemo(() => {
    const orgMap = new Map<string, { id: string; name: string }>();
    properties.forEach((p) => {
      if (p.org && p.org.id && !orgMap.has(p.org.id)) {
        orgMap.set(p.org.id, { id: p.org.id, name: p.org.name || p.org.id });
      }
    });
    return Array.from(orgMap.values());
  }, [properties]);

  const assetOptions = useMemo(() => {
    if (!selectedOrgId) return [];
    return properties
      .filter(
        (p) =>
          p.orgId === selectedOrgId &&
          p.contractAddress &&
          p.status === 'APPROVED',
      )
      .map((p) => ({
        value: p.contractAddress!,
        label: `${p.name} (${p.contractAddress.slice(0, 6)}…${p.contractAddress.slice(-4)})`,
      }));
  }, [properties, selectedOrgId]);

  const canLoad = !!selectedOrgId && !!selectedAssetToken;

  const {
    data,
    isLoading,
    isError,
    error,
    isFetching,
    refetch,
  } = useGetSellOrdersQuery(
    {
      orgId: selectedOrgId,
      assetToken: selectedAssetToken,
      page: pagination.pageIndex + 1,
      pageSize: pagination.pageSize,
    },
    { skip: !canLoad },
  );

  useEffect(() => {
    if (isError) {
      handleErrors(error as any);
    }
  }, [isError, error]);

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
      header: 'Filled',
      accessorFn: (row) => row.filledAmount,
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
      header: 'Tx hash',
      accessorFn: (row: any) =>
        row.txHash ? `${row.txHash.slice(0, 10)}…` : '—',
    },
    {
      header: 'Actions',
      cell: (info: any) => {
        const order = info.row.original;
        const actions: { label: string; selectHandler(): void }[] = [];
        if (order.status === 'PENDING') {
          actions.push({
            label: 'Confirm on-chain',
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

  const handleCreateSuccess = () => {
    refetch();
    setCreateOpen(false);
  };

  return (
    <section className='h-full overflow-y-auto px-[5%] lg:px-10 xl:px-20'>
      <div className='flex justify-between items-center mb-6 mt-4 lg:mt-0'>
        <div>
          <h1 className='text-3xl font-serif tracking-tight font-bold text-gray-900'>
            Sell Orders
          </h1>
          <p className='text-sm text-gray-500'>
            Organization-admin sell orders for tokenized properties
          </p>
        </div>
        <Button
          onClick={() => setCreateOpen(true)}
          disabled={!selectedOrgId || !selectedAssetToken}
        >
          Create Sell Order
        </Button>
      </div>

      <div className='flex flex-col gap-6 w-full bg-white p-6 rounded-xl shadow-sm border'>
        <div className='mb-4'>
          <p className='font-medium'>All Sell Orders</p>
          <p className='text-xs text-gray-500'>
            List, confirm, and cancel sell orders for organization-owned properties
          </p>
        </div>

        {!canLoad ? (
          <div className='p-8 border rounded-xl text-center text-gray-500'>
            Select an organization and a tokenized property to view sell orders.
          </div>
        ) : (
          <>
            <div className='grid grid-cols-1 md:grid-cols-2 gap-6 mb-4'>
              <div>
                <label className='block text-sm font-medium mb-1'>
                  Organization
                </label>
                <select
                  value={selectedOrgId}
                  onChange={(e) => {
                    setSelectedOrgId(e.target.value);
                    setSelectedAssetToken('');
                  }}
                  className='w-full border rounded px-3 py-2 text-sm'
                >
                  <option value=''>Select organization</option>
                  {orgs.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className='block text-sm font-medium mb-1'>
                  Property / asset token
                </label>
                <select
                  value={selectedAssetToken}
                  onChange={(e) => setSelectedAssetToken(e.target.value)}
                  className='w-full border rounded px-3 py-2 text-sm'
                  disabled={!selectedOrgId}
                >
                  <option value=''>Select property</option>
                  {assetOptions.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {propertiesError && (
              <ErrorPlaceholder
                errorMessage='Error loading properties'
                retryHandler={refetchProperties}
                isLoading={propertiesLoading}
              />
            )}

            <DataTable
              data={data?.data ?? []}
              columns={columns}
              pagination={pagination}
              setPagination={setPagination}
              pageCount={data?.meta?.totalPages ?? 0}
              totalItems={data?.meta?.count ?? 0}
              isLoading={isLoading || propertiesLoading}
              isError={isError}
              isFetching={isFetching}
              errorMessage={(error as any)?.message}
              refetch={refetch}
              noDataComponent={
                <div className='p-8 text-center text-gray-500'>
                  No sell orders for this organization and property. Create one
                  to get started.
                </div>
              }
            />
          </>
        )}

        <SellOrderForm
          open={createOpen}
          onOpenChange={setCreateOpen}
          orgId={selectedOrgId}
          assetToken={selectedAssetToken}
          disabled={!selectedOrgId || !selectedAssetToken}
          onSuccess={handleCreateSuccess}
        />

        {confirmOrder && (
          <ConfirmSellOrderDialog
            open
            onOpenChange={(open) => !open && setConfirmOrder(null)}
            orgId={selectedOrgId}
            assetToken={selectedAssetToken}
            orderId={confirmOrder.id}
            onSuccess={refetch}
          />
        )}

        {cancelOrder && (
          <CancelSellOrderDialog
            open
            onOpenChange={(open) => !open && setCancelOrder(null)}
            orgId={selectedOrgId}
            assetToken={selectedAssetToken}
            orderId={cancelOrder.id}
            onSuccess={refetch}
          />
        )}
      </div>
    </section>
  );
}
