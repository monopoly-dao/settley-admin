'use client';

import ListingCardLoader from '@/components/ListingCardLoader';

import { useGetWishlistQuery } from '@/api/properties';

import ListingCard from '../../listings/_components/ListingCard';

export default function Page() {
  const { data: wishlistResponse, isLoading } = useGetWishlistQuery();

  const wishlistItems = wishlistResponse?.data;
  const wishlistPropertyIds = wishlistItems?.map((item) => item.property.id);

  return (
    <div>
      <h2 className='text-3xl mt-12 font-inter mb-6'>Bookmarks</h2>

      {wishlistItems?.length === 0 && 'You have no bookmarked properties'}
      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6'>
        <ListingCardLoader cardNumber={12} isLoading={isLoading} />
        {wishlistItems?.map((item) => (
          <ListingCard
            key={item.id}
            property={item.property}
            wishlist={wishlistPropertyIds}
          />
        ))}
      </div>
    </div>
  );
}
