'use client';

import { useCallback, useState } from 'react';
import { FiUpload, FiX, FiImage } from 'react-icons/fi';

import Button from '@/components/buttons/Button';
import { useUploadSubmissionPhotosMutation } from '@/api/submissions';

interface PhotoUploadProps {
  value: string[];
  onChange: (urls: string[]) => void;
  maxFiles?: number;
}

export default function PhotoUpload({
  value = [],
  onChange,
  maxFiles = 10,
}: PhotoUploadProps) {
  const [uploadSubmissionPhotos, { isLoading }] =
    useUploadSubmissionPhotosMutation();

  const handleFileSelect = useCallback(
    async (files: FileList | null) => {
      if (!files || files.length === 0) return;

      const remainingSlots = maxFiles - value.length;
      const filesToUpload = Array.from(files).slice(0, remainingSlots);

      if (filesToUpload.length === 0) return;

      const formData = new FormData();
      filesToUpload.forEach((file) => formData.append('photos', file));

      try {
        const res = await uploadSubmissionPhotos(formData).unwrap();
        const newUrls = res.data.photoUrls;
        onChange([...value, ...newUrls]);
      } catch (e) {
        console.error('Upload failed', e);
      }
    },
    [uploadSubmissionPhotos, value, onChange, maxFiles],
  );

  const removePhoto = (url: string) => {
    onChange(value.filter((u) => u !== url));
  };

  return (
    <div className='space-y-4'>
      <div className='flex items-center gap-4'>
        <label className='cursor-pointer'>
          <div className='flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-[6px] hover:bg-gray-50 transition-colors'>
            <FiUpload className='w-4 h-4 text-gray-600' />
            <span className='text-sm font-medium text-gray-700'>
              {isLoading ? 'Uploading...' : 'Upload Photos'}
            </span>
          </div>
          <input
            type='file'
            accept='image/jpeg,image/png,image/webp'
            multiple
            max={maxFiles - value.length}
            disabled={isLoading}
            onChange={(e) => {
              handleFileSelect(e.target.files);
              e.target.value = '';
            }}
            className='hidden'
          />
        </label>
        {value.length > 0 && (
          <span className='text-xs text-gray-500'>
            {value.length}/{maxFiles} photos
          </span>
        )}
      </div>

      {value.length > 0 && (
        <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4'>
          {value.map((url) => (
            <div
              key={url}
              className='relative group aspect-square rounded-[6px] overflow-hidden border border-gray-200'
            >
              <img
                src={url}
                alt='Property photo'
                className='w-full h-full object-cover'
              />
              <button
                type='button'
                onClick={() => removePhoto(url)}
                className='absolute top-1 right-1 w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity'
              >
                <FiX className='w-3 h-3' />
              </button>
            </div>
          ))}
        </div>
      )}

      {value.length === 0 && (
        <div className='border-2 border-dashed border-gray-200 rounded-[8px] p-8 text-center'>
          <FiImage className='w-12 h-12 text-gray-300 mx-auto mb-2' />
          <p className='text-sm text-gray-500'>
            No photos uploaded yet. Click "Upload Photos" to get started.
          </p>
        </div>
      )}
    </div>
  );
}
