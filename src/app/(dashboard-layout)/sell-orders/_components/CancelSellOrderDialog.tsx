'use client';

import { toast } from 'react-hot-toast';

import Modal from '@/components/modal';
import Button from '@/components/buttons/Button';
import { useCancelSellOrderMutation } from '@/api/sell-orders';
import { handleErrors } from '@/utils/error';

interface CancelSellOrderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  orgId: string;
  assetToken: string;
  orderId: string;
  onSuccess?: () => void;
}

export function CancelSellOrderDialog({
  open,
  onOpenChange,
  orgId,
  assetToken,
  orderId,
  onSuccess,
}: CancelSellOrderDialogProps) {
  const [cancelSellOrder, { isLoading }] = useCancelSellOrderMutation();

  const onCancel = async () => {
    try {
      await cancelSellOrder({ orgId, assetToken, orderId }).unwrap();
      toast.success('Sell order cancelled');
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
      title='Cancel Sell Order'
      subtitle='Cancelling moves the order to CANCELLED. It can no longer be matched.'
      className='w-full max-w-md p-0'
    >
      <div className='bg-white p-6'>
        <div className='flex items-center gap-4'>
          <Button
            type='button'
            variant='outline'
            onClick={() => onOpenChange(false)}
          >
            Keep order
          </Button>
          <Button
            type='button'
            variant='outline'
            onClick={onCancel}
            disabled={isLoading}
            className='bg-red-500 border-red-500 text-white'
          >
            {isLoading ? 'Cancelling…' : 'Cancel order'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
