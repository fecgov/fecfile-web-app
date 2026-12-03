import { AuthorizedCommitteeMemo } from './authorized-committee-memo.model';
import { JsonSchema } from 'fecfile-validate';
import { ORGANIZATION_FORM_FIELDS, ELECTION_FIELDS, ORGANIZATION } from 'app/shared/utils/transaction-type-properties';
import { ScheduleATransactionTypes } from '../../scha-transaction.model';

export class PARTNERSHIP_AC_TRANSFER_MEMO extends AuthorizedCommitteeMemo {
  transactionTypeIdentifier = ScheduleATransactionTypes.PARTNERSHIP_AC_TRANSFER_MEMO;
  override formFields = [...ORGANIZATION_FORM_FIELDS, ...ELECTION_FIELDS];
  override contactTypeOptions = ORGANIZATION;
  override schema = {} as JsonSchema;
}
