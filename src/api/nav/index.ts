import { NavEndpoints } from './nav-constants';
import { NavResponse } from './nav-types';
import { globalApi } from '..';
import { INetworkSuccessResponse } from '../../@types/appTypes';
import { GET_METHOD } from '../../constants/appConstants';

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
      providesTags: ['Properties'],
    }),
  }),
});

export const { useGetNavQuery } = navApi;

export type { NavResponse };
