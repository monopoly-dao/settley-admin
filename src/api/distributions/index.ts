import { DistributionsEndpoints } from './distributions-constants';
import { DistributionResponse } from './distributions-types';
import { globalApi } from '..';
import { INetworkSuccessResponse } from '../../@types/appTypes';
import { GET_METHOD } from '../../constants/appConstants';

const distributionsApi = globalApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (build) => ({
    getDistributions: build.query<
      INetworkSuccessResponse<DistributionResponse[]>,
      { assetToken: string }
    >({
      query: ({ assetToken }) => ({
        url: DistributionsEndpoints.Get_Distributions.replace(
          ':assetToken',
          assetToken,
        ),
        method: GET_METHOD,
      }),
      providesTags: ['Properties'],
    }),

    getWindDown: build.query<
      INetworkSuccessResponse<any>,
      { assetToken: string }
    >({
      query: ({ assetToken }) => ({
        url: DistributionsEndpoints.Get_WindDown.replace(
          ':assetToken',
          assetToken,
        ),
        method: GET_METHOD,
      }),
      providesTags: ['Properties'],
    }),
  }),
});

export const { useGetDistributionsQuery, useGetWindDownQuery } =
  distributionsApi;

export type { DistributionResponse };
