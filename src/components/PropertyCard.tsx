'use client';

import Image from 'next/image';
import Link from 'next/link';

import WishlistButton from './WishlistButton';
import { Property } from '../api/properties/propertiesApiTypes';
import { getFirstPhotoUrl } from '@/utils/utils';

type PropertyCardProps = {
  property: Property;
  wishlist: string[] | undefined;
};

export default function PropertyCard({
  property,
  wishlist,
}: PropertyCardProps) {
  return (
    <div className='w-full border border-gray-300 rounded-[12px] bg-white'>
      <Image
        src={getFirstPhotoUrl(property.photos)}
        width={200}
        height={200}
        alt={property.name}
        quality={100}
        loading='lazy'
        className='w-full h-[250px] object-cover'
      />
      <div className='p-3 flex flex-col gap-2'>
        <div className='flex items-center justify-between'>
          <Link
            href={`/property/${property.id}`}
            className='text-xl font-bold'
          >
            {property.name}
          </Link>
          <WishlistButton
            propertyId={property.id}
            isFavourite={wishlist?.includes(property.id) ?? false}
            propertyName={property.name}
          />
        </div>
        <p className='line-clamp-2'>{property.description}...</p>
        <div className='text-xs flex flex-col gap-1'>
          <p>{property.streetAddress}</p>
          <p>{property.stateOrProvince}</p>
          <p>{property.country}</p>
        </div>
      </div>
    </div>
  );
}
