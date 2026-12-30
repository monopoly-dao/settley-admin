import { globalApi } from '..';
import { SellOrdersEndpoints } from './sell-orders-constants';
import type {
  CreateSellOrderDto,
  ConfirmSellOrderDto,
  SellOrder,
  SellOrderResponse,
} from './sell-orders-types';
import {
  INetworkSuccessResponse,
  PaginatedSuccessResponse,
} from '../../@types/appTypes';
import {
  GET_METHOD,
  POST_METHOD,
  PATCH_METHOD,
  DELETE_METHOD,
} from '../../constants/appConstants';

const buildUrl = (
  template: string,
  params: Record<string, string | number>,
) =>
  Object.entries(params).reduce(
    (url, [key, value]) =>
      url.replace(new RegExp(`:${key}`, 'g'), encodeURIComponent(String(value))),
    template,
  );

const sellOrdersApi = globalApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    getSellOrders: builder.query<
      PaginatedSuccessResponse<SellOrder[]>,
      { orgId: string; assetToken: string; page?: number; pageSize?: number }
    >({
      query: ({ orgId, assetToken, page, pageSize }) => ({
        url: buildUrl(SellOrdersEndpoints.Get_Sell_Orders, {
          orgId,
          assetToken,
        }),
        method: GET_METHOD,
        params: { page, pageSize },
      }),
      providesTags: [{ type: 'SellOrders', id: 'LIST' }],
    }),

    createSellOrder: builder.mutation<
      INetworkSuccessResponse<SellOrderResponse>,
      { orgId: string; assetToken: string; dto: CreateSellOrderDto }
    >({
      query: ({ orgId, assetToken, dto }) => ({
        url: buildUrl(SellOrdersEndpoints.Create_Sell_Order, {
          orgId,
          assetToken,
        }),
        method: POST_METHOD,
        data: dto,
      }),
      invalidatesTags: [{ type: 'SellOrders', id: 'LIST' }],
    }),

    confirmSellOrder: builder.mutation<
      INetworkSuccessResponse<SellOrderResponse>,
      {
        orgId: string;
        assetToken: string;
        orderId: string;
        dto: ConfirmSellOrderDto;
      }
    >({
      query: ({ orgId, assetToken, orderId, dto }) => ({
        url: buildUrl(SellOrdersEndpoints.Confirm_Sell_Order, {
          orgId,
          assetToken,
          orderId,
        }),
        method: PATCH_METHOD,
        data: dto,
      }),
      invalidatesTags: [{ type: 'SellOrders', id: 'LIST' }],
    }),

    cancelSellOrder: builder.mutation<
      INetworkSuccessResponse<SellOrderResponse>,
      { orgId: string; assetToken: string; orderId: string }
    >({
      query: ({ orgId, assetToken, orderId }) => ({
        url: buildUrl(SellOrdersEndpoints.Cancel_Sell_Order, {
          orgId,
          assetToken,
          orderId,
        }),
        method: DELETE_METHOD,
      }),
      invalidatesTags: [{ type: 'SellOrders', id: 'LIST' }],
    }),
  }),
});

export const {
  useGetSellOrdersQuery,
  useCreateSellOrderMutation,
  useConfirmSellOrderMutation,
  useCancelSellOrderMutation,
} = sellOrdersApi;

export type { SellOrder, SellOrderResponse, CreateSellOrderDto };
