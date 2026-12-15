import { LabelUtils } from 'app/shared/utils/label.utils';
import { schema } from 'fecfile-validate/fecfile_validate_js/dist/PARTY_PAC_REFUNDS';
import { ReportTypes } from '../reports/report.model';
import { SchBTransactionType } from '../schb-transaction-type.model';
import { SchBTransaction, ScheduleBTransactionTypeLabels, ScheduleBTransactionTypes } from '../schb-transaction.model';

import { AggregationGroups, Transaction } from '../transaction.model';
import { COMMITTEE, COMMITTEE_B_FORM_FIELDS, ELECTION_FIELDS } from 'app/shared/utils/transaction-type-properties';

export class REFUND_PAC_CONTRIBUTION_VOID extends SchBTransactionType {
  formFields = [...COMMITTEE_B_FORM_FIELDS, ...ELECTION_FIELDS];
  contactTypeOptions = COMMITTEE;
  title = LabelUtils.get(ScheduleBTransactionTypeLabels, ScheduleBTransactionTypes.REFUND_PAC_CONTRIBUTION_VOID);
  schema = schema;
  override isRefund = true;

  override negativeAmountValueOnly = true;

  override isCloneableTransactionType = true;

  override hasElectionInformation(report_type: ReportTypes): boolean {
    return report_type === ReportTypes.F3;
  }

  override hasSystemGeneratedPurposeDescription(reportType?: ReportTypes): boolean {
    return reportType === ReportTypes.F3;
  }

  override generatePurposeDescription(_transaction?: Transaction, reportType?: ReportTypes): string {
    return reportType === ReportTypes.F3 ? 'Void' : '';
  }

  getNewTransaction() {
    return SchBTransaction.fromJSON({
      transaction_type_identifier: ScheduleBTransactionTypes.REFUND_PAC_CONTRIBUTION_VOID,
      aggregation_group: AggregationGroups.GENERAL,
    });
  }
}
