import { LabelUtils } from 'app/shared/utils/label.utils';
import { COMMITTEE, COMMITTEE_FORM_FIELDS, ELECTION_FIELDS } from 'app/shared/utils/transaction-type-properties';
import { schema } from 'fecfile-validate/fecfile_validate_js/dist/JOINT_FUNDRAISING_TRANSFER';
import { ReportTypes } from '../reports/report.model';
import { SchATransactionType } from '../scha-transaction-type.model';
import { SchATransaction, ScheduleATransactionTypeLabels, ScheduleATransactionTypes } from '../scha-transaction.model';
import { STANDARD_PARENT_CONTROLS, TransactionNavigationControls } from '../transaction-navigation-controls.model';
import { SubTransactionGroup } from '../transaction-type.model';
import { AggregationGroups } from '../transaction.model';

export class JOINT_FUNDRAISING_TRANSFER extends SchATransactionType {
  formFields = [...COMMITTEE_FORM_FIELDS, ...ELECTION_FIELDS];
  contactTypeOptions = COMMITTEE;
  title = LabelUtils.get(ScheduleATransactionTypeLabels, ScheduleATransactionTypes.JOINT_FUNDRAISING_TRANSFER);
  schema = schema;
  override subTransactionConfig = (report_type?: ReportTypes) =>
    new SubTransactionGroup('Joint Fundraising Transfer Memo', [
      ScheduleATransactionTypes.INDIVIDUAL_JF_TRANSFER_MEMO,
      ScheduleATransactionTypes.PARTY_JF_TRANSFER_MEMO,
      ScheduleATransactionTypes.PAC_JF_TRANSFER_MEMO,
      ScheduleATransactionTypes.TRIBAL_JF_TRANSFER_MEMO,
      ...(report_type === ReportTypes.F3 ? [ScheduleATransactionTypes.UNREGISTERED_ORGANIZATION_JF_TRANSFER_MEMO] : []),
      ScheduleATransactionTypes.PARTNERSHIP_JF_TRANSFER_MEMO,
    ]);
  override _navigationControls: TransactionNavigationControls = STANDARD_PARENT_CONTROLS;

  override get isReattributable(): boolean {
    return false;
  }

  override generatePurposeDescription(): string {
    return 'Transfer of Joint Fundraising Proceeds';
  }

  override hasElectionInformation(report_type: ReportTypes): boolean {
    return report_type === ReportTypes.F3;
  }

  getNewTransaction() {
    return SchATransaction.fromJSON({
      transaction_type_identifier: ScheduleATransactionTypes.JOINT_FUNDRAISING_TRANSFER,
      aggregation_group: AggregationGroups.GENERAL,
    });
  }
}
