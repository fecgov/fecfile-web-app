import { ScheduleATransactionTypes } from '../../scha-transaction.model';
import { AuthorizedCommitteeMemo } from './authorized-committee-memo.model';
import { ELECTION_FIELDS, ORGANIZATION, ORGANIZATION_FORM_FIELDS } from 'app/shared/utils/transaction-type-properties';
import { schema } from 'fecfile-validate/fecfile_validate_js/dist/UNREGISTERED_ORGANIZATION_AC_TRANSFER_MEMO';

export class UNREGISTERED_ORGANIZATION_AC_TRANSFER_MEMO extends AuthorizedCommitteeMemo {
  transactionTypeIdentifier = ScheduleATransactionTypes.UNREGISTERED_ORGANIZATION_AC_TRANSFER_MEMO;
  override formFields = [...ORGANIZATION_FORM_FIELDS, ...ELECTION_FIELDS];
  override contactTypeOptions = ORGANIZATION;
  override schema = schema;
}
