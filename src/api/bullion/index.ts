import { BullionEndpoints } from './bullion-constants';
import type {
  AdminBullionListing,
  BullionPhoto,
  CreateBullionListingDto,
  SpotNavPublishResponse,
  SpotPriceResponse,
} from './bullion-types';
import { globalApi } from '..';
import { INetworkSuccessResponse } from '../../@types/appTypes';
import {
  DELETE_METHOD,
  GET_METHOD,
  POST_METHOD,
  PUT_METHOD,
} from '../../constants/appConstants';

const bullionApi = globalApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (build) => ({
    getAdminListings: build.query<
      INetworkSuccessResponse<AdminBullionListing[]>,
      void
    >({
      query: () => ({
        url: BullionEndpoints.Get_Admin_Listings,
        method: GET_METHOD,
      }),
      providesTags: ['Bullion'],
    }),

    createAdminListing: build.mutation<
      INetworkSuccessResponse<AdminBullionListing>,
      CreateBullionListingDto
    >({
      query: (dto) => ({
        url: BullionEndpoints.Create_Admin_Listing,
        method: POST_METHOD,
        data: dto,
      }),
      invalidatesTags: ['Bullion', 'Properties'],
    }),

    reviewAdminListing: build.mutation<
      INetworkSuccessResponse<AdminBullionListing>,
      { idOrSlug: string; status: 'approved' | 'rejected'; notes?: string }
    >({
      query: ({ idOrSlug, status, notes }) => ({
        url: BullionEndpoints.Review_Admin_Listing.replace(
          ':idOrSlug',
          encodeURIComponent(idOrSlug),
        ),
        method: PUT_METHOD,
        data: { status, ...(notes ? { notes } : {}) },
      }),
      invalidatesTags: ['Bullion', 'Properties'],
    }),

    publishSpotNav: build.mutation<
      INetworkSuccessResponse<SpotNavPublishResponse>,
      { idOrSlug: string }
    >({
      query: ({ idOrSlug }) => ({
        url: BullionEndpoints.Publish_Spot_Nav.replace(
          ':idOrSlug',
          encodeURIComponent(idOrSlug),
        ),
        method: POST_METHOD,
      }),
      invalidatesTags: ['Bullion', 'Properties'],
    }),

    addListingPhotos: build.mutation<
      INetworkSuccessResponse<{ propertyId: string; photos: BullionPhoto[] }>,
      { idOrSlug: string; photoUrls: string[] }
    >({
      query: ({ idOrSlug, photoUrls }) => ({
        url: BullionEndpoints.Add_Listing_Photos.replace(
          ':idOrSlug',
          encodeURIComponent(idOrSlug),
        ),
        method: POST_METHOD,
        data: { photoUrls },
      }),
      invalidatesTags: ['Bullion', 'Properties'],
    }),

    deleteListingPhoto: build.mutation<
      INetworkSuccessResponse<void>,
      { idOrSlug: string; photoId: string }
    >({
      query: ({ idOrSlug, photoId }) => ({
        url: BullionEndpoints.Delete_Listing_Photo.replace(
          ':idOrSlug',
          encodeURIComponent(idOrSlug),
        ).replace(':photoId', encodeURIComponent(photoId)),
        method: DELETE_METHOD,
      }),
      invalidatesTags: ['Bullion', 'Properties'],
    }),

    getSpotPrice: build.query<
      INetworkSuccessResponse<SpotPriceResponse>,
      'silver' | 'gold'
    >({
      query: (metal = 'silver') => ({
        url: BullionEndpoints.Get_Spot_Price.replace(':metal', metal),
        method: GET_METHOD,
      }),
      providesTags: ['SpotPrices'],
    }),
  }),
});

export const {
  useGetAdminListingsQuery,
  useCreateAdminListingMutation,
  useReviewAdminListingMutation,
  usePublishSpotNavMutation,
  useAddListingPhotosMutation,
  useDeleteListingPhotoMutation,
  useGetSpotPriceQuery,
} = bullionApi;

export type {
  AdminBullionListing,
  BullionPhoto,
  CreateBullionListingDto,
  SpotNavPublishResponse,
  SpotPriceResponse,
};
