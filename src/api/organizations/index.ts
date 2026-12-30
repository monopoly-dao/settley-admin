import { OrganizationsEndpoints } from './organizations-constants';
import { OrganizationResponse } from './organizations-types';
import { globalApi } from '..';
import {
  INetworkSuccessResponse,
  PaginatedSuccessResponse,
} from '../../@types/appTypes';
import { GET_METHOD, PUT_METHOD } from '../../constants/appConstants';

const organizationsApi = globalApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (build) => ({
    getOrganizations: build.query<
      PaginatedSuccessResponse<OrganizationResponse[]>,
      { page?: number; limit?: number }
    >({
      query: (payload) => ({
        url: OrganizationsEndpoints.Get_Organizations,
        method: GET_METHOD,
        params: payload,
      }),
      providesTags: ['Organizations'],
    }),

    verifyOrganization: build.mutation<
      INetworkSuccessResponse<OrganizationResponse>,
      { orgId: string }
    >({
      query: ({ orgId }) => ({
        url: OrganizationsEndpoints.Verify_Organization.replace(
          ':orgId',
          orgId,
        ),
        method: PUT_METHOD,
      }),
      invalidatesTags: ['Organizations'],
    }),
  }),
});

export const { useGetOrganizationsQuery, useVerifyOrganizationMutation } =
  organizationsApi;

export type { OrganizationResponse };
