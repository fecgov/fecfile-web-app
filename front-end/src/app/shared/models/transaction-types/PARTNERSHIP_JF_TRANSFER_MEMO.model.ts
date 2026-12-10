import { LabelUtils } from 'app/shared/utils/label.utils';
import { schema } from 'fecfile-validate/fecfile_validate_js/dist/PARTNERSHIP_JF_TRANSFER_MEMO';
import { AggregationGroups } from '../transaction.model';
import { SchATransaction, ScheduleATransactionTypeLabels, ScheduleATransactionTypes } from '../scha-transaction.model';
import { TransactionNavigationControls, STANDARD_PARENT_CONTROLS } from '../transaction-navigation-controls.model';
import { SubTransactionGroup } from '../transaction-type.model';
import { ELECTION_FIELDS, ORGANIZATION_FORM_FIELDS, ORGANIZATION } from 'app/shared/utils/transaction-type-properties';
import { shortenClause } from '../clause';
import { SCHEDULE_A_MEMO } from './common-types/SCHEDULE_A_MEMO.model';
import { ReportTypes } from '../reports/report.model';

export class PARTNERSHIP_JF_TRANSFER_MEMO extends SCHEDULE_A_MEMO {
  formFields = [...ORGANIZATION_FORM_FIELDS, ...ELECTION_FIELDS];
  contactTypeOptions = ORGANIZATION;
  title = LabelUtils.get(ScheduleATransactionTypeLabels, ScheduleATransactionTypes.PARTNERSHIP_JF_TRANSFER_MEMO);
  schema = schema;
  override shortName = 'Partnership Receipt';
  override _navigationControls: TransactionNavigationControls = STANDARD_PARENT_CONTROLS;

  override subTransactionConfig = () =>
    new SubTransactionGroup('Partnership Receipt JF Transfer Memo', [
      ScheduleATransactionTypes.PARTNERSHIP_ATTRIBUTION_JF_TRANSFER_MEMO,
    ]);

  override hasElectionInformation(report_type: ReportTypes): boolean {
    return report_type === ReportTypes.F3;
  }

  override get isReattributable(): boolean {
    return false;
  }

  getNewTransaction() {
    return SchATransaction.fromJSON({
      transaction_type_identifier: ScheduleATransactionTypes.PARTNERSHIP_JF_TRANSFER_MEMO,
      aggregation_group: AggregationGroups.GENERAL,
    });
  }

  override generatePurposeDescription(transaction: SchATransaction, reportType?: ReportTypes): string {
    const hasItemizedChildren = transaction.children.some((child) => child.itemized === true);
    if (reportType === ReportTypes.F3) {
      return hasItemizedChildren
        ? 'See Partnership Attribution(s) below'
        : 'Partnership attributions do not meet itemization threshold.';
    }
    const parent = transaction.parent_transaction as SchATransaction | undefined;
    const committeeName = parent?.contributor_organization_name ?? parent?.contact_1?.name;
    if (!committeeName && transaction.contribution_purpose_descrip) {
      return transaction.contribution_purpose_descrip;
    }
    const committeeClause = `JF Memo: ${committeeName ?? ''}`;
    const parenthetical = hasItemizedChildren
      ? ' (See Partnership Attribution(s) below)'
      : ' (Partnership attributions do not meet itemization threshold)';
    return shortenClause(committeeClause, parenthetical);
  }

  override purposeDescriptionLabelNotice =
    'If transaction has no associated Partnership memos, reads "JF Memo: XX (Partnership attributions do not meet itemization threshold)". Otherwise, reads "JF Memo: XX (See Partnership Attribution(s) below)"';

  override getPurposeDescriptionLabelNotice(reportType?: ReportTypes): string | undefined {
    if (reportType === ReportTypes.F3) {
      return 'If Partnership Receipt Joint Fundraising Transfer Memo is saved without an itemized Partnership Attribution Memo, this will read "Partnership attributions do not meet itemization threshold.". If an itemized Partnership Attribution Memo is added, it will read "See Partnership Attribution(s) below".';
    }
    return this.purposeDescriptionLabelNotice;
  }
}
