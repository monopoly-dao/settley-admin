export type CreateSellOrderDto = {
  amount: string;        // numeric string in token decimals
  pricePerUnit: string;  // numeric string in payment-token decimals
  expiresAt?: number;    // unix seconds; 0 = good till cancelled
};

export type ConfirmSellOrderDto = {
  txHash: string;        // 0x-prefixed hex
};

export type TxRequest = {
  to: string;
  data: string;
  value: number;   // 0
  from: string;
  chainId: number;
};

export type SellOrderResponse = {
  orderId: string;
  txHash: string | null;
  status: 'PENDING' | 'OPEN' | 'PARTIALLY_FILLED' | 'FILLED' | 'CANCELLED' | 'EXPIRED';
  txRequest?: TxRequest;
};

export type SellOrder = {
  id: string;
  assetToken: string;
  maker: string;
  side: 'ASK';
  amount: string;       // BigInt → string
  pricePerUnit: string; // BigInt → string
  filledAmount: string; // BigInt → string
  status: 'PENDING' | 'OPEN' | 'PARTIALLY_FILLED' | 'FILLED' | 'CANCELLED' | 'EXPIRED';
  expiresAt: number;
  txHash: string | null;
  createdAt: string;
  updatedAt: string;
};
