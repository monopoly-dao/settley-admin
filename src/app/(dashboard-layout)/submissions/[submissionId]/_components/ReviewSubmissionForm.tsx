'use client';

import { useRouter } from 'next/navigation';
import { useFormik } from 'formik';
import toast from 'react-hot-toast';

import Button from '@/components/buttons/Button';
import { MultiLine, Select } from '@/components/input';

import { useReviewSubmissionMutation } from '@/api/submissions';
import { handleErrors } from '@/utils/error';
import { SubmissionResponse } from '@/api/submissions/submissions-types';

import {
  ReviewSubmissionIds,
  reviewSubmissionInitialValues,
  REVIEW_STATUS_OPTIONS,
} from '../_utils/reviewSubmissionConstants';
import { reviewSubmissionSchema } from '../_utils/reviewSubmissionValidations';

type Props = {
  submission: SubmissionResponse;
};

export default function ReviewSubmissionForm({ submission }: Props) {
  const router = useRouter();
  const [reviewSubmission, { isLoading }] = useReviewSubmissionMutation();

  const {
    getFieldProps,
    getFieldMeta,
    values,
    isValid,
    dirty,
    handleSubmit,
    setFieldTouched,
    setFieldValue,
  } = useFormik({
    initialValues: reviewSubmissionInitialValues,
    onSubmit: async (values) => {
      try {
        const res = await reviewSubmission({
          submissionId: submission.id,
          data: {
            status: values.status as 'approved' | 'rejected',
            notes: values.notes,
          },
        }).unwrap();

        toast.success(
          values.status === 'approved'
            ? 'Submission approved and property tokenized'
            : 'Submission rejected',
        );

        // If approved and a property was created with a contract address,
        // redirect to the property page. If tokenization failed, stay on
        // the submission page so the admin can follow up.
        const property = res.data?.property;
        if (values.status === 'approved' && property?.contractAddress) {
          router.push(`/properties/${property.id}`);
        } else {
          router.push('/submissions');
        }
      } catch (e) {
        handleErrors(e);
      }
    },
    validationSchema: reviewSubmissionSchema,
    validateOnBlur: true,
    validateOnChange: true,
  });

  const getFormikInputProps = (id: keyof typeof values) => ({
    ...getFieldProps(id),
    ...getFieldMeta(id),
  });

  const approved = values.status === 'approved';

  return (
    <form onSubmit={handleSubmit} className='flex flex-col gap-6'>
      <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
        <Select
          id={ReviewSubmissionIds.Status}
          label='Review Status'
          required
          placeholder='Select review status'
          options={REVIEW_STATUS_OPTIONS}
          setValue={(val, shouldValidate) =>
            setFieldValue(ReviewSubmissionIds.Status, val, shouldValidate)
          }
          setTouched={(touched, shouldValidate) =>
            setFieldTouched(ReviewSubmissionIds.Status, touched, shouldValidate)
          }
          {...getFormikInputProps(ReviewSubmissionIds.Status)}
        />
      </div>

      <MultiLine
        id={ReviewSubmissionIds.Notes}
        label='Notes'
        placeholder='Enter any notes for this review...'
        {...getFormikInputProps(ReviewSubmissionIds.Notes)}
      />

      {approved && (
        <div className='p-4 bg-blue-50 border border-blue-200 rounded-xl'>
          <p className='text-sm text-blue-800'>
            Approving this submission will create a property and attempt
            on-chain tokenization. If tokenization fails (e.g. missing org
            wallet), the property will be marked TOKENIZATION_FAILED and you
            can retry later.
          </p>
        </div>
      )}

      <div className='flex items-center gap-4'>
        <Button
          className='w-fit py-2 px-8'
          variant='outline'
          onClick={() => router.back()}
        >
          Cancel
        </Button>
        <Button
          type='submit'
          isLoading={isLoading}
          disabled={!isValid || !dirty}
          className='w-fit py-2 px-8'
        >
          Submit Review
        </Button>
      </div>
    </form>
  );
}
