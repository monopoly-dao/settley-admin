'use client';

import { useState } from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import toast from 'react-hot-toast';

import Modal from '@/components/modal';
import Button from '@/components/buttons/Button';
import { Input } from '@/components/input';
import {
  useCreateSellOrderMutation,
  useConfirmSellOrderMutation,
} from '@/api/sell-orders';
import { handleErrors } from '@/utils/error';

interface SellOrderFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  orgId: string;
  assetToken: string;
  onSuccess?: () => void;
  disabled?: boolean;
}

const validationSchema = yup.object({
  amount: yup
    .string()
    .required('Amount is required')
    .matches(/^\d+(\.\d+)?$/, 'Enter a valid amount'),
  pricePerUnit: yup
    .string()
    .required('Price per unit is required')
    .matches(/^\d+(\.\d+)?$/, 'Enter a valid price per unit'),
  expiresAt: yup.number().min(0).default(0),
});

export function SellOrderForm({
  open,
  onOpenChange,
  orgId,
  assetToken,
  onSuccess,
  disabled,
}: SellOrderFormProps) {
  const [txRequest, setTxRequest] = useState<{
    to: string;
    data: string;
    value: number;
    from: string;
    chainId: number;
  } | null>(null);
  const [txHash, setTxHash] = useState('');
  const [orderId, setOrderId] = useState('');
  const [signing, setSigning] = useState(false);

  const [createSellOrder] = useCreateSellOrderMutation();
  const [confirmSellOrder] = useConfirmSellOrderMutation();

  const formik = useFormik({
    initialValues: { amount: '', pricePerUnit: '', expiresAt: 0 },
    validationSchema,
    onSubmit: async (values) => {
      try {
        const result = await createSellOrder({
          orgId,
          assetToken,
          dto: {
            amount: values.amount,
            pricePerUnit: values.pricePerUnit,
            expiresAt: values.expiresAt || 0,
          },
        }).unwrap();

        const payload: any = result?.data;
        setOrderId(payload?.orderId ?? '');
        setTxRequest(payload?.txRequest ?? null);
        setTxHash('');
        toast.success(
          'Sell order created (PENDING). Sign the transaction with MetaMask, then confirm on-chain.',
        );
      } catch (err) {
        handleErrors(err);
      }
    },
  });

  const connectAndSign = async () => {
    if (!txRequest) return;
    if (typeof window === 'undefined' || !(window as any).ethereum) {
      toast.error('MetaMask is not installed');
      return;
    }
    setSigning(true);
    try {
      const { BrowserProvider } = await import('ethers');
      const provider = new BrowserProvider((window as any).ethereum);
      const signer = await provider.getSigner();
      const connected = await signer.getAddress();

      if (connected.toLowerCase() !== txRequest.from.toLowerCase()) {
        toast.error(
          `Connect the org wallet: ${txRequest.from}. Connected: ${connected}`,
        );
        return;
      }

      const tx = await signer.sendTransaction({
        to: txRequest.to,
        data: txRequest.data,
        value: BigInt(txRequest.value ?? 0),
      });
      setTxHash(tx.hash);
      toast.success('Transaction submitted. Confirm the sell order on-chain.');
    } catch (err) {
      handleErrors(err);
    } finally {
      setSigning(false);
    }
  };

  const onConfirm = async () => {
    if (!orderId || !txHash) {
      toast.error('Order ID and transaction hash are required');
      return;
    }
    try {
      await confirmSellOrder({
        orgId,
        assetToken,
        orderId,
        dto: { txHash },
      }).unwrap();
      toast.success('Sell order confirmed — status is now OPEN');
      onSuccess?.();
      onOpenChange(false);
    } catch (err) {
      handleErrors(err);
    }
  };

  return (
    <Modal
      isOpen={open}
      handleCloseModal={() => onOpenChange(false)}
      handleOpenModal={() => {}}
      title='Create Sell Order'
      subtitle='List organization-owned tokens for sale on the Orderbook'
      className='w-full max-w-md p-0'
    >
      <div className='bg-white p-6'>
        <form onSubmit={formik.handleSubmit} className='space-y-4'>
          <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
            <div>
              <Input
                id='amount'
                label='Amount (tokens)'
                value={formik.values.amount}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                formik.touched.amount
                  ? String(formik.errors.amount ?? '')
                  : undefined
              }
                touched={Boolean(formik.touched.amount)}
              />
              {formik.touched.amount && formik.errors.amount ? (
                <p className='text-xs text-red-600 mt-1'>
                  {formik.errors.amount}
                </p>
              ) : null}
            </div>
            <div>
              <Input
                id='pricePerUnit'
                label='Price per unit'
                value={formik.values.pricePerUnit}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.pricePerUnit
                    ? String(formik.errors.pricePerUnit ?? '')
                    : undefined
                }
                touched={Boolean(formik.touched.pricePerUnit)}
              />
              {formik.touched.pricePerUnit && formik.errors.pricePerUnit ? (
                <p className='text-xs text-red-600 mt-1'>
                  {formik.errors.pricePerUnit}
                </p>
              ) : null}
            </div>
          </div>
          <div>
            <Input
              id='expiresAt'
              label='Expires at (unix seconds)'
              type='number'
              value={String(formik.values.expiresAt)}
              onChange={(e) => {
                formik.setFieldValue(
                  'expiresAt',
                  e.target.value ? Number(e.target.value) : 0,
                );
              }}
              onBlur={formik.handleBlur}
            />
            <p className='text-xs text-gray-500 mt-1'>
              0 = good till cancelled
            </p>
          </div>
          <div className='flex items-center gap-4'>
            <Button
              type='submit'
              variant='primary'
              isLoading={Boolean(txRequest && signing)}
              disabled={
                disabled ||
                !orgId ||
                !assetToken ||
                !formik.isValid ||
                formik.isSubmitting
              }
            >
              {signing ? 'Signing…' : 'Create sell order'}
            </Button>
          </div>
        </form>

        {txRequest && (
          <div className='mt-6 border-t pt-4 space-y-4'>
            <h4 className='font-medium text-sm'>1. Sign & submit with MetaMask</h4>
            <p className='text-xs text-gray-500 mb-2'>
              Connected wallet must be the org wallet:{' '}
              <code className='font-mono text-xs text-gray-700'>
                {txRequest.from}
              </code>
            </p>
            <Button
              onClick={connectAndSign}
              disabled={signing || !(window as any).ethereum}
              variant={!(window as any).ethereum ? 'outline' : 'primary'}
              className='w-full'
            >
              {signing
                ? 'Signing…'
                : !(window as any).ethereum
                ? 'Install MetaMask'
                : 'Connect & sign'}
            </Button>
            {txHash && (
              <div className='space-y-2'>
                <p className='text-xs text-gray-500 mb-1'>
                  Submitted:{' '}
                  <code className='font-mono text-xs break-all text-gray-700'>
                    {txHash}
                  </code>
                </p>
                <h4 className='font-medium text-sm'>2. Confirm on-chain</h4>
                <Input
                  id='confirmTxHash'
                  label='Transaction hash'
                  value={txHash}
                  onChange={(e) => setTxHash(e.target.value)}
                  onBlur={() => {}}
                />
                <Button
                  onClick={onConfirm}
                  variant='primary'
                  disabled={!orderId || !txHash}
                  className='w-full'
                >
                  Confirm sell order
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
