import { LabelUtils } from 'app/shared/utils/label.utils';
import { ContactTypes } from '../../contact.model';
import {
  SchATransaction,
  ScheduleATransactionTypeLabels,
  ScheduleATransactionTypes,
} from '../../scha-transaction.model';
import { TemplateMapKeyType } from '../../transaction-type.model';
import { AggregationGroups, Transaction } from '../../transaction.model';
import { SCHEDULE_A_MEMO } from '../common-types/SCHEDULE_A_MEMO.model';
import { CHILD_CONTROLS } from '../../transaction-navigation-controls.model';

export abstract class AuthorizedCommitteeMemo extends SCHEDULE_A_MEMO {
  override inheritedFields?: TemplateMapKeyType[] = ['election_code', 'election_other_description'];
  abstract transactionTypeIdentifier: ScheduleATransactionTypes;
  override _navigationControls = CHILD_CONTROLS;
  override contactTypeOptions?: ContactTypes[] = undefined;
  formFields: string[] = [];

  override generatePurposeDescription(transaction: Transaction): string {
    return (
      'Authorized Committee Memo: ' +
      ((transaction.parent_transaction as SchATransaction)?.contributor_organization_name ??
        transaction.parent_transaction?.contact_1?.name)
    );
  }

  override getNewTransaction(): Transaction {
    return SchATransaction.fromJSON({
      transaction_type_identifier: this.transactionTypeIdentifier,
      aggregation_group: AggregationGroups.GENERAL,
      memo_code: true,
    });
  }

  override get title() {
    return LabelUtils.get(ScheduleATransactionTypeLabels, this.transactionTypeIdentifier);
  }

  override get isReattributable(): boolean {
    return false;
  }
}
