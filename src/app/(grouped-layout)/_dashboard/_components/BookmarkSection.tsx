'use client';

import Link from 'next/link';

import ListingCardLoader from '@/components/ListingCardLoader';

import { useGetWishlistQuery } from '@/api/properties';

import ListingCard from '../../listings/_components/ListingCard';

export default function BookmarkSection() {
  const { data: wishlistResponse, isLoading } = useGetWishlistQuery();

  const wishlistItems = wishlistResponse?.data;
  const wishlistPropertyIds = wishlistItems?.map((item) => item.property.id);

  return (
    <div>
      <div className='flex justify-between items-start'>
        <h2 className='text-3xl font-inter'>Bookmarks</h2>
        <Link
          href='/dashboard/bookmarks'
          className='text-black flex font-medium items-center gap-2 underline'
        >
          View All
          {/* <IoIosArrowForward /> */}
        </Link>
      </div>

      {wishlistItems?.length === 0 && 'You have no bookmarked properties'}
      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6'>
        <ListingCardLoader cardNumber={3} isLoading={isLoading} />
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
