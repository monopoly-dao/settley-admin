export enum ReviewSubmissionIds {
  Status = 'status',
  Notes = 'notes',
}

export const reviewSubmissionInitialValues = {
  [ReviewSubmissionIds.Status]: 'approved',
  [ReviewSubmissionIds.Notes]: '',
};

export const REVIEW_STATUS_OPTIONS = [
  { value: 'approved', label: 'Approve' },
  { value: 'rejected', label: 'Reject' },
];
