import { OrganizationsEndpoints } from './organizations-constants';
import {
  CreateOrganizationDto,
  OrganizationResponse,
} from './organizations-types';
import { globalApi } from '..';
import {
  INetworkSuccessResponse,
  PaginatedSuccessResponse,
} from '../../@types/appTypes';
import {
  GET_METHOD,
  POST_METHOD,
  PUT_METHOD,
} from '../../constants/appConstants';

const organizationsApi = globalApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (build) => ({
    getOrganizations: build.query<
      PaginatedSuccessResponse<OrganizationResponse[]>,
      { page?: number; limit?: number } | void
    >({
      query: (payload) => ({
        url: OrganizationsEndpoints.Get_Organizations,
        method: GET_METHOD,
        params: payload ?? undefined,
      }),
      providesTags: ['Organizations'],
    }),

    createOrganization: build.mutation<
      INetworkSuccessResponse<OrganizationResponse>,
      CreateOrganizationDto
    >({
      query: (dto) => ({
        url: OrganizationsEndpoints.Create_Organization,
        method: POST_METHOD,
        data: dto,
      }),
      invalidatesTags: ['Organizations', 'Bullion'],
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
      invalidatesTags: ['Organizations', 'Bullion'],
    }),

    setOrganizationWallet: build.mutation<
      INetworkSuccessResponse<OrganizationResponse>,
      { orgId: string; walletAddress: string }
    >({
      query: ({ orgId, walletAddress }) => ({
        url: OrganizationsEndpoints.Set_Organization_Wallet.replace(
          ':orgId',
          orgId,
        ),
        method: PUT_METHOD,
        data: { walletAddress },
      }),
      invalidatesTags: ['Organizations', 'Bullion'],
    }),
  }),
});

export const {
  useGetOrganizationsQuery,
  useCreateOrganizationMutation,
  useVerifyOrganizationMutation,
  useSetOrganizationWalletMutation,
} = organizationsApi;

export type { CreateOrganizationDto, OrganizationResponse };
