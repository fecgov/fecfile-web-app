import { AuthorizedCommitteeMemo } from './authorized-committee-memo.model';
import { JsonSchema } from 'fecfile-validate';
import { COMMITTEE, COMMITTEE_FORM_FIELDS, ELECTION_FIELDS } from 'app/shared/utils/transaction-type-properties';
import { ScheduleATransactionTypes } from '../../scha-transaction.model';

export class PAC_AC_TRANSFER_MEMO extends AuthorizedCommitteeMemo {
  transactionTypeIdentifier = ScheduleATransactionTypes.PAC_AC_TRANSFER_MEMO;
  override formFields = [...COMMITTEE_FORM_FIELDS, ...ELECTION_FIELDS];
  override contactTypeOptions = COMMITTEE;
  override schema = {} as JsonSchema;
}
