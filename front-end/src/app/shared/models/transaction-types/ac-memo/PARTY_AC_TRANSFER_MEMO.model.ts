import { LabelUtils } from 'app/shared/utils/label.utils';
import {
  SchATransaction,
  ScheduleATransactionTypeLabels,
  ScheduleATransactionTypes,
} from '../../scha-transaction.model';
import { schema } from 'fecfile-validate/fecfile_validate_js/dist/PARTY_AC_TRANSFER_MEMO';
import { AggregationGroups } from '../../transaction.model';
import { COMMITTEE, COMMITTEE_FORM_FIELDS, ELECTION_FIELDS } from 'app/shared/utils/transaction-type-properties';
import { AuthorizedCommitteeMemo } from './authorized-committee-memo.model';
import { JsonSchema } from 'fecfile-validate';
import { COMMITTEE_FORM_FIELDS, ELECTION_FIELDS, COMMITTEE } from 'app/shared/utils/transaction-type-properties';
import { ScheduleATransactionTypes } from '../../scha-transaction.model';

export class PARTY_AC_TRANSFER_MEMO extends AuthorizedCommitteeMemo {
  override formFields = [...COMMITTEE_FORM_FIELDS, ...ELECTION_FIELDS];
  override contactTypeOptions = COMMITTEE;
  title = LabelUtils.get(ScheduleATransactionTypeLabels, ScheduleATransactionTypes.PARTY_AC_TRANSFER_MEMO);
  transactionTypeIdentifier = ScheduleATransactionTypes.PARTY_AC_TRANSFER_MEMO;
  override schema = schema;

  override getNewTransaction() {
    return SchATransaction.fromJSON({
      transaction_type_identifier: ScheduleATransactionTypes.PARTY_AC_TRANSFER_MEMO,
      aggregation_group: AggregationGroups.GENERAL,
      memo_code: true,
    });
  }
}
