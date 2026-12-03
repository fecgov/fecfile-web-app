import { ContactTypes } from '../../contact.model';
import { JsonSchema } from 'fecfile-validate';
import { AggregationGroups, Transaction } from '../../transaction.model';
import {
  SchATransaction,
  ScheduleATransactionTypeLabels,
  ScheduleATransactionTypes,
} from '../../scha-transaction.model';
import { TemplateMapKeyType } from '../../transaction-type.model';
import { CHILD_CONTROLS } from '../../transaction-navigation-controls.model';
import { SCHEDULE_A_MEMO } from '../common-types/SCHEDULE_A_MEMO.model';
import { ReportTypes } from '../../reports/report.model';
import { LabelUtils } from 'app/shared/utils/label.utils';

export abstract class AuthorizedCommitteeMemo extends SCHEDULE_A_MEMO {
  formFields: string[] = [];
  abstract transactionTypeIdentifier: ScheduleATransactionTypes;
  override _navigationControls = CHILD_CONTROLS;
  override inheritedFields = ['election_code', 'election_other_description'] as TemplateMapKeyType[];
  override contactTypeOptions?: ContactTypes[] = undefined;
  override schema = {} as JsonSchema;

  override get isReattributable(): boolean {
    return false;
  }

  get title() {
    return LabelUtils.get(ScheduleATransactionTypeLabels, this.transactionTypeIdentifier);
  }

  override get isReattributable(): boolean {
    return false;
  }

  override generatePurposeDescription(transaction: Transaction): string {
    return (
      'Authorized Committee Memo: ' +
      ((transaction.parent_transaction as SchATransaction)?.contributor_organization_name ??
        transaction.parent_transaction?.contact_1?.name)
    );
  }

  override hasElectionInformation(report_type: ReportTypes): boolean {
    return report_type === ReportTypes.F3;
  }

  override getNewTransaction(): Transaction {
    return SchATransaction.fromJSON({
      transaction_type_identifier: this.transactionTypeIdentifier,
      aggregation_group: AggregationGroups.GENERAL,
      memo_code: true,
    });
  }
}
