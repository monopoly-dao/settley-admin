'use client';

import { useFormik } from 'formik';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

import Button from '@/components/buttons/Button';
import { Input, MultiLine, Select } from '@/components/input';
import PhotoUpload from '@/components/PhotoUpload';

import { useCreateSubmissionMutation } from '@/api/submissions';
import { handleErrors } from '@/utils/error';

import {
  CreateSubmissionIds,
  createSubmissionInitialValues,
  DEVELOPMENT_STATUS_OPTIONS,
  LEASE_STATUS_OPTIONS,
  PROPERTY_CONDITION_OPTIONS,
  PROPERTY_TYPE_OPTIONS,
  SUBMISSION_TYPE_OPTIONS,
} from '../_utils/createSubmissionConstants';
import { createSubmissionSchema } from '../_utils/createSubmissionValidations';

export default function CreateSubmissionForm() {
  const router = useRouter();
  const [createSubmission, { isLoading }] = useCreateSubmissionMutation();

  const {
    getFieldProps,
    getFieldMeta,
    values,
    isValid,
    dirty,
    handleSubmit,
    setFieldTouched,
    setFieldValue,
    errors,
  } = useFormik({
    initialValues: createSubmissionInitialValues,
    onSubmit: async (values) => {
      try {
        await createSubmission({
          type: values.type as any,
          propertyType: values.propertyType as any,
          askingPrice: values.askingPrice,
          targetFundingAmount: values.targetFundingAmount,
          targetEquityPercent: values.targetEquityPercent,
          minInvestment: values.minInvestment,
          maxInvestment: values.maxInvestment,
          currentValue: values.currentValue,
          mortgageBalance: values.mortgageBalance,
          ownershipPercent: values.ownershipPercent,
          yearBuilt: values.yearBuilt,
          condition: (values.condition as any) || undefined,
          hasTenants: values.hasTenants === 'true',
          tenantLeaseEnd: values.tenantLeaseEnd || undefined,
          leaseStatus: (values.leaseStatus as any) || undefined,
          occupants: values.occupants,
          isOwnerOccupied: values.isOwnerOccupied === 'true',
          developmentStatus: (values.developmentStatus as any) || undefined,
          reasonForSelling: values.reasonForSelling || undefined,
          timeline: values.timeline || undefined,
          expectedCompletion: values.expectedCompletion || undefined,
          // Property details
          name: values.name || undefined,
          description: values.description || undefined,
          beds: values.beds || undefined,
          baths: values.baths || undefined,
          squareFt: values.squareFt || undefined,
          lat: values.lat || undefined,
          lon: values.lon || undefined,
          deedUrl: values.deedUrl || undefined,
          photoUrls: values.photoUrls,
          // Address
          streetAddress: values.streetAddress,
          city: values.city,
          stateOrProvince: values.stateOrProvince,
          country: values.country,
          postcode: values.postcode,
        }).unwrap();

        toast.success('Submission created');
        router.push('/submissions');
      } catch (e) {
        handleErrors(e);
      }
    },
    validationSchema: createSubmissionSchema,
    validateOnBlur: true,
    validateOnChange: true,
  });

  console.log(errors);

  const getFormikInputProps = (id: keyof typeof values) => ({
    ...getFieldProps(id),
    ...getFieldMeta(id),
  });

  const BOOLEAN_OPTIONS = [
    { value: 'true', label: 'Yes' },
    { value: 'false', label: 'No' },
  ];

  return (
    <form onSubmit={handleSubmit} className='flex flex-col gap-6'>
      {/* Required Fields */}
      <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
        <Select
          id={CreateSubmissionIds.Type}
          label='Submission Type'
          required
          placeholder='Select submission type'
          options={SUBMISSION_TYPE_OPTIONS}
          setValue={(val, shouldValidate) =>
            setFieldValue(CreateSubmissionIds.Type, val, shouldValidate)
          }
          setTouched={(touched, shouldValidate) =>
            setFieldTouched(CreateSubmissionIds.Type, touched, shouldValidate)
          }
          {...getFormikInputProps(CreateSubmissionIds.Type)}
        />

        <Select
          id={CreateSubmissionIds.PropertyType}
          label='Property Type'
          required
          placeholder='Select property type'
          options={PROPERTY_TYPE_OPTIONS}
          setValue={(val, shouldValidate) =>
            setFieldValue(CreateSubmissionIds.PropertyType, val, shouldValidate)
          }
          setTouched={(touched, shouldValidate) =>
            setFieldTouched(
              CreateSubmissionIds.PropertyType,
              touched,
              shouldValidate
            )
          }
          {...getFormikInputProps(CreateSubmissionIds.PropertyType)}
        />

        <Input
          id={CreateSubmissionIds.StreetAddress}
          label='Street Address'
          required
          placeholder='123 Main St'
          {...getFormikInputProps(CreateSubmissionIds.StreetAddress)}
        />

        <Input
          id={CreateSubmissionIds.City}
          label='City'
          required
          placeholder='New York'
          {...getFormikInputProps(CreateSubmissionIds.City)}
        />

        <Input
          id={CreateSubmissionIds.StateOrProvince}
          label='State / Province'
          required
          placeholder='NY'
          {...getFormikInputProps(CreateSubmissionIds.StateOrProvince)}
        />

        <Input
          id={CreateSubmissionIds.Country}
          label='Country'
          required
          placeholder='United States'
          {...getFormikInputProps(CreateSubmissionIds.Country)}
        />

        <Input
          id={CreateSubmissionIds.Postcode}
          label='Postcode'
          required
          placeholder='10001'
          {...getFormikInputProps(CreateSubmissionIds.Postcode)}
        />
      </div>

      {/* Financial Parameters */}
      <div>
        <p className='text-sm font-medium text-gray-700 mb-3'>
          Financial Parameters
        </p>
        <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
          <Input
            id={CreateSubmissionIds.AskingPrice}
            label='Asking Price'
            type='number'
            placeholder='0.00'
            {...getFormikInputProps(CreateSubmissionIds.AskingPrice)}
          />

          <Input
            id={CreateSubmissionIds.TargetFundingAmount}
            label='Target Funding Amount'
            type='number'
            placeholder='0.00'
            {...getFormikInputProps(CreateSubmissionIds.TargetFundingAmount)}
          />

          <Input
            id={CreateSubmissionIds.TargetEquityPercent}
            label='Target Equity %'
            type='number'
            placeholder='0'
            {...getFormikInputProps(CreateSubmissionIds.TargetEquityPercent)}
          />

          <Input
            id={CreateSubmissionIds.MinInvestment}
            label='Min Investment'
            type='number'
            placeholder='0.00'
            {...getFormikInputProps(CreateSubmissionIds.MinInvestment)}
          />

          <Input
            id={CreateSubmissionIds.MaxInvestment}
            label='Max Investment'
            type='number'
            placeholder='0.00'
            {...getFormikInputProps(CreateSubmissionIds.MaxInvestment)}
          />

          <Input
            id={CreateSubmissionIds.CurrentValue}
            label='Current Value'
            type='number'
            placeholder='0.00'
            {...getFormikInputProps(CreateSubmissionIds.CurrentValue)}
          />

          <Input
            id={CreateSubmissionIds.MortgageBalance}
            label='Mortgage Balance'
            type='number'
            placeholder='0.00'
            {...getFormikInputProps(CreateSubmissionIds.MortgageBalance)}
          />

          <Input
            id={CreateSubmissionIds.OwnershipPercent}
            label='Ownership %'
            type='number'
            placeholder='100'
            {...getFormikInputProps(CreateSubmissionIds.OwnershipPercent)}
          />
        </div>
      </div>

      {/* Property Details */}
      <div>
        <p className='text-sm font-medium text-gray-700 mb-3'>
          Property Details
        </p>
        <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
          <Input
            id={CreateSubmissionIds.YearBuilt}
            label='Year Built'
            type='number'
            placeholder='2024'
            {...getFormikInputProps(CreateSubmissionIds.YearBuilt)}
          />

          <Select
            id={CreateSubmissionIds.Condition}
            label='Condition'
            placeholder='Select condition'
            options={PROPERTY_CONDITION_OPTIONS}
            setValue={(val, shouldValidate) =>
              setFieldValue(CreateSubmissionIds.Condition, val, shouldValidate)
            }
            setTouched={(touched, shouldValidate) =>
              setFieldTouched(
                CreateSubmissionIds.Condition,
                touched,
                shouldValidate
              )
            }
            {...getFormikInputProps(CreateSubmissionIds.Condition)}
          />

          <Select
            id={CreateSubmissionIds.DevelopmentStatus}
            label='Development Status'
            placeholder='Select status'
            options={DEVELOPMENT_STATUS_OPTIONS}
            setValue={(val, shouldValidate) =>
              setFieldValue(
                CreateSubmissionIds.DevelopmentStatus,
                val,
                shouldValidate
              )
            }
            setTouched={(touched, shouldValidate) =>
              setFieldTouched(
                CreateSubmissionIds.DevelopmentStatus,
                touched,
                shouldValidate
              )
            }
            {...getFormikInputProps(CreateSubmissionIds.DevelopmentStatus)}
          />

          <Select
            id={CreateSubmissionIds.LeaseStatus}
            label='Lease Status'
            placeholder='Select lease status'
            options={LEASE_STATUS_OPTIONS}
            setValue={(val, shouldValidate) =>
              setFieldValue(
                CreateSubmissionIds.LeaseStatus,
                val,
                shouldValidate
              )
            }
            setTouched={(touched, shouldValidate) =>
              setFieldTouched(
                CreateSubmissionIds.LeaseStatus,
                touched,
                shouldValidate
              )
            }
            {...getFormikInputProps(CreateSubmissionIds.LeaseStatus)}
          />

          <Input
            id={CreateSubmissionIds.Occupants}
            label='Occupants'
            type='number'
            placeholder='0'
            {...getFormikInputProps(CreateSubmissionIds.Occupants)}
          />

          <Select
            id={CreateSubmissionIds.HasTenants}
            label='Has Tenants'
            placeholder='Select'
            options={BOOLEAN_OPTIONS}
            setValue={(val, shouldValidate) =>
              setFieldValue(CreateSubmissionIds.HasTenants, val, shouldValidate)
            }
            setTouched={(touched, shouldValidate) =>
              setFieldTouched(
                CreateSubmissionIds.HasTenants,
                touched,
                shouldValidate
              )
            }
            {...getFormikInputProps(CreateSubmissionIds.HasTenants)}
          />

          <Select
            id={CreateSubmissionIds.IsOwnerOccupied}
            label='Owner Occupied'
            placeholder='Select'
            options={BOOLEAN_OPTIONS}
            setValue={(val, shouldValidate) =>
              setFieldValue(
                CreateSubmissionIds.IsOwnerOccupied,
                val,
                shouldValidate
              )
            }
            setTouched={(touched, shouldValidate) =>
              setFieldTouched(
                CreateSubmissionIds.IsOwnerOccupied,
                touched,
                shouldValidate
              )
            }
            {...getFormikInputProps(CreateSubmissionIds.IsOwnerOccupied)}
          />

          <Input
            id={CreateSubmissionIds.TenantLeaseEnd}
            label='Tenant Lease End'
            type='date'
            {...getFormikInputProps(CreateSubmissionIds.TenantLeaseEnd)}
          />

          <Input
            id={CreateSubmissionIds.ExpectedCompletion}
            label='Expected Completion'
            type='date'
            {...getFormikInputProps(CreateSubmissionIds.ExpectedCompletion)}
          />
        </div>
      </div>

      {/* Property Details (extended) */}
      <div>
        <p className='text-sm font-medium text-gray-700 mb-3'>
          Property Details (extended)
        </p>
        <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
          <Input
            id={CreateSubmissionIds.Name}
            label='Property Name'
            placeholder='e.g. Downtown Loft'
            {...getFormikInputProps(CreateSubmissionIds.Name)}
          />

          <Input
            id={CreateSubmissionIds.Beds}
            label='Bedrooms'
            type='number'
            placeholder='3'
            {...getFormikInputProps(CreateSubmissionIds.Beds)}
          />

          <Input
            id={CreateSubmissionIds.Baths}
            label='Bathrooms'
            type='number'
            placeholder='2'
            {...getFormikInputProps(CreateSubmissionIds.Baths)}
          />

          <Input
            id={CreateSubmissionIds.SquareFt}
            label='Square Footage'
            type='number'
            placeholder='1500'
            {...getFormikInputProps(CreateSubmissionIds.SquareFt)}
          />

          <Input
            id={CreateSubmissionIds.Lat}
            label='Latitude'
            type='number'
            placeholder='34.0522'
            {...getFormikInputProps(CreateSubmissionIds.Lat)}
          />

          <Input
            id={CreateSubmissionIds.Lon}
            label='Longitude'
            type='number'
            placeholder='-118.2437'
            {...getFormikInputProps(CreateSubmissionIds.Lon)}
          />

          <Input
            id={CreateSubmissionIds.DeedUrl}
            label='Deed URL'
            placeholder='https://...'
            {...getFormikInputProps(CreateSubmissionIds.DeedUrl)}
          />

          <div className='flex flex-col justify-end'>
            <MultiLine
              id={CreateSubmissionIds.Description}
              label='Description'
              placeholder='Describe the property...'
              {...getFormikInputProps(CreateSubmissionIds.Description)}
            />
          </div>
        </div>
      </div>

      {/* Property Photos */}
      <div>
        <p className='text-sm font-medium text-gray-700 mb-3'>
          Property Photos
        </p>
        <PhotoUpload
          value={values.photoUrls}
          onChange={(urls) =>
            setFieldValue(CreateSubmissionIds.PhotoUrls, urls)
          }
          maxFiles={10}
        />
      </div>

      {/* Additional Details */}
      <div>
        <p className='text-sm font-medium text-gray-700 mb-3'>
          Additional Details
        </p>
        <div className='grid grid-cols-1 gap-6'>
          <MultiLine
            id={CreateSubmissionIds.ReasonForSelling}
            label='Reason for Selling'
            placeholder='Explain why the property is being sold...'
            {...getFormikInputProps(CreateSubmissionIds.ReasonForSelling)}
          />

          <MultiLine
            id={CreateSubmissionIds.Timeline}
            label='Timeline'
            placeholder='E.g. 6-12 months for completion...'
            {...getFormikInputProps(CreateSubmissionIds.Timeline)}
          />
        </div>
      </div>

      {/* Form Actions */}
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
          Create Submission
        </Button>
      </div>
    </form>
  );
}
