import { ScheduleATransactionTypes } from '../../scha-transaction.model';
import { AuthorizedCommitteeMemo } from './authorized-committee-memo.model';
import { JsonSchema } from 'fecfile-validate';
import { INDIVIDUAL_FORM_FIELDS, ELECTION_FIELDS, INDIVIDUAL } from 'app/shared/utils/transaction-type-properties';

export class PARTNERSHIP_ATTRIBUTION_AC_TRANSFER_MEMO extends AuthorizedCommitteeMemo {
  transactionTypeIdentifier = ScheduleATransactionTypes.PARTNERSHIP_ATTRIBUTION_AC_TRANSFER_MEMO;
  override formFields = [...INDIVIDUAL_FORM_FIELDS, ...ELECTION_FIELDS];
  override contactTypeOptions = INDIVIDUAL;
  override schema = {} as JsonSchema;
}
