import { LabelUtils } from 'app/shared/utils/label.utils';
import { ELECTION_FIELDS, ORGANIZATION, ORGANIZATION_FORM_FIELDS } from 'app/shared/utils/transaction-type-properties';
import { schema } from 'fecfile-validate/fecfile_validate_js/dist/PARTNERSHIP_AC_TRANSFER_MEMO';
import {
  SchATransaction,
  ScheduleATransactionTypeLabels,
  ScheduleATransactionTypes,
} from '../../scha-transaction.model';
import { STANDARD_PARENT_CONTROLS, TransactionNavigationControls } from '../../transaction-navigation-controls.model';
import { AggregationGroups } from '../../transaction.model';
import { AuthorizedCommitteeMemo } from './authorized-committee-memo.model';

export class PARTNERSHIP_AC_TRANSFER_MEMO extends AuthorizedCommitteeMemo {
  override formFields = [...ORGANIZATION_FORM_FIELDS, ...ELECTION_FIELDS];
  override contactTypeOptions = ORGANIZATION;
  title = LabelUtils.get(ScheduleATransactionTypeLabels, ScheduleATransactionTypes.PARTNERSHIP_AC_TRANSFER_MEMO);
  override schema = schema;
  override _navigationControls: TransactionNavigationControls = STANDARD_PARENT_CONTROLS;
  override inheritedFields = undefined;

  override subTransactionConfig = [ScheduleATransactionTypes.PARTNERSHIP_ATTRIBUTION_AC_TRANSFER_MEMO];

  override generatePurposeDescription(transaction: SchATransaction): string {
    if (transaction.children.some((child) => child.itemized === true)) {
      return 'See Partnership Attribution(s) below';
    }
    return 'Partnership attributions do not meet itemization threshold';
  }

  override purposeDescriptionLabelNotice =
    'If Partnership Authorized Committee Transfer Memo is saved without an itemized Partnership Attribution Memo, this will read "Partnership attributions do not meet itemization threshold". If an itemized Partnership Attribution Memo is added, it will read "See Partnership Attribution(s) below".';

  override getNewTransaction() {
    return SchATransaction.fromJSON({
      transaction_type_identifier: ScheduleATransactionTypes.PARTNERSHIP_AC_TRANSFER_MEMO,
      aggregation_group: AggregationGroups.GENERAL,
      memo_code: true,
    });
  }
}
