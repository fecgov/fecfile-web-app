import { ScheduleATransactionTypes } from '../../scha-transaction.model';
import { AuthorizedCommitteeMemo } from './authorized-committee-memo.model';
import { ORGANIZATION_FORM_FIELDS, ELECTION_FIELDS, ORGANIZATION } from 'app/shared/utils/transaction-type-properties';
import { schema } from 'fecfile-validate/fecfile_validate_js/dist/TRIBAL_AC_TRANSFER_MEMO';

export class TRIBAL_AC_TRANSFER_MEMO extends AuthorizedCommitteeMemo {
  transactionTypeIdentifier = ScheduleATransactionTypes.TRIBAL_AC_TRANSFER_MEMO;
  override formFields = [...ORGANIZATION_FORM_FIELDS, ...ELECTION_FIELDS];
  override contactTypeOptions = ORGANIZATION;
  override schema = schema;
}
