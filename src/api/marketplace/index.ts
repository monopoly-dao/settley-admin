import { MarketplaceEndpoints } from './marketplace-constants';
import { globalApi } from '..';
import { INetworkSuccessResponse } from '../../@types/appTypes';
import { GET_METHOD } from '../../constants/appConstants';

const marketplaceApi = globalApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (build) => ({
    getOrderbook: build.query<
      INetworkSuccessResponse<any>,
      { assetToken: string }
    >({
      query: ({ assetToken }) => ({
        url: MarketplaceEndpoints.Get_Orderbook.replace(
          ':assetToken',
          assetToken,
        ),
        method: GET_METHOD,
      }),
      providesTags: ['Marketplace'],
    }),

    getTrades: build.query<
      INetworkSuccessResponse<any[]>,
      { assetToken: string }
    >({
      query: ({ assetToken }) => ({
        url: MarketplaceEndpoints.Get_Trades.replace(':assetToken', assetToken),
        method: GET_METHOD,
      }),
      providesTags: ['Marketplace'],
    }),

    getPrice: build.query<
      INetworkSuccessResponse<any>,
      { assetToken: string }
    >({
      query: ({ assetToken }) => ({
        url: MarketplaceEndpoints.Get_Price.replace(
          ':assetToken',
          assetToken,
        ),
        method: GET_METHOD,
      }),
      providesTags: ['Marketplace'],
    }),

    enterPosition: build.mutation<
      INetworkSuccessResponse<any>,
      { userFirebaseId: string; propertyId: string; units: number }
    >({
      query: ({ userFirebaseId, propertyId, units }) => ({
        url: MarketplaceEndpoints.Enter_Position,
        method: 'POST',
        body: { userFirebaseId, propertyId, units },
      }),
      invalidatesTags: ['Marketplace'],
    }),
  }),
});

export const {
  useGetOrderbookQuery,
  useGetTradesQuery,
  useGetPriceQuery,
  useEnterPositionMutation,
} = marketplaceApi;
