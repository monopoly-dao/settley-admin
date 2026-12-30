export enum SellOrdersEndpoints {
  Get_Sell_Orders = '/organizations/:orgId/assets/:assetToken/sell-orders',
  Create_Sell_Order = '/organizations/:orgId/assets/:assetToken/sell-orders',
  Confirm_Sell_Order = '/organizations/:orgId/assets/:assetToken/sell-orders/:orderId',
  Cancel_Sell_Order = '/organizations/:orgId/assets/:assetToken/sell-orders/:orderId',
}
