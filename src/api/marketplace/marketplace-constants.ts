export enum MarketplaceEndpoints {
  Get_Orderbook = '/marketplace/:assetToken/orderbook',
  Get_Trades = '/marketplace/:assetToken/trades',
  Get_Price = '/marketplace/:assetToken/price',
  Get_Order = '/marketplace/orders/:orderId',
  Get_User_Orders = '/marketplace/user/:address/orders',
  Enter_Position = '/marketplace/enter-position',
};
