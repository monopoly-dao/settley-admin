import { PropertiesEndpoints } from './propertiesApiConstants';
import {
  Property,
  PropertyOrg,
  PropertyPhoto,
  PropertySubmission,
  WishlistItem,
} from './propertiesApiTypes';
import { globalApi } from '..';
import {
  INetworkSuccessResponse,
  PaginatedSuccessResponse,
} from '../../@types/appTypes';
import {
  DELETE_METHOD,
  GET_METHOD,
  POST_METHOD,
  PUT_METHOD,
} from '../../constants/appConstants';

const propertiesApi = globalApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (build) => ({
    getProperties: build.query<
      PaginatedSuccessResponse<Property[]>,
      { page?: number; limit?: number; search?: string }
    >({
      query: (payload) => ({
        url: PropertiesEndpoints.Get_Properties,
        method: GET_METHOD,
        params: payload,
      }),
      providesTags: ['Properties'],
    }),

    getProperty: build.query<INetworkSuccessResponse<Property>, string>({
      query: (payload) => ({
        url: PropertiesEndpoints.Get_Property.replace(':propertyId', payload),
        method: GET_METHOD,
      }),
      providesTags: (_r, _e, arg) => [{ type: 'Properties', id: arg }],
    }),

    getWishlist: build.query<INetworkSuccessResponse<WishlistItem[]>, void>({
      query: () => ({
        url: PropertiesEndpoints.Get_Wishlist,
        method: GET_METHOD,
      }),
      providesTags: ['Wishlist'],
    }),

    addToWishlist: build.mutation<
      INetworkSuccessResponse<WishlistItem>,
      string
    >({
      query: (propertyId) => ({
        url: PropertiesEndpoints.Add_Property_To_Wishlist.replace(
          ':propertyId',
          propertyId
        ),
        method: POST_METHOD,
      }),
      invalidatesTags: ['Wishlist'],
    }),

    removeFromWishlist: build.mutation<
      INetworkSuccessResponse<WishlistItem>,
      string
    >({
      query: (propertyId) => ({
        url: PropertiesEndpoints.Remove_Property_From_Wishlist.replace(
          ':propertyId',
          propertyId
        ),
        method: DELETE_METHOD,
      }),
      invalidatesTags: ['Wishlist'],
    }),

    // ─── Admin mutations ───────────────────────────────────────────────

    reviewProperty: build.mutation<
      INetworkSuccessResponse<Property>,
      {
        propertyId: string;
        status: 'approved' | 'rejected';
        notes?: string;
      }
    >({
      query: ({ propertyId, status, notes }) => ({
        url: PropertiesEndpoints.Review_Property.replace(
          ':propertyId',
          propertyId
        ),
        method: PUT_METHOD,
        data: { status, notes },
      }),
      invalidatesTags: ['Properties'],
    }),

    addPhotos: build.mutation<
      INetworkSuccessResponse<{ propertyId: string; photos: PropertyPhoto[] }>,
      { propertyId: string; photoUrls: string[] }
    >({
      query: ({ propertyId, photoUrls }) => ({
        url: `/admin/properties/${propertyId}/photos`,
        method: POST_METHOD,
        data: { photoUrls },
      }),
      invalidatesTags: (_r, _e, arg) => [
        { type: 'Properties', id: arg.propertyId },
      ],
    }),

    deletePhoto: build.mutation<
      INetworkSuccessResponse<{ photoId: string; deleted: boolean }>,
      { propertyId: string; photoId: string }
    >({
      query: ({ propertyId, photoId }) => ({
        url: `/admin/properties/${propertyId}/photos/${photoId}`,
        method: DELETE_METHOD,
      }),
      invalidatesTags: (_r, _e, arg) => [
        { type: 'Properties', id: arg.propertyId },
      ],
    }),
  }),
});

export const {
  useGetPropertiesQuery,
  useGetPropertyQuery,
  useGetWishlistQuery,
  useAddToWishlistMutation,
  useRemoveFromWishlistMutation,
  useReviewPropertyMutation,
  useAddPhotosMutation,
  useDeletePhotoMutation,
} = propertiesApi;

export type {
  Property,
  PropertyOrg,
  PropertyPhoto,
  PropertySubmission,
  WishlistItem,
};
