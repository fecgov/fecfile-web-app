import { ScheduleATransactionTypes } from '../../scha-transaction.model';
import { schema } from 'fecfile-validate/fecfile_validate_js/dist/PAC_AC_TRANSFER_MEMO';
import { COMMITTEE, COMMITTEE_FORM_FIELDS, ELECTION_FIELDS } from 'app/shared/utils/transaction-type-properties';
import { AuthorizedCommitteeMemo } from './authorized-committee-memo.model';

export class PAC_AC_TRANSFER_MEMO extends AuthorizedCommitteeMemo {
  override formFields = [...COMMITTEE_FORM_FIELDS, ...ELECTION_FIELDS];
  override contactTypeOptions = COMMITTEE;
  override inheritedFields = undefined;
  transactionTypeIdentifier = ScheduleATransactionTypes.PAC_AC_TRANSFER_MEMO;
  override schema = schema;
}
