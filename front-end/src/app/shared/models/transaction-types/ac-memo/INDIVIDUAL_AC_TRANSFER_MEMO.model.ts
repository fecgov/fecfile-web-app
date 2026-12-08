import { AuthorizedCommitteeMemo } from './authorized-committee-memo.model';
import { ScheduleATransactionTypes } from '../../scha-transaction.model';
import { JsonSchema } from 'fecfile-validate';
import { ELECTION_FIELDS, INDIVIDUAL, INDIVIDUAL_FORM_FIELDS } from 'app/shared/utils/transaction-type-properties';

// TODO - Only interested in title currently, will be implemented later
export class INDIVIDUAL_AC_TRANSFER_MEMO extends AuthorizedCommitteeMemo {
  transactionTypeIdentifier = ScheduleATransactionTypes.INDIVIDUAL_AC_TRANSFER_MEMO;
  override formFields = [...INDIVIDUAL_FORM_FIELDS, ...ELECTION_FIELDS];
  override contactTypeOptions = INDIVIDUAL;
  override schema = {} as JsonSchema;
}
