import { AuthorizedCommitteeMemo } from './authorized-committee-memo.model';
import { JsonSchema } from 'fecfile-validate';
import { COMMITTEE_FORM_FIELDS, ELECTION_FIELDS, COMMITTEE } from 'app/shared/utils/transaction-type-properties';
import { ScheduleATransactionTypes } from '../../scha-transaction.model';

export class PARTY_AC_TRANSFER_MEMO extends AuthorizedCommitteeMemo {
  transactionTypeIdentifier = ScheduleATransactionTypes.PARTY_AC_TRANSFER_MEMO;
  override formFields = [...COMMITTEE_FORM_FIELDS, ...ELECTION_FIELDS];
  override contactTypeOptions = COMMITTEE;
  override schema = {} as JsonSchema;
}
