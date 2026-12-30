'use client';

import { useState } from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import toast from 'react-hot-toast';

import Modal from '@/components/modal';
import Button from '@/components/buttons/Button';
import { Input } from '@/components/input';
import { useConfirmSellOrderMutation } from '@/api/sell-orders';
import { handleErrors } from '@/utils/error';

interface ConfirmSellOrderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  orgId: string;
  assetToken: string;
  orderId: string;
  onSuccess?: () => void;
}

export function ConfirmSellOrderDialog({
  open,
  onOpenChange,
  orgId,
  assetToken,
  orderId,
  onSuccess,
}: ConfirmSellOrderDialogProps) {
  const [confirmSellOrder, { isLoading }] = useConfirmSellOrderMutation();

  const formik = useFormik({
    initialValues: { txHash: '' },
    validationSchema: yup.object({
      txHash: yup
        .string()
        .required('Transaction hash is required')
        .matches(/^0x[a-fA-F0-9]{64}$/, 'Invalid transaction hash'),
    }),
    onSubmit: async (values) => {
      try {
        await confirmSellOrder({
          orgId,
          assetToken,
          orderId,
          dto: { txHash: values.txHash },
        }).unwrap();
        toast.success('Sell order confirmed — status is now OPEN');
        onSuccess?.();
        onOpenChange(false);
      } catch (err) {
        handleErrors(err);
      }
    },
  });

  return (
    <Modal
      isOpen={open}
      handleCloseModal={() => onOpenChange(false)}
      handleOpenModal={() => {}}
      title='Confirm Sell Order'
      subtitle='Paste the transaction hash to move the order to OPEN'
      className='w-full max-w-md p-0'
    >
      <div className='bg-white p-6'>
        <form onSubmit={formik.handleSubmit} className='space-y-4'>
          <div>
            <Input
              id='txHash'
              label='Transaction hash'
              value={formik.values.txHash}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.txHash
                  ? String(formik.errors.txHash ?? '')
                  : undefined
              }
              touched={Boolean(formik.touched.txHash)}
            />
            {formik.touched.txHash && formik.errors.txHash ? (
              <p className='text-xs text-red-600 mt-1'>
                {formik.errors.txHash}
              </p>
            ) : null}
          </div>
          <div className='flex items-center gap-4'>
            <Button
              type='button'
              variant='outline'
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type='submit'
              variant='primary'
              isLoading={isLoading}
              disabled={!formik.isValid || formik.isSubmitting}
            >
              {isLoading ? 'Confirming…' : 'Confirm order'}
            </Button>
          </div>
        </form>
      </div>
    </Modal>
  );
}
