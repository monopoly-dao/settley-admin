import { NavEndpoints } from './nav-constants';
import { NavResponse } from './nav-types';
import { globalApi } from '..';
import { INetworkSuccessResponse } from '../../@types/appTypes';
import { GET_METHOD, POST_METHOD } from '../../constants/appConstants';

const navApi = globalApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (build) => ({
    getNav: build.query<
      INetworkSuccessResponse<NavResponse>,
      { assetToken: string }
    >({
      query: ({ assetToken }) => ({
        url: NavEndpoints.Get_Nav.replace(':assetToken', assetToken),
        method: GET_METHOD,
      }),
      providesTags: ['Properties', 'Bullion'],
    }),

    publishCustomNav: build.mutation<
      INetworkSuccessResponse<{ assetToken: string; txHash: string }>,
      { assetToken: string; value: string; docHash: string }
    >({
      query: ({ assetToken, value, docHash }) => ({
        url: NavEndpoints.Publish_Custom_Nav.replace(
          ':assetToken',
          encodeURIComponent(assetToken),
        ),
        method: POST_METHOD,
        data: { value, docHash },
      }),
      invalidatesTags: ['Properties', 'Bullion'],
    }),
  }),
});

export const { useGetNavQuery, usePublishCustomNavMutation } = navApi;

export type { NavResponse };
