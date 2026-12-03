import { ContactTypes } from '../../contact.model';
import { JsonSchema } from 'fecfile-validate';
import { AggregationGroups, Transaction } from '../../transaction.model';
import { LabelUtils } from 'app/shared/utils/label.utils';
import {
  SchATransaction,
  ScheduleATransactionTypeLabels,
  ScheduleATransactionTypes,
} from '../../scha-transaction.model';
import { TemplateMapKeyType } from '../../transaction-type.model';
import { CHILD_CONTROLS } from '../../transaction-navigation-controls.model';
import { SCHEDULE_A_MEMO } from '../common-types/SCHEDULE_A_MEMO.model';
import { ReportTypes } from '../../reports/report.model';

export abstract class AuthorizedCommitteeMemo extends SCHEDULE_A_MEMO {
  override _navigationControls = CHILD_CONTROLS;
  override inheritedFields?: TemplateMapKeyType[] = ['election_code', 'election_other_description'];
  abstract transactionTypeIdentifier: ScheduleATransactionTypes;

  get title() {
    return LabelUtils.get(ScheduleATransactionTypeLabels, this.transactionTypeIdentifier);
  }

  override get isReattributable(): boolean {
    return false;
  }

  override generatePurposeDescription(transaction: Transaction): string {
    const parentName =
      (transaction.parent_transaction as SchATransaction)?.contributor_organization_name ??
      transaction.parent_transaction?.contact_1?.name;
    return `Authorized Committee Memo: ${parentName}`;
  }

  override hasElectionInformation(report_type: ReportTypes): boolean {
    return report_type === ReportTypes.F3;
  }

  override contactTypeOptions?: ContactTypes[] = undefined;
  formFields: string[] = [];
  override schema = {} as JsonSchema;

  getNewTransaction() {
    return SchATransaction.fromJSON({
      transaction_type_identifier: this.transactionTypeIdentifier,
      aggregation_group: AggregationGroups.GENERAL,
      memo_code: true,
    });
  }
}
