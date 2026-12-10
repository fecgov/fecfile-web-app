import { LabelUtils } from 'app/shared/utils/label.utils';
import { schema } from 'fecfile-validate/fecfile_validate_js/dist/PARTNERSHIP_ATTRIBUTION_JF_TRANSFER_MEMO';
import { AggregationGroups } from '../transaction.model';
import { SchATransaction, ScheduleATransactionTypeLabels, ScheduleATransactionTypes } from '../scha-transaction.model';
import { CHILD_CONTROLS } from '../transaction-navigation-controls.model';
import { ELECTION_FIELDS, INDIVIDUAL_FORM_FIELDS, INDIVIDUAL } from 'app/shared/utils/transaction-type-properties';
import { shortenClause } from '../clause';
import { SCHEDULE_A_MEMO } from './common-types/SCHEDULE_A_MEMO.model';
import { ReportTypes } from '../reports/report.model';
import { TemplateMapKeyType } from '../transaction-type.model';

export class PARTNERSHIP_ATTRIBUTION_JF_TRANSFER_MEMO extends SCHEDULE_A_MEMO {
  formFields = [...INDIVIDUAL_FORM_FIELDS, ...ELECTION_FIELDS];
  contactTypeOptions = INDIVIDUAL;
  title = LabelUtils.get(
    ScheduleATransactionTypeLabels,
    ScheduleATransactionTypes.PARTNERSHIP_ATTRIBUTION_JF_TRANSFER_MEMO,
  );
  schema = schema;
  override shortName = 'Partnership Attribution';
  override _navigationControls = CHILD_CONTROLS;
  override inheritedFields = ELECTION_FIELDS as TemplateMapKeyType[];

  override hasElectionInformation(report_type: ReportTypes): boolean {
    return report_type === ReportTypes.F3;
  }

  override get isReattributable(): boolean {
    return false;
  }

  override generatePurposeDescription(transaction: SchATransaction): string {
    const grandparent = transaction.parent_transaction?.parent_transaction as SchATransaction | undefined;
    const committeeName = grandparent?.contributor_organization_name ?? grandparent?.contact_1?.name;
    if (!committeeName && transaction.contribution_purpose_descrip) {
      return transaction.contribution_purpose_descrip;
    }
    const committeeClause = `JF Memo: ${committeeName ?? ''}`;
    const parenthetical = ' (Partnership Attribution)';
    return shortenClause(committeeClause, parenthetical);
  }

  getNewTransaction() {
    return SchATransaction.fromJSON({
      transaction_type_identifier: ScheduleATransactionTypes.PARTNERSHIP_ATTRIBUTION_JF_TRANSFER_MEMO,
      aggregation_group: AggregationGroups.GENERAL,
    });
  }
}
