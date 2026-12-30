import { array, number, object, string } from 'yup';

import { CreateSubmissionIds } from './createSubmissionConstants';

export const createSubmissionSchema = object({
  [CreateSubmissionIds.Type]: string()
    .oneOf(['EQUITY_SALE', 'FULL_SALE', 'DEVELOPMENT', 'DEBT_VAULT'])
    .required('Please select a submission type'),
  [CreateSubmissionIds.PropertyType]: string()
    .oneOf([
      'SINGLE_FAMILY',
      'MULTI_FAMILY',
      'APARTMENT',
      'CONDOMINIUM',
      'TOWNHOUSE',
      'MIXED_USE',
      'COMMERCIAL_RESIDENTIAL',
    ])
    .required('Please select a property type'),
  [CreateSubmissionIds.StreetAddress]: string().required(
    'Please provide the street address'
  ),
  [CreateSubmissionIds.City]: string().required('Please provide the city'),
  [CreateSubmissionIds.StateOrProvince]: string().required(
    'Please provide the state or province'
  ),
  [CreateSubmissionIds.Country]: string().required(
    'Please provide the country'
  ),
  [CreateSubmissionIds.Postcode]: string().required(
    'Please provide the postcode'
  ),
  [CreateSubmissionIds.AskingPrice]: number()
    .typeError('Must be a number')
    .positive('Must be a positive number')
    .optional(),
  [CreateSubmissionIds.TargetFundingAmount]: number()
    .typeError('Must be a number')
    .positive('Must be a positive number')
    .optional(),
  [CreateSubmissionIds.TargetEquityPercent]: number()
    .typeError('Must be a number')
    .min(0, 'Must be 0 or greater')
    .max(100, 'Must be 100 or less')
    .optional(),
  [CreateSubmissionIds.MinInvestment]: number()
    .typeError('Must be a number')
    .positive('Must be a positive number')
    .optional(),
  [CreateSubmissionIds.MaxInvestment]: number()
    .typeError('Must be a number')
    .positive('Must be a positive number')
    .optional(),
  [CreateSubmissionIds.CurrentValue]: number()
    .typeError('Must be a number')
    .positive('Must be a positive number')
    .optional(),
  [CreateSubmissionIds.MortgageBalance]: number()
    .typeError('Must be a number')
    .positive('Must be a positive number')
    .optional(),
  [CreateSubmissionIds.OwnershipPercent]: number()
    .typeError('Must be a number')
    .min(0, 'Must be 0 or greater')
    .max(100, 'Must be 100 or less')
    .optional(),
  [CreateSubmissionIds.YearBuilt]: number()
    .typeError('Must be a number')
    .min(1800, 'Year must be 1800 or later')
    .max(new Date().getFullYear() + 1, 'Year cannot be in the future')
    .optional(),
  [CreateSubmissionIds.Occupants]: number()
    .typeError('Must be a number')
    .min(0, 'Must be 0 or greater')
    .optional(),
  [CreateSubmissionIds.ReasonForSelling]: string().optional(),
  [CreateSubmissionIds.Timeline]: string().optional(),
  // ─── Property details ────────────────────────────────────────────────────
  [CreateSubmissionIds.Name]: string().optional(),
  [CreateSubmissionIds.Description]: string().optional(),
  [CreateSubmissionIds.Beds]: number()
    .typeError('Must be a number')
    .min(0, 'Must be 0 or greater')
    .optional(),
  [CreateSubmissionIds.Baths]: number()
    .typeError('Must be a number')
    .min(0, 'Must be 0 or greater')
    .optional(),
  [CreateSubmissionIds.SquareFt]: number()
    .typeError('Must be a number')
    .min(0, 'Must be 0 or greater')
    .optional(),
  [CreateSubmissionIds.Lat]: number()
    .typeError('Must be a number')
    .min(-90, 'Must be -90 or greater')
    .max(90, 'Must be 90 or less')
    .optional(),
  [CreateSubmissionIds.Lon]: number()
    .typeError('Must be a number')
    .min(-180, 'Must be -180 or greater')
    .max(180, 'Must be 180 or less')
    .optional(),
  [CreateSubmissionIds.DeedUrl]: string().url('Must be a valid URL').optional(),
  [CreateSubmissionIds.PhotoUrls]: array()
    .of(string().url('Each entry must be a valid URL'))
    .optional(),
});
