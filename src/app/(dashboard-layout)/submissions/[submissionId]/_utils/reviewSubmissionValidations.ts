import { object, string } from 'yup';

import { ReviewSubmissionIds } from './reviewSubmissionConstants';

export const reviewSubmissionSchema = object({
  [ReviewSubmissionIds.Status]: string()
    .oneOf(['approved', 'rejected'])
    .required('Please select approve or reject'),
  [ReviewSubmissionIds.Notes]: string().optional(),
});
