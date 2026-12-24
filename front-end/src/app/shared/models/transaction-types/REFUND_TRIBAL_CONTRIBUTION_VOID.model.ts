import { LabelUtils } from 'app/shared/utils/label.utils';
import { schema } from 'fecfile-validate/fecfile_validate_js/dist/TRIBAL_REFUNDS';
import { ReportTypes } from '../reports/report.model';
import { SchBTransactionType } from '../schb-transaction-type.model';
import { SchBTransaction, ScheduleBTransactionTypeLabels, ScheduleBTransactionTypes } from '../schb-transaction.model';

import { AggregationGroups } from '../transaction.model';
import {
  ELECTION_FIELDS,
  ORGANIZATION,
  ORGANIZATION_B_FORM_FIELDS,
} from 'app/shared/utils/transaction-type-properties';

export class REFUND_TRIBAL_CONTRIBUTION_VOID extends SchBTransactionType {
  formFields = [...ORGANIZATION_B_FORM_FIELDS, ...ELECTION_FIELDS];
  contactTypeOptions = ORGANIZATION;
  title = LabelUtils.get(ScheduleBTransactionTypeLabels, ScheduleBTransactionTypes.REFUND_TRIBAL_CONTRIBUTION_VOID);
  schema = schema;
  override negativeAmountValueOnly = true;
  override isRefund = true;

  override isCloneableTransactionType = true;

  override hasElectionInformation(report_type: ReportTypes): boolean {
    return report_type === ReportTypes.F3;
  }

  override generatePurposeDescription(): string {
    return 'Void';
  }

  getNewTransaction() {
    return SchBTransaction.fromJSON({
      transaction_type_identifier: ScheduleBTransactionTypes.REFUND_TRIBAL_CONTRIBUTION_VOID,
      aggregation_group: AggregationGroups.GENERAL,
    });
  }
}
