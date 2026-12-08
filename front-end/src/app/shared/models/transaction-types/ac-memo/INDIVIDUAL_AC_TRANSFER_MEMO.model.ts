import { ELECTION_FIELDS, INDIVIDUAL, INDIVIDUAL_FORM_FIELDS } from 'app/shared/utils/transaction-type-properties';
import { schema } from 'fecfile-validate/fecfile_validate_js/dist/INDIVIDUAL_AC_TRANSFER_MEMO';
import { ScheduleATransactionTypes } from '../../scha-transaction.model';
import { AuthorizedCommitteeMemo } from './authorized-committee-memo.model';

export class INDIVIDUAL_AC_TRANSFER_MEMO extends AuthorizedCommitteeMemo {
  override formFields = [...INDIVIDUAL_FORM_FIELDS, ...ELECTION_FIELDS];
  override contactTypeOptions = INDIVIDUAL;
  transactionTypeIdentifier = ScheduleATransactionTypes.INDIVIDUAL_AC_TRANSFER_MEMO;
  override schema = schema;
}
